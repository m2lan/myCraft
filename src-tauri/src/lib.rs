use std::fs;
use std::path::PathBuf;
use tauri::Manager;

fn workspace_file_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to resolve app_data_dir: {}", e))?;
    if !dir.exists() {
        fs::create_dir_all(&dir).map_err(|e| format!("Failed to create app data dir: {}", e))?;
    }
    Ok(dir.join("workspace.json"))
}

#[tauri::command]
fn load_workspace(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let path = workspace_file_path(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    let data = fs::read_to_string(&path).map_err(|e| format!("Failed to read workspace: {}", e))?;
    Ok(Some(data))
}

#[tauri::command]
fn save_workspace(app: tauri::AppHandle, payload: String) -> Result<String, String> {
    let path = workspace_file_path(&app)?;
    let tmp_path = path.with_extension("json.tmp");
    fs::write(&tmp_path, payload.as_bytes())
        .map_err(|e| format!("Failed to write temp workspace: {}", e))?;
    fs::rename(&tmp_path, &path)
        .map_err(|e| format!("Failed to commit workspace file: {}", e))?;
    Ok(path.to_string_lossy().to_string())
}

#[tauri::command]
fn export_markdown(app: tauri::AppHandle, filename: String, content: String) -> Result<String, String> {
    let base = app
        .path()
        .document_dir()
        .or_else(|_| app.path().app_data_dir())
        .map_err(|e| format!("Failed to resolve export dir: {}", e))?;
    let export_dir = base.join("MyCraft Exports");
    if !export_dir.exists() {
        fs::create_dir_all(&export_dir)
            .map_err(|e| format!("Failed to create export dir: {}", e))?;
    }
    let safe_name: String = filename
        .chars()
        .map(|c| match c {
            '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|' => '-',
            _ => c,
        })
        .collect();
    let final_name = if safe_name.trim().is_empty() {
        "untitled.md".to_string()
    } else if safe_name.ends_with(".md") {
        safe_name
    } else {
        format!("{}.md", safe_name)
    };
    let target = export_dir.join(final_name);
    fs::write(&target, content.as_bytes())
        .map_err(|e| format!("Failed to write markdown export: {}", e))?;
    Ok(target.to_string_lossy().to_string())
}

#[tauri::command]
fn get_data_path(app: tauri::AppHandle) -> Result<String, String> {
    let path = workspace_file_path(&app)?;
    Ok(path.to_string_lossy().to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            load_workspace,
            save_workspace,
            export_markdown,
            get_data_path
        ])
        .run(tauri::generate_context!())
        .expect("error while running MyCraft");
}
