package dev.astack.notes

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import notes.core.Note
import notes.core.search

sealed interface NotesUiState {
    data object Loading : NotesUiState
    data class Success(val notes: List<Note>) : NotesUiState
    data object Empty : NotesUiState
    data class Error(val message: String) : NotesUiState
}

class NotesViewModel(private val api: NotesApi) : ViewModel() {
    private val source = MutableStateFlow<NotesUiState>(NotesUiState.Loading)
    private val _query = MutableStateFlow("")
    private val _draft = MutableStateFlow("")
    val query: StateFlow<String> = _query.asStateFlow()
    val draft: StateFlow<String> = _draft.asStateFlow()

    val uiState: StateFlow<NotesUiState> = combine(source, _query) { state, query ->
        if (state is NotesUiState.Success) NotesUiState.Success(search(state.notes, query)) else state
    }
        .flowOn(Dispatchers.Default)
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), NotesUiState.Loading)

    init {
        load()
    }

    fun onQueryChange(value: String) {
        _query.value = value
    }

    fun onDraftChange(value: String) {
        _draft.value = value
    }

    fun load() {
        viewModelScope.launch {
            source.value = NotesUiState.Loading
            source.value = try {
                val notes = api.list()
                if (notes.isEmpty()) NotesUiState.Empty else NotesUiState.Success(notes)
            } catch (e: AppError) {
                NotesUiState.Error(e.message.orEmpty())
            }
        }
    }

    fun add() {
        val text = _draft.value.trim()
        if (text.isEmpty()) return
        viewModelScope.launch {
            try {
                api.add(text)
                _draft.value = ""
                load()
            } catch (e: AppError) {
                source.value = NotesUiState.Error(e.message.orEmpty())
            }
        }
    }
}
