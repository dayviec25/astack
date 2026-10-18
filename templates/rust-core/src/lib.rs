use serde::{Deserialize, Serialize};

uniffi::setup_scaffolding!();

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize, uniffi::Record)]
pub struct Item {
    pub id: i64,
    pub name: String,
}

#[derive(Debug, thiserror::Error, uniffi::Error)]
pub enum CoreError {
    #[error("query is empty")]
    EmptyQuery,
}

#[uniffi::export]
pub fn search(items: Vec<Item>, query: String) -> Result<Vec<Item>, CoreError> {
    let needle = query.trim().to_lowercase();
    if needle.is_empty() {
        return Err(CoreError::EmptyQuery);
    }
    Ok(items.into_iter().filter(|item| item.name.to_lowercase().contains(&needle)).collect())
}

#[cfg(target_arch = "wasm32")]
mod web {
    use wasm_bindgen::prelude::*;

    #[wasm_bindgen]
    pub fn search(items: JsValue, query: String) -> Result<JsValue, JsError> {
        let items = serde_wasm_bindgen::from_value(items)?;
        let found = super::search(items, query)?;
        Ok(serde_wasm_bindgen::to_value(&found)?)
    }
}
