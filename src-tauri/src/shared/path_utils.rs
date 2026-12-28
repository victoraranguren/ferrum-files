use crate::core::error::{FerrumError, FerrumResult};
use std::fs::Metadata;
use std::path::{Path, PathBuf};
use std::time::{SystemTime, UNIX_EPOCH};

pub fn expand_and_resolve(raw: &str) -> FerrumResult<PathBuf> {
    let trimmed = raw.trim();
    if trimmed.is_empty() {
        return dirs::home_dir().ok_or_else(|| {
            FerrumError::NotFound("No se pudo determinar la carpeta personal".to_string())
        });
    }

    let expanded = if trimmed == "~" {
        dirs::home_dir().unwrap_or_else(|| PathBuf::from("/"))
    } else if let Some(rest) = trimmed.strip_prefix("~/") {
        dirs::home_dir()
            .unwrap_or_else(|| PathBuf::from("/"))
            .join(rest)
    } else {
        PathBuf::from(trimmed)
    };

    if !expanded.exists() {
        return Err(FerrumError::NotFound(expanded.display().to_string()));
    }

    Ok(expanded)
}

pub fn validate_single_name(name: &str) -> FerrumResult<&str> {
    let trimmed = name.trim();
    if trimmed.is_empty()
        || trimmed == "."
        || trimmed == ".."
        || trimmed.contains('/')
        || trimmed.contains('\\')
        || trimmed.contains('\0')
    {
        return Err(FerrumError::InvalidOperation(format!(
            "Nombre de archivo inválido: '{name}'"
        )));
    }
    Ok(trimmed)
}

pub fn unique_destination(dest: &Path) -> PathBuf {
    if !dest.exists() {
        return dest.to_path_buf();
    }

    let parent = dest.parent().unwrap_or_else(|| Path::new("/"));
    let stem = dest
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or("archivo");
    let ext = dest.extension().and_then(|e| e.to_str());

    for index in 1..10_000 {
        let candidate_name = match ext {
            Some(e) => format!("{stem} (copia {index}).{e}"),
            None => format!("{stem} (copia {index})"),
        };
        let candidate = parent.join(candidate_name);
        if !candidate.exists() {
            return candidate;
        }
    }

    dest.to_path_buf()
}

pub fn is_hidden_name(name: &str) -> bool {
    name.starts_with('.')
}

pub fn modified_ms(meta: &Metadata) -> i64 {
    meta.modified()
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

pub fn days_since(timestamp: SystemTime) -> u64 {
    SystemTime::now()
        .duration_since(timestamp)
        .map(|d| d.as_secs() / 86_400)
        .unwrap_or(0)
}

pub fn is_virtual_linux_mount(path: &Path) -> bool {
    let s = path.to_string_lossy();
    s == "/proc"
        || s == "/sys"
        || s == "/dev"
        || s == "/run"
        || s.starts_with("/proc/")
        || s.starts_with("/sys/")
        || s.starts_with("/dev/")
}
