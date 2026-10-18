package dev.astack.notes

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.ReportDrawnWhen
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.testTagsAsResourceId
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import notes.core.Note
import okhttp3.OkHttpClient

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val mock = MockConfig.from(intent)
        val api = NotesApi(OkHttpClient.Builder().addInterceptor(mock.interceptor).build(), mock.baseUrl)
        setContent {
            MaterialTheme {
                NotesRoute(viewModel { NotesViewModel(api) })
            }
        }
    }
}

@Composable
fun NotesRoute(viewModel: NotesViewModel, modifier: Modifier = Modifier) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val query by viewModel.query.collectAsStateWithLifecycle()
    val draft by viewModel.draft.collectAsStateWithLifecycle()
    ReportDrawnWhen { state !is NotesUiState.Loading }
    NotesScreen(
        state = state,
        query = query,
        draft = draft,
        onQueryChange = viewModel::onQueryChange,
        onDraftChange = viewModel::onDraftChange,
        onAdd = viewModel::add,
        onRetry = viewModel::load,
        modifier = modifier,
    )
}

@Composable
fun NotesScreen(
    state: NotesUiState,
    query: String,
    draft: String,
    onQueryChange: (String) -> Unit,
    onDraftChange: (String) -> Unit,
    onAdd: () -> Unit,
    onRetry: () -> Unit,
    modifier: Modifier = Modifier,
) {
    Scaffold(modifier.semantics { testTagsAsResourceId = true }) { padding ->
        Column(
            Modifier.padding(padding).padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Text("Notes", style = MaterialTheme.typography.headlineMedium)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = draft,
                    onValueChange = onDraftChange,
                    modifier = Modifier.weight(1f).testTag("notes.input"),
                    placeholder = { Text("New note") },
                    singleLine = true,
                )
                Button(onClick = onAdd, enabled = draft.isNotBlank(), modifier = Modifier.testTag("notes.add")) {
                    Text("Add")
                }
            }
            OutlinedTextField(
                value = query,
                onValueChange = onQueryChange,
                modifier = Modifier.fillMaxWidth().testTag("notes.search"),
                placeholder = { Text("Search") },
                singleLine = true,
            )
            NotesContent(state, onRetry)
        }
    }
}

@Composable
fun NotesContent(state: NotesUiState, onRetry: () -> Unit, modifier: Modifier = Modifier) {
    when (state) {
        NotesUiState.Loading -> CircularProgressIndicator(modifier)
        NotesUiState.Empty -> Text("No notes yet. Add one above.", modifier.testTag("notes.empty"))
        is NotesUiState.Error -> Column(modifier, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Couldn't load notes", style = MaterialTheme.typography.titleMedium)
            Text(state.message, Modifier.testTag("notes.error"))
            Button(onClick = onRetry, modifier = Modifier.testTag("notes.retry")) { Text("Retry") }
        }
        is NotesUiState.Success -> LazyColumn(modifier.fillMaxSize().testTag("notes.list")) {
            items(state.notes, key = { it.id }, contentType = { "note" }) { note ->
                Text(note.text, Modifier.fillMaxWidth().padding(vertical = 12.dp).testTag("notes.row.${note.id}"))
            }
        }
    }
}

@Preview
@Composable
private fun LoadingPreview() = NotesContent(NotesUiState.Loading, {})

@Preview
@Composable
private fun EmptyPreview() = NotesContent(NotesUiState.Empty, {})

@Preview
@Composable
private fun ErrorPreview() = NotesContent(NotesUiState.Error("The server returned 503."), {})

@Preview
@Composable
private fun LoadedPreview() =
    NotesContent(NotesUiState.Success(listOf(Note(1, "Buy oat milk", "2026-01-01T00:00:00Z"))), {})
