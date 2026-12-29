use crate::core::error::{FerrumError, FerrumResult};
use crate::filesystem::domain::{BatchOpResult, FileEntry};
use crate::filesystem::service::entry_from_path;
use crate::shared::path_utils::{expand_and_resolve, unique_destination, validate_single_name};
use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;

const ALLOWED_APPS: &[(&str, &str)] = &[
    ("antigravity", "Antigravity"),
    ("code", "VS Code"),
    ("cursor", "Cursor"),
    ("kate", "Kate"),
    ("gedit", "Editor de texto"),
    ("ark", "Ark"),
];

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct InstalledApp {
    pub id: String,
    pub label: String,
}

fn binary_exists_in_path(bin: &str) -> bool {
    let Some(path_var) = std::env::var_os("PATH") else {
        return false;
    };
    std::env::split_paths(&path_var).any(|dir| {
        let candidate = dir.join(bin);
        if !candidate.is_file() {
            return false;
        }
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            fs::metadata(&candidate)
                .map(|m| (m.permissions().mode() & 0o111) != 0)
                .unwrap_or(false)
        }
        #[cfg(not(unix))]
        {
            true
        }
    })
}

pub fn list_available_open_apps() -> Vec<InstalledApp> {
    ALLOWED_APPS
        .iter()
        .filter(|(bin, _)| binary_exists_in_path(bin))
        .map(|(bin, label)| InstalledApp {
            id: (*bin).to_string(),
            label: (*label).to_string(),
        })
        .collect()
}

pub fn open_with_app(raw_path: &str, app_id: &str) -> FerrumResult<()> {
    let resolved = expand_and_resolve(raw_path)?;

    if app_id == "system-dialog" {
        for client in ["kioclient", "kioclient5"] {
            if binary_exists_in_path(client) {
                let status = Command::new(client).arg("openWith").arg(&resolved).spawn();
                if status.is_ok() {
                    return Ok(());
                }
            }
        }
        return open::that_detached(&resolved)
            .map_err(|e| FerrumError::ExternalLaunch(e.to_string()));
    }

    let Some((bin, _)) = ALLOWED_APPS.iter().find(|(id, _)| *id == app_id) else {
        return Err(FerrumError::InvalidOperation(format!(
            "Aplicación no permitida: {app_id}"
        )));
    };

    Command::new(bin)
        .arg(&resolved)
        .spawn()
        .map(|_| ())
        .map_err(|e| FerrumError::ExternalLaunch(e.to_string()))
}

fn copy_recursive(src: &Path, dst: &Path) -> std::io::Result<()> {
    if src.is_dir() {
        fs::create_dir_all(dst)?;
        for entry in fs::read_dir(src)? {
            let entry = entry?;
            let child_src = entry.path();
            let child_dst = dst.join(entry.file_name());
            copy_recursive(&child_src, &child_dst)?;
        }
        Ok(())
    } else {
        fs::copy(src, dst)?;
        Ok(())
    }
}

pub fn duplicate_items(paths: &[String]) -> FerrumResult<BatchOpResult> {
    let mut affected = 0usize;
    let mut failed = Vec::new();

    for raw in paths {
        let src = match expand_and_resolve(raw) {
            Ok(p) => p,
            Err(e) => {
                failed.push(format!("{raw}: {e}"));
                continue;
            }
        };
        let target = unique_destination(&src);
        match copy_recursive(&src, &target) {
            Ok(()) => affected += 1,
            Err(e) => failed.push(format!("{}: {e}", src.display())),
        }
    }

    Ok(BatchOpResult {
        affected_count: affected,
        freed_bytes: 0,
        failed,
    })
}

pub fn create_templated_file(parent: &str, name: &str, template: &str) -> FerrumResult<FileEntry> {
    let dir = expand_and_resolve(parent)?;
    if !dir.is_dir() {
        return Err(FerrumError::InvalidOperation(format!(
            "La ruta no es una carpeta: {}",
            dir.display()
        )));
    }
    let clean = validate_single_name(name)?;
    let target = dir.join(clean);
    if target.exists() {
        return Err(FerrumError::InvalidOperation(format!(
            "Ya existe un archivo con ese nombre: {}",
            target.display()
        )));
    }

    let content = match template {
        "markdown" => {
            let stem = Path::new(clean)
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("Notas");
            format!("# {stem}\n\n")
        }
        "bash" => "#!/usr/bin/env bash\nset -euo pipefail\n\n".to_string(),
        _ => String::new(),
    };

    fs::write(&target, content)?;

    if template == "bash" {
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            let perms = fs::Permissions::from_mode(0o755);
            let _ = fs::set_permissions(&target, perms);
        }
    }

    entry_from_path(&target)
}

pub fn archive_stem(file_name: &str) -> String {
    let lower = file_name.to_ascii_lowercase();
    for compound in [".tar.gz", ".tar.xz", ".tar.zst", ".tar.bz2"] {
        if lower.ends_with(compound) {
            return file_name[..file_name.len() - compound.len()].to_string();
        }
    }
    for single in [".tgz", ".txz", ".tar", ".zip", ".7z", ".rar"] {
        if lower.ends_with(single) {
            return file_name[..file_name.len() - single.len()].to_string();
        }
    }
    Path::new(file_name)
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or(file_name)
        .to_string()
}

pub fn compress_items(paths: &[String], format: &str) -> FerrumResult<FileEntry> {
    if paths.is_empty() {
        return Err(FerrumError::InvalidOperation(
            "No hay elementos seleccionados para comprimir".to_string(),
        ));
    }

    let ext = match format {
        "zip" => "zip",
        "tar.gz" => "tar.gz",
        "7z" => "7z",
        _ => {
            return Err(FerrumError::InvalidOperation(format!(
                "Formato de compresión no compatible: {format}"
            )));
        }
    };

    let mut resolved = Vec::with_capacity(paths.len());
    for raw in paths {
        resolved.push(expand_and_resolve(raw)?);
    }

    let parent: PathBuf = resolved[0].parent().map(Path::to_path_buf).ok_or_else(|| {
        FerrumError::InvalidOperation("No se pudo determinar la carpeta padre".to_string())
    })?;

    let mut names = Vec::with_capacity(resolved.len());
    for item in &resolved {
        if item.parent() != Some(parent.as_path()) {
            return Err(FerrumError::InvalidOperation(
                "Todos los elementos a comprimir deben estar en la misma carpeta".to_string(),
            ));
        }
        let name = item
            .file_name()
            .ok_or_else(|| FerrumError::InvalidOperation("Nombre de archivo inválido".to_string()))?
            .to_os_string();
        names.push(name);
    }

    let base_name = if resolved.len() == 1 {
        let first_name = resolved[0]
            .file_stem()
            .and_then(|s| s.to_str())
            .unwrap_or("archivo");
        format!("{first_name}.{ext}")
    } else {
        let dir_name = parent
            .file_name()
            .and_then(|s| s.to_str())
            .unwrap_or("archivos");
        format!("{dir_name}.{ext}")
    };

    let archive_path = unique_destination(&parent.join(base_name));

    let output = match format {
        "zip" => Command::new("zip")
            .arg("-r")
            .arg(&archive_path)
            .args(&names)
            .current_dir(&parent)
            .output(),
        "tar.gz" => Command::new("tar")
            .arg("-czf")
            .arg(&archive_path)
            .args(&names)
            .current_dir(&parent)
            .output(),
        "7z" => Command::new("7z")
            .arg("a")
            .arg(&archive_path)
            .args(&names)
            .current_dir(&parent)
            .output(),
        _ => unreachable!(),
    }
    .map_err(|e| {
        FerrumError::ExternalLaunch(format!("No se encontró la herramienta para .{ext}: {e}"))
    })?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        return Err(FerrumError::InvalidOperation(if stderr.is_empty() {
            format!("Falló la compresión a .{ext}")
        } else {
            stderr
        }));
    }

    entry_from_path(&archive_path)
}

pub fn extract_archive(raw_path: &str, into_subfolder: bool) -> FerrumResult<String> {
    let src = expand_and_resolve(raw_path)?;
    if !src.is_file() {
        return Err(FerrumError::InvalidOperation(
            "Solo se pueden extraer archivos comprimidos".to_string(),
        ));
    }

    let parent = src.parent().map(Path::to_path_buf).ok_or_else(|| {
        FerrumError::InvalidOperation("No se pudo determinar la carpeta padre".to_string())
    })?;
    let file_name = src.file_name().and_then(|n| n.to_str()).unwrap_or_default();
    let lower = file_name.to_ascii_lowercase();

    let dest = if into_subfolder {
        let stem = archive_stem(file_name);
        let folder = unique_destination(&parent.join(stem));
        fs::create_dir_all(&folder)?;
        folder
    } else {
        parent
    };

    let output = if lower.ends_with(".zip") {
        Command::new("unzip")
            .arg("-o")
            .arg(&src)
            .arg("-d")
            .arg(&dest)
            .output()
    } else if lower.ends_with(".tar.gz")
        || lower.ends_with(".tgz")
        || lower.ends_with(".tar.xz")
        || lower.ends_with(".txz")
        || lower.ends_with(".tar.zst")
        || lower.ends_with(".tar.bz2")
        || lower.ends_with(".tar")
    {
        Command::new("tar")
            .arg("-xf")
            .arg(&src)
            .arg("-C")
            .arg(&dest)
            .output()
    } else if lower.ends_with(".7z") {
        Command::new("7z")
            .arg("x")
            .arg("-y")
            .arg(format!("-o{}", dest.display()))
            .arg(&src)
            .output()
    } else if lower.ends_with(".rar") {
        Command::new("unrar")
            .arg("x")
            .arg("-o+")
            .arg(&src)
            .arg(&dest)
            .output()
    } else {
        return Err(FerrumError::InvalidOperation(
            "Formato comprimido no compatible".to_string(),
        ));
    }
    .map_err(|e| {
        FerrumError::ExternalLaunch(format!("No se encontró la herramienta para extraer: {e}"))
    })?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        return Err(FerrumError::InvalidOperation(if stderr.is_empty() {
            "No se pudo extraer el archivo".to_string()
        } else {
            stderr
        }));
    }

    Ok(dest.display().to_string())
}

pub fn set_file_executable(raw_path: &str, executable: bool) -> FerrumResult<FileEntry> {
    let resolved = expand_and_resolve(raw_path)?;
    if resolved.is_dir() {
        return Err(FerrumError::InvalidOperation(
            "Solo se pueden cambiar permisos de ejecución en archivos".to_string(),
        ));
    }

    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let meta = fs::metadata(&resolved)?;
        let mode = meta.permissions().mode();
        let next_mode = if executable {
            (mode | ((mode & 0o444) >> 2)) | 0o100
        } else {
            mode & !0o111
        };
        fs::set_permissions(&resolved, fs::Permissions::from_mode(next_mode))?;
    }

    entry_from_path(&resolved)
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn archive_stem_handles_compound_and_simple_extensions() {
        assert_eq!(archive_stem("backup.tar.gz"), "backup");
        assert_eq!(archive_stem("ferrum.tar.xz"), "ferrum");
        assert_eq!(archive_stem("docs.zip"), "docs");
        assert_eq!(archive_stem("bundle.7z"), "bundle");
    }

    #[test]
    fn duplicates_files_and_folders_cleanly() {
        let dir = tempdir().expect("tempdir");
        let file = dir.path().join("notes.txt");
        fs::write(&file, "hola").expect("write");

        let res = duplicate_items(&[file.display().to_string()]).expect("duplicate");
        assert_eq!(res.affected_count, 1);
        assert!(dir.path().join("notes (copia 1).txt").is_file());
    }

    #[test]
    fn creates_bash_script_executable_and_toggles_permissions() {
        let dir = tempdir().expect("tempdir");
        let script = create_templated_file(&dir.path().display().to_string(), "deploy.sh", "bash")
            .expect("create bash");
        assert!(script.is_executable);
        let content = fs::read_to_string(&script.path).expect("read");
        assert!(content.starts_with("#!/usr/bin/env bash"));

        let disabled = set_file_executable(&script.path, false).expect("chmod -x");
        assert!(!disabled.is_executable);

        let reenabled = set_file_executable(&script.path, true).expect("chmod +x");
        assert!(reenabled.is_executable);
    }

    #[test]
    fn compresses_and_extracts_tar_gz_cleanly() {
        let dir = tempdir().expect("tempdir");
        let file = dir.path().join("hello.txt");
        fs::write(&file, "contenido").expect("write");

        let archive =
            compress_items(&[file.display().to_string()], "tar.gz").expect("compress tar.gz");
        assert!(archive.name.ends_with(".tar.gz"));

        let dest = extract_archive(&archive.path, true).expect("extract tar.gz");
        assert!(Path::new(&dest).join("hello.txt").is_file());
    }
}
