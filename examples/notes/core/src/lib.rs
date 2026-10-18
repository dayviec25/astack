use serde::Deserialize;

uniffi::setup_scaffolding!();

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Deserialize)]
#[serde(transparent)]
pub struct NoteId(pub i64);

uniffi::custom_newtype!(NoteId, i64);

#[derive(Debug, Clone, PartialEq, Deserialize, uniffi::Record)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Note {
    pub id: NoteId,
    pub text: String,
    pub created_at: String,
}

#[derive(Debug, thiserror::Error, uniffi::Error)]
pub enum CoreError {
    #[error("invalid notes JSON: {reason}")]
    InvalidJson { reason: String },
}

#[uniffi::export]
pub fn parse_notes(json: String) -> Result<Vec<Note>, CoreError> {
    serde_json::from_str(&json).map_err(|e| CoreError::InvalidJson { reason: e.to_string() })
}

#[uniffi::export]
pub fn search(notes: Vec<Note>, query: String) -> Vec<Note> {
    let needle = query.trim().to_lowercase();
    if needle.is_empty() {
        return notes;
    }
    notes.into_iter().filter(|note| note.text.to_lowercase().contains(&needle)).collect()
}
