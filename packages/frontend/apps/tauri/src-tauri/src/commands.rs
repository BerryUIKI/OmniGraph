use crate::storage::{GraphLinkRecord, GraphNodeRecord, SearchResult, StorageManager};
use serde::{Deserialize, Serialize};
use std::sync::OnceLock;

static STORAGE: OnceLock<StorageManager> = OnceLock::new();

fn get_storage() -> &'static StorageManager {
    STORAGE.get_or_init(|| StorageManager::new().expect("Failed to initialize SQLite FTS5 database"))
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SystemInfo {
    pub app_name: String,
    pub version: String,
    pub os_name: String,
    pub arch: String,
    pub storage_engine: String,
}

#[tauri::command]
pub fn get_system_info() -> SystemInfo {
    SystemInfo {
        app_name: "OmniGraph".into(),
        version: env!("CARGO_PKG_VERSION").into(),
        os_name: std::env::consts::OS.into(),
        arch: std::env::consts::ARCH.into(),
        storage_engine: "SQLite WAL + FTS5 Full-Text Search".into(),
    }
}

#[tauri::command]
pub async fn save_canvas_nodes(workspace_id: String, nodes: Vec<GraphNodeRecord>) -> Result<bool, String> {
    get_storage()
        .save_nodes(&workspace_id, &nodes)
        .map(|_| true)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn load_canvas_nodes(workspace_id: String) -> Result<Vec<GraphNodeRecord>, String> {
    get_storage()
        .load_nodes(&workspace_id)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn search_canvas_nodes(query: String) -> Result<Vec<SearchResult>, String> {
    get_storage()
        .search_fts(&query)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn save_graph_links(links: Vec<GraphLinkRecord>) -> Result<bool, String> {
    get_storage()
        .save_links(&links)
        .map(|_| true)
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_all_graph_links() -> Result<Vec<GraphLinkRecord>, String> {
    get_storage()
        .get_all_links()
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! Welcome to OmniGraph.", name)
}
