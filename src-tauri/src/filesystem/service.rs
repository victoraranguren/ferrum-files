use crate::core::error::{FerrumError, FerrumResult};
use crate::core::state::{AppState, UndoAction};
use crate::filesystem::domain::{
    BatchOpResult, BreadcrumbSegment, DirectoryListing, DriveInfo, FileEntry, PlaceItem,
    PlacesSummary, ResolvedPathTarget, UndoResult,
};
use crate::shared::file_category::{classify_extension, is_dev_build_segment, FileCategory};
use crate::shared::path_utils::{
    expand_and_resolve, is_hidden_name, is_virtual_linux_mount, modified_ms, unique_destination,
    validate_single_name,
};
use jwalk::WalkDir;
use std::collections::HashSet;
use std::fs;
use std::path::{Component, Path, PathBuf};
use std::process::Command;
use sysinfo::Disks;

fn percent_decode_uri(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            let hi = (bytes[i + 1] as char).to_digit(16);
            let lo = (bytes[i + 2] as char).to_digit(16);
            if let (Some(h), Some(l)) = (hi, lo) {
                out.push(((h << 4) | l) as u8);
                i += 3;
                continue;
            }
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8(out).unwrap_or_else(|_| input.to_string())
}

pub fn resolve_startup_path_arg(raw_arg: &str) -> Option<String> {
    let trimmed = raw_arg.trim();
    if trimmed.is_empty() || trimmed.starts_with('-') {
        return None;
    }

    let cleaned = if let Some(rest) = trimmed.strip_prefix("file://") {
        let without_host = rest.strip_prefix("localhost").unwrap_or(rest);
        percent_decode_uri(without_host)
    } else {
        trimmed.to_string()
    };

    let resolved = expand_and_resolve(&cleaned).ok()?;
    if resolved.is_dir() {
        Some(resolved.display().to_string())
    } else {
        resolved.parent().map(|p| p.display().to_string())
    }
}

pub fn get_startup_path() -> Option<String> {
    std::env::args()
        .skip(1)
        .find_map(|arg| resolve_startup_path_arg(&arg))
}

pub fn get_places_and_drives() -> PlacesSummary {
    let home = dirs::home_dir().unwrap_or_else(|| PathBuf::from("/"));
    let mut places = Vec::new();
    let mut seen_paths = HashSet::new();

    let mut push_place = |id: &str, label: &str, path: Option<PathBuf>, icon: &str| {
        if let Some(p) = path {
            if p.exists() && seen_paths.insert(p.clone()) {
                places.push(PlaceItem {
                    id: id.to_string(),
                    label: label.to_string(),
                    path: p.display().to_string(),
                    icon: icon.to_string(),
                });
            }
        }
    };

    push_place("home", "Carpeta personal", Some(home.clone()), "home");
    push_place("desktop", "Escritorio", dirs::desktop_dir(), "monitor");
    push_place("downloads", "Descargas", dirs::download_dir(), "download");
    push_place("documents", "Documentos", dirs::document_dir(), "file-text");
    push_place("pictures", "Imágenes", dirs::picture_dir(), "image");
    push_place("music", "Música", dirs::audio_dir(), "music");
    push_place("videos", "Videos", dirs::video_dir(), "film");

    for (label, rel) in [
        ("Proyectos", "Projects"),
        ("Proyectos", "Proyectos"),
        ("Dev", "Dev"),
        ("Developer", "Developer"),
        ("Code", "Code"),
        ("Workspace", "workspace"),
    ] {
        let candidate = home.join(rel);
        if candidate.exists() {
            push_place("projects", label, Some(candidate), "code");
            break;
        }
    }

    let trash_files = home.join(".local/share/Trash/files");
    if trash_files.exists() {
        push_place("trash", "Papelera", Some(trash_files), "trash");
    }

    let disks = Disks::new_with_refreshed_list();
    let mut seen_mounts = HashSet::new();
    let mut drives = Vec::new();

    for disk in disks.list() {
        let mount = disk.mount_point().to_path_buf();
        let mount_str = mount.display().to_string();
        let fs_type = disk.file_system().to_string_lossy().to_string();

        if disk.total_space() == 0 {
            continue;
        }
        if mount_str.starts_with("/snap")
            || mount_str.starts_with("/boot/efi")
            || mount_str.starts_with("/var/lib/docker")
            || fs_type == "squashfs"
            || fs_type == "tmpfs"
            || fs_type == "overlay"
        {
            continue;
        }
        if !seen_mounts.insert(mount_str.clone()) {
            continue;
        }

        let total = disk.total_space();
        let available = disk.available_space();
        let used = total.saturating_sub(available);
        let usage_percent = if total > 0 {
            ((used as f64 / total as f64) * 1000.0).round() / 10.0
        } else {
            0.0
        };

        let raw_name = disk.name().to_string_lossy().trim().to_string();
        let friendly_name = if mount_str == "/" {
            "Sistema (/)".to_string()
        } else if mount_str == "/home" {
            "Inicio (/home)".to_string()
        } else if !raw_name.is_empty() && !raw_name.starts_with("/dev/") {
            raw_name
        } else {
            mount
                .file_name()
                .and_then(|n| n.to_str())
                .map(|s| s.to_string())
                .unwrap_or_else(|| mount_str.clone())
        };

        drives.push(DriveInfo {
            name: friendly_name,
            mount_point: mount_str,
            fs_type,
            total_bytes: total,
            available_bytes: available,
            used_bytes: used,
            usage_percent,
            is_removable: disk.is_removable(),
        });
    }

    drives.sort_by(|a, b| a.mount_point.cmp(&b.mount_point));

    PlacesSummary {
        home_path: home.display().to_string(),
        places,
        drives,
    }
}

pub fn build_breadcrumbs(path: &Path) -> Vec<BreadcrumbSegment> {
    let mut segments = Vec::new();
    let mut current = PathBuf::new();

    for component in path.components() {
        match component {
            Component::RootDir => {
                current.push("/");
                segments.push(BreadcrumbSegment {
                    label: "/".to_string(),
                    path: "/".to_string(),
                });
            }
            Component::Normal(part) => {
                current.push(part);
                segments.push(BreadcrumbSegment {
                    label: part.to_string_lossy().to_string(),
                    path: current.display().to_string(),
                });
            }
            _ => {}
        }
    }

    segments
}

pub fn entry_from_path(path: &Path) -> FerrumResult<FileEntry> {
    let symlink_meta = fs::symlink_metadata(path)?;
    let is_symlink = symlink_meta.file_type().is_symlink();
    let meta = if is_symlink {
        fs::metadata(path).unwrap_or(symlink_meta)
    } else {
        symlink_meta
    };

    let name = path
        .file_name()
        .map(|n| n.to_string_lossy().to_string())
        .unwrap_or_else(|| path.display().to_string());
    let is_dir = meta.is_dir();
    let is_hidden = is_hidden_name(&name);
    let extension = if is_dir {
        None
    } else {
        path.extension()
            .and_then(|e| e.to_str())
            .map(|e| e.to_ascii_lowercase())
    };

    let category = if is_dir {
        if is_dev_build_segment(&name) {
            FileCategory::DevBuild
        } else {
            FileCategory::Other
        }
    } else {
        classify_extension(extension.as_deref())
    };

    Ok(FileEntry {
        name,
        path: path.display().to_string(),
        is_dir,
        is_symlink,
        is_hidden,
        size: if is_dir { 0 } else { meta.len() },
        modified_ms: modified_ms(&meta),
        extension,
        category,
        readonly: meta.permissions().readonly(),
    })
}

pub fn resolve_path_target(raw_path: &str, base_dir: Option<&str>) -> ResolvedPathTarget {
    let trimmed = raw_path.trim();
    let candidate = if trimmed.is_empty() {
        base_dir
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(PathBuf::from)
            .or_else(dirs::home_dir)
            .unwrap_or_else(|| PathBuf::from("/"))
    } else if trimmed.starts_with("file://") {
        crate::desktop_integration::uri::file_uri_to_path(trimmed)
            .unwrap_or_else(|| PathBuf::from(trimmed))
    } else {
        let expanded = if trimmed == "~" {
            dirs::home_dir().unwrap_or_else(|| PathBuf::from("/"))
        } else if let Some(rest) = trimmed.strip_prefix("~/") {
            dirs::home_dir()
                .unwrap_or_else(|| PathBuf::from("/"))
                .join(rest)
        } else {
            PathBuf::from(trimmed)
        };

        if expanded.is_relative() {
            if let Some(base) = base_dir.map(str::trim).filter(|s| !s.is_empty()) {
                Path::new(base).join(expanded)
            } else {
                expanded
            }
        } else {
            expanded
        }
    };

    let final_path = if candidate.exists() {
        fs::canonicalize(&candidate).unwrap_or(candidate)
    } else {
        candidate
    };

    let exists = final_path.exists();
    let is_dir = exists && final_path.is_dir();

    let (parent_path, parent_exists) = match final_path.parent() {
        Some(parent) if !parent.as_os_str().is_empty() => {
            if parent.is_dir() {
                let canonical_parent =
                    fs::canonicalize(parent).unwrap_or_else(|_| parent.to_path_buf());
                (Some(canonical_parent.display().to_string()), true)
            } else {
                (Some(parent.display().to_string()), false)
            }
        }
        _ => (None, false),
    };

    let file_name = final_path
        .file_name()
        .map(|n| n.to_string_lossy().to_string());

    ResolvedPathTarget {
        exists,
        is_dir,
        path: final_path.display().to_string(),
        parent_path,
        file_name,
        parent_exists,
    }
}

pub fn list_directory(raw_path: &str, show_hidden: bool) -> FerrumResult<DirectoryListing> {
    let dir_path = expand_and_resolve(raw_path)?;
    if !dir_path.is_dir() {
        return Err(FerrumError::InvalidOperation(format!(
            "La ruta no es una carpeta: {}",
            dir_path.display()
        )));
    }

    let read_dir = fs::read_dir(&dir_path)?;
    let mut entries = Vec::new();
    let mut total_dirs = 0usize;
    let mut total_files = 0usize;
    let mut direct_files_bytes = 0u64;

    for item in read_dir {
        let Ok(entry) = item else {
            continue;
        };
        let path = entry.path();
        let Ok(file_entry) = entry_from_path(&path) else {
            continue;
        };

        if !show_hidden && file_entry.is_hidden {
            continue;
        }

        if file_entry.is_dir {
            total_dirs += 1;
        } else {
            total_files += 1;
            direct_files_bytes = direct_files_bytes.saturating_add(file_entry.size);
        }

        entries.push(file_entry);
    }

    entries.sort_by(|a, b| {
        b.is_dir
            .cmp(&a.is_dir)
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
    });

    let parent_path = dir_path.parent().map(|p| p.display().to_string());
    let breadcrumbs = build_breadcrumbs(&dir_path);

    Ok(DirectoryListing {
        path: dir_path.display().to_string(),
        parent_path,
        breadcrumbs,
        entries,
        total_dirs,
        total_files,
        direct_files_bytes,
    })
}

pub fn create_folder(parent: &str, name: &str) -> FerrumResult<FileEntry> {
    let parent_path = expand_and_resolve(parent)?;
    let clean_name = validate_single_name(name)?;
    let target = parent_path.join(clean_name);

    if target.exists() {
        return Err(FerrumError::InvalidOperation(format!(
            "Ya existe un elemento llamado '{clean_name}'"
        )));
    }

    fs::create_dir(&target)?;
    entry_from_path(&target)
}

pub fn create_file(parent: &str, name: &str) -> FerrumResult<FileEntry> {
    let parent_path = expand_and_resolve(parent)?;
    let clean_name = validate_single_name(name)?;
    let target = parent_path.join(clean_name);

    if target.exists() {
        return Err(FerrumError::InvalidOperation(format!(
            "Ya existe un elemento llamado '{clean_name}'"
        )));
    }

    fs::File::create(&target)?;
    entry_from_path(&target)
}

pub fn rename_item(path: &str, new_name: &str, state: &AppState) -> FerrumResult<FileEntry> {
    let source = expand_and_resolve(path)?;
    let clean_name = validate_single_name(new_name)?;
    let parent = source
        .parent()
        .ok_or_else(|| FerrumError::InvalidOperation("No se puede renombrar la raíz".into()))?;
    let target = parent.join(clean_name);

    if source == target {
        return entry_from_path(&source);
    }
    if target.exists() {
        return Err(FerrumError::InvalidOperation(format!(
            "Ya existe un elemento llamado '{clean_name}'"
        )));
    }

    fs::rename(&source, &target)?;
    state.push_undo(UndoAction::Rename {
        from: source,
        to: target.clone(),
    });

    entry_from_path(&target)
}

fn copy_recursive(src: &Path, dst: &Path) -> FerrumResult<()> {
    let meta = fs::symlink_metadata(src)?;
    if meta.is_dir() {
        fs::create_dir_all(dst)?;
        for entry in fs::read_dir(src)? {
            let entry = entry?;
            let child_dst = dst.join(entry.file_name());
            copy_recursive(&entry.path(), &child_dst)?;
        }
    } else {
        fs::copy(src, dst)?;
    }
    Ok(())
}

pub fn copy_items(sources: &[String], destination_dir: &str) -> FerrumResult<BatchOpResult> {
    let dest_root = expand_and_resolve(destination_dir)?;
    if !dest_root.is_dir() {
        return Err(FerrumError::InvalidOperation(
            "El destino debe ser una carpeta".into(),
        ));
    }

    let mut affected = 0usize;
    let mut failed = Vec::new();

    for raw in sources {
        let src = match expand_and_resolve(raw) {
            Ok(p) => p,
            Err(e) => {
                failed.push(format!("{raw}: {e}"));
                continue;
            }
        };

        let Some(file_name) = src.file_name() else {
            failed.push(format!("{raw}: nombre inválido"));
            continue;
        };

        let target = unique_destination(&dest_root.join(file_name));
        if src.is_dir() && target.starts_with(&src) {
            failed.push(format!(
                "{}: no se puede copiar una carpeta dentro de sí misma",
                src.display()
            ));
            continue;
        }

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

pub fn move_items(
    sources: &[String],
    destination_dir: &str,
    state: &AppState,
) -> FerrumResult<BatchOpResult> {
    let dest_root = expand_and_resolve(destination_dir)?;
    if !dest_root.is_dir() {
        return Err(FerrumError::InvalidOperation(
            "El destino debe ser una carpeta".into(),
        ));
    }

    let mut affected = 0usize;
    let mut failed = Vec::new();
    let mut moved_pairs = Vec::new();

    for raw in sources {
        let src = match expand_and_resolve(raw) {
            Ok(p) => p,
            Err(e) => {
                failed.push(format!("{raw}: {e}"));
                continue;
            }
        };

        let Some(file_name) = src.file_name() else {
            failed.push(format!("{raw}: nombre inválido"));
            continue;
        };

        let raw_target = dest_root.join(file_name);
        if raw_target == src {
            continue;
        }

        let target = unique_destination(&raw_target);
        if src.is_dir() && target.starts_with(&src) {
            failed.push(format!(
                "{}: no se puede mover una carpeta dentro de sí misma",
                src.display()
            ));
            continue;
        }

        let move_res = match fs::rename(&src, &target) {
            Ok(()) => Ok(()),
            Err(_) => {
                // Cross-filesystem fallback: recursive copy then remove source
                copy_recursive(&src, &target).and_then(|()| {
                    if src.is_dir() {
                        fs::remove_dir_all(&src)?;
                    } else {
                        fs::remove_file(&src)?;
                    }
                    Ok(())
                })
            }
        };

        match move_res {
            Ok(()) => {
                affected += 1;
                moved_pairs.push((src, target));
            }
            Err(e) => failed.push(format!("{}: {e}", src.display())),
        }
    }

    if !moved_pairs.is_empty() {
        state.push_undo(UndoAction::Move { moves: moved_pairs });
    }

    Ok(BatchOpResult {
        affected_count: affected,
        freed_bytes: 0,
        failed,
    })
}

fn quick_path_bytes(path: &Path) -> u64 {
    let Ok(meta) = fs::symlink_metadata(path) else {
        return 0;
    };
    if !meta.is_dir() {
        return meta.len();
    }
    WalkDir::new(path)
        .skip_hidden(false)
        .into_iter()
        .filter_map(|e| e.ok())
        .filter(|e| !e.file_type().is_dir())
        .filter_map(|e| e.metadata().ok())
        .map(|m| m.len())
        .sum()
}

pub fn trash_items(paths: &[String]) -> FerrumResult<BatchOpResult> {
    let mut resolved = Vec::new();
    let mut failed = Vec::new();
    let mut estimated_freed = 0u64;

    for raw in paths {
        match expand_and_resolve(raw) {
            Ok(p) => {
                estimated_freed = estimated_freed.saturating_add(quick_path_bytes(&p));
                resolved.push(p);
            }
            Err(e) => failed.push(format!("{raw}: {e}")),
        }
    }

    if resolved.is_empty() {
        return Ok(BatchOpResult {
            affected_count: 0,
            freed_bytes: 0,
            failed,
        });
    }

    match trash::delete_all(&resolved) {
        Ok(()) => Ok(BatchOpResult {
            affected_count: resolved.len(),
            freed_bytes: estimated_freed,
            failed,
        }),
        Err(err) => Err(FerrumError::Trash(err.to_string())),
    }
}

pub fn delete_items_permanently(paths: &[String]) -> FerrumResult<BatchOpResult> {
    let mut affected = 0usize;
    let mut freed = 0u64;
    let mut failed = Vec::new();

    for raw in paths {
        let path = match expand_and_resolve(raw) {
            Ok(p) => p,
            Err(e) => {
                failed.push(format!("{raw}: {e}"));
                continue;
            }
        };

        if path == Path::new("/") {
            failed.push("No se permite eliminar el directorio raíz '/'".to_string());
            continue;
        }

        let size = quick_path_bytes(&path);
        let res = if path.is_dir() {
            fs::remove_dir_all(&path)
        } else {
            fs::remove_file(&path)
        };

        match res {
            Ok(()) => {
                affected += 1;
                freed = freed.saturating_add(size);
            }
            Err(e) => failed.push(format!("{}: {e}", path.display())),
        }
    }

    Ok(BatchOpResult {
        affected_count: affected,
        freed_bytes: freed,
        failed,
    })
}

pub fn undo_last_action(state: &AppState) -> FerrumResult<UndoResult> {
    let Some(action) = state.pop_undo() else {
        return Ok(UndoResult {
            undone: false,
            message: "No hay acciones recientes para deshacer".to_string(),
            remaining_count: 0,
        });
    };

    match action {
        UndoAction::Rename { from, to } => {
            if !to.exists() {
                return Err(FerrumError::NotFound(to.display().to_string()));
            }
            fs::rename(&to, &from)?;
            Ok(UndoResult {
                undone: true,
                message: format!(
                    "Se restauró el nombre '{}'",
                    from.file_name()
                        .map(|n| n.to_string_lossy().to_string())
                        .unwrap_or_default()
                ),
                remaining_count: state.undo_count(),
            })
        }
        UndoAction::Move { moves } => {
            let mut restored = 0usize;
            for (orig, current) in moves.into_iter().rev() {
                if current.exists() && !orig.exists() && fs::rename(&current, &orig).is_ok() {
                    restored += 1;
                }
            }
            Ok(UndoResult {
                undone: restored > 0,
                message: format!("Se devolvieron {restored} elemento(s) a su carpeta anterior"),
                remaining_count: state.undo_count(),
            })
        }
    }
}

pub fn open_item(path: &str) -> FerrumResult<()> {
    let resolved = expand_and_resolve(path)?;
    open::that_detached(&resolved).map_err(|e| FerrumError::ExternalLaunch(e.to_string()))
}

pub fn open_in_terminal(path: &str) -> FerrumResult<()> {
    let resolved = expand_and_resolve(path)?;
    let workdir = if resolved.is_dir() {
        resolved
    } else {
        resolved.parent().map(Path::to_path_buf).unwrap_or(resolved)
    };

    let candidates: &[(&str, &[&str])] = &[
        ("konsole", &["--workdir"]),
        ("kitty", &["--directory"]),
        ("alacritty", &["--working-directory"]),
        ("wezterm", &["start", "--cwd"]),
        ("gnome-terminal", &["--working-directory"]),
        ("xfce4-terminal", &["--working-directory"]),
    ];

    for (bin, args) in candidates {
        let mut cmd = Command::new(bin);
        for arg in *args {
            cmd.arg(arg);
        }
        cmd.arg(&workdir);
        if cmd.spawn().is_ok() {
            return Ok(());
        }
    }

    if Command::new("x-terminal-emulator")
        .current_dir(&workdir)
        .spawn()
        .is_ok()
    {
        return Ok(());
    }

    Err(FerrumError::ExternalLaunch(
        "No se encontró un emulador de terminal instalado (konsole, kitty, alacritty, etc.)"
            .to_string(),
    ))
}

pub fn search_directory(
    root: &str,
    query: &str,
    show_hidden: bool,
    max_results: usize,
) -> FerrumResult<Vec<FileEntry>> {
    let root_path = expand_and_resolve(root)?;
    let needle = query.trim().to_lowercase();
    if needle.is_empty() {
        return Ok(Vec::new());
    }

    let limit = max_results.clamp(1, 500);
    let mut results = Vec::new();

    for entry in WalkDir::new(&root_path)
        .skip_hidden(!show_hidden)
        .follow_links(false)
        .process_read_dir(|_depth, _path, _state, children| {
            children.retain(|child_res| {
                child_res
                    .as_ref()
                    .map(|child| !is_virtual_linux_mount(&child.path()))
                    .unwrap_or(false)
            });
        })
    {
        let Ok(entry) = entry else {
            continue;
        };
        if entry.depth == 0 {
            continue;
        }
        let name = entry.file_name().to_string_lossy();
        if name.to_lowercase().contains(&needle) {
            if let Ok(file_entry) = entry_from_path(&entry.path()) {
                results.push(file_entry);
                if results.len() >= limit {
                    break;
                }
            }
        }
    }

    Ok(results)
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn list_create_rename_move_and_undo_work_correctly() {
        let dir = tempdir().expect("create tempdir");
        let root = dir.path();
        let state = AppState::default();

        let folder = create_folder(&root.display().to_string(), "docs").expect("create folder");
        assert!(folder.is_dir);

        let file = create_file(&root.display().to_string(), "notes.md").expect("create file");
        assert_eq!(file.category, FileCategory::Document);

        let renamed = rename_item(&file.path, "readme.md", &state).expect("rename file");
        assert_eq!(renamed.name, "readme.md");

        let moved = move_items(std::slice::from_ref(&renamed.path), &folder.path, &state)
            .expect("move item");
        assert_eq!(moved.affected_count, 1);

        let listing_docs = list_directory(&folder.path, false).expect("list docs");
        assert_eq!(listing_docs.total_files, 1);
        assert_eq!(listing_docs.entries[0].name, "readme.md");

        // Undo move
        let undo_move = undo_last_action(&state).expect("undo move");
        assert!(undo_move.undone);
        assert!(root.join("readme.md").exists());

        // Undo rename
        let undo_rename = undo_last_action(&state).expect("undo rename");
        assert!(undo_rename.undone);
        assert!(root.join("notes.md").exists());
    }

    #[test]
    fn search_finds_nested_files() {
        let dir = tempdir().expect("create tempdir");
        let sub = dir.path().join("alpha/beta");
        fs::create_dir_all(&sub).expect("mkdirs");
        fs::write(sub.join("invoice_2026.pdf"), b"pdf").expect("write");

        let found = search_directory(&dir.path().display().to_string(), "invoice", false, 50)
            .expect("search");
        assert_eq!(found.len(), 1);
        assert_eq!(found[0].name, "invoice_2026.pdf");
    }

    #[test]
    fn resolves_startup_path_from_cli_and_file_uri() {
        let dir = tempdir().expect("create tempdir");
        let spaced = dir.path().join("my projects");
        fs::create_dir_all(&spaced).expect("mkdir");
        let sample_file = spaced.join("demo.txt");
        fs::write(&sample_file, b"ok").expect("write");

        let uri = format!(
            "file://{}",
            spaced.display().to_string().replace(' ', "%20")
        );
        let canonical = fs::canonicalize(&spaced).expect("canonical");
        assert_eq!(
            resolve_startup_path_arg(&uri),
            Some(canonical.display().to_string())
        );
        assert_eq!(
            resolve_startup_path_arg(&sample_file.display().to_string()),
            Some(canonical.display().to_string())
        );
        assert_eq!(resolve_startup_path_arg("--help"), None);
    }

    #[test]
    fn resolves_directory_file_relative_and_missing_targets() {
        let dir = tempdir().expect("create tempdir");
        let root = fs::canonicalize(dir.path()).expect("canonical root");
        let sub = root.join("projects");
        fs::create_dir_all(&sub).expect("mkdir sub");
        let file = sub.join("report.pdf");
        fs::write(&file, b"data").expect("write file");

        // Existing directory
        let dir_target = resolve_path_target(&sub.display().to_string(), None);
        assert!(dir_target.exists);
        assert!(dir_target.is_dir);
        assert_eq!(dir_target.path, sub.display().to_string());

        // Existing file
        let file_target = resolve_path_target(&file.display().to_string(), None);
        assert!(file_target.exists);
        assert!(!file_target.is_dir);
        assert_eq!(file_target.parent_path, Some(sub.display().to_string()));
        assert_eq!(file_target.file_name, Some("report.pdf".to_string()));
        assert!(file_target.parent_exists);

        // Relative path against base_dir
        let rel_target =
            resolve_path_target("projects/report.pdf", Some(&root.display().to_string()));
        assert!(rel_target.exists);
        assert!(!rel_target.is_dir);
        assert_eq!(rel_target.path, file.display().to_string());

        // Missing file inside existing parent
        let missing_in_parent =
            resolve_path_target(&sub.join("partial").display().to_string(), None);
        assert!(!missing_in_parent.exists);
        assert!(!missing_in_parent.is_dir);
        assert!(missing_in_parent.parent_exists);
        assert_eq!(
            missing_in_parent.parent_path,
            Some(sub.display().to_string())
        );
        assert_eq!(missing_in_parent.file_name, Some("partial".to_string()));

        // Missing nested path
        let missing_nested = resolve_path_target(
            &root
                .join("no_such_dir/no_such_file.txt")
                .display()
                .to_string(),
            None,
        );
        assert!(!missing_nested.exists);
        assert!(!missing_nested.parent_exists);
    }
}
