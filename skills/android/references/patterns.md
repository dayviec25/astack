# Android patterns

DI annotations below are Hilt's. Under Metro the shape is the same with Metro's `@Inject` and graph bindings.

## UI state and ViewModel

```kotlin
sealed interface NoteListUiState {
    data object Loading : NoteListUiState
    data class Success(val notes: List<NoteRowModel>) : NoteListUiState
    data object Empty : NoteListUiState
    data class Error(val error: AppError) : NoteListUiState
}

@HiltViewModel
class NoteListViewModel @Inject constructor(
    private val repository: NoteRepository,
) : ViewModel() {

    val uiState: StateFlow<NoteListUiState> = repository.notes()
        .map { notes ->
            if (notes.isEmpty()) NoteListUiState.Empty
            else NoteListUiState.Success(notes.map(Note::toRowModel))
        }
        .catch { emit(NoteListUiState.Error(AppError.from(it))) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), NoteListUiState.Loading)

    fun refresh() {
        viewModelScope.launch { repository.refresh() }
    }
}
```

`toRowModel` formats the updated label once, so items do no work per frame.

## Route, stateless screen, keyed lazy list, fully drawn

```kotlin
@Composable
fun NoteListRoute(
    onNoteClick: (NoteId) -> Unit,
    modifier: Modifier = Modifier,
    viewModel: NoteListViewModel = hiltViewModel(),
) {
    val uiState by viewModel.uiState.collectAsStateWithLifecycle()
    ReportDrawnWhen { uiState !is NoteListUiState.Loading }
    NoteListScreen(uiState, onNoteClick, viewModel::refresh, modifier)
}

@Composable
fun NoteListScreen(
    uiState: NoteListUiState,
    onNoteClick: (NoteId) -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier,
) {
    when (uiState) {
        NoteListUiState.Loading -> LoadingIndicator(modifier)
        NoteListUiState.Empty -> EmptyState(stringResource(R.string.no_notes), modifier.testTag("notes.empty"))
        is NoteListUiState.Error -> ErrorState(uiState.error, onRetry, modifier)
        is NoteListUiState.Success -> LazyColumn(modifier.testTag("notes.list")) {
            items(uiState.notes, key = { it.id.value }, contentType = { "note" }) { note ->
                NoteRow(note, onClick = { onNoteClick(note.id) }, Modifier.testTag("notes.row.${note.id.value}"))
            }
        }
    }
}

@Preview
@Preview(uiMode = Configuration.UI_MODE_NIGHT_YES, fontScale = 2f)
@Composable
private fun NoteListScreenPreview() {
    AppTheme { NoteListScreen(NoteListUiState.Success(sampleRows), onNoteClick = {}, onRetry = {}) }
}
```

## Offline-first repository

```kotlin
interface NoteRepository {
    fun notes(): Flow<List<Note>>
    suspend fun refresh()
}

class OfflineFirstNoteRepository @Inject constructor(
    private val dao: NoteDao,
    private val api: NotesApi,
    @IoDispatcher private val io: CoroutineDispatcher,
) : NoteRepository {

    override fun notes(): Flow<List<Note>> =
        dao.observeAll().map { rows -> rows.map(NoteEntity::toDomain) }

    override suspend fun refresh() = withContext(io) {
        dao.upsertAll(api.listNotes().map(NoteDto::toEntity))
    }
}
```

## Navigation 3 back stack with one deep-link parser

```kotlin
@Serializable data object NoteListKey : NavKey
@Serializable data class NoteDetailKey(val id: String) : NavKey

fun keyFor(uri: Uri): NavKey? = when (uri.host) {
    "note" -> uri.lastPathSegment?.let(::NoteDetailKey)
    else -> null
}

@Composable
fun AppNav(start: NavKey, modifier: Modifier = Modifier) {
    val backStack = rememberNavBackStack(start)
    NavDisplay(
        backStack = backStack,
        onBack = { backStack.removeLastOrNull() },
        modifier = modifier,
        entryProvider = entryProvider {
            entry<NoteListKey> { NoteListRoute(onNoteClick = { backStack.add(NoteDetailKey(it.value)) }) }
            entry<NoteDetailKey> { key -> NoteDetailRoute(key.id) }
        },
    )
}
```

## Root: edge to edge and test tags

```kotlin
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        setContent {
            AppTheme {
                Scaffold(Modifier.semantics { testTagsAsResourceId = true }) { padding ->
                    AppNav(NoteListKey, Modifier.padding(padding))
                }
            }
        }
    }
}
```

## Trace section

```kotlin
suspend fun loadFirstPage() = trace("feed.firstRender") {
    repository.refresh()
}
```

## One-off events as state

```kotlin
data class EditUiState(val draft: String = "", val userMessage: String? = null)

fun save() = viewModelScope.launch {
    val message = try {
        repository.save(_uiState.value.draft)
        "Saved"
    } catch (e: CancellationException) {
        throw e
    } catch (e: IOException) {
        "Couldn't save"
    }
    _uiState.update { it.copy(userMessage = message) }
}

fun onMessageShown() = _uiState.update { it.copy(userMessage = null) }
```
