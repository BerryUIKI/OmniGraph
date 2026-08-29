mod commands;
mod storage;

pub use commands::*;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .invoke_handler(tauri::generate_handler![
            commands::get_system_info,
            commands::save_canvas_nodes,
            commands::load_canvas_nodes,
            commands::search_canvas_nodes,
            commands::save_graph_links,
            commands::get_all_graph_links,
            commands::greet
        ])
        .run(tauri::generate_context!())
        .expect("error while running OmniGraph Tauri application");
}
