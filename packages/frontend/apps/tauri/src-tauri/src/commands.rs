use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
pub struct SystemInfo {
    pub app_name: String,
    pub version: String,
    pub os_name: String,
    pub arch: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct WorkspaceMeta {
    pub id: String,
    pub name: String,
    pub path: String,
    pub created_at: u64,
}

#[tauri::command]
pub fn get_system_info() -> SystemInfo {
    SystemInfo {
        app_name: "OmniGraph".into(),
        version: env!("CARGO_PKG_VERSION").into(),
        os_name: std::env::consts::OS.into(),
        arch: std::env::consts::ARCH.into(),
    }
}

#[tauri::command]
pub async fn list_local_workspaces() -> Result<Vec<WorkspaceMeta>, String> {
    Ok(vec![
        WorkspaceMeta {
            id: "default-workspace".into(),
            name: "OmniGraph Primary Workspace".into(),
            path: "~/.omnigraph/workspaces/primary".into(),
            created_at: 1700000000,
        }
    ])
}

#[tauri::command]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! Welcome to OmniGraph.", name)
}
