use crate::core::error::{FerrumError, FerrumResult};
use crate::desktop_integration::domain::SystemClipboardFiles;
use crate::desktop_integration::uri::{file_uri_to_path, path_to_file_uri};
use std::io::Write;
use std::path::Path;
use std::process::{Command, Stdio};

/// Publishes local file paths to the Linux desktop clipboard as `text/uri-list`
/// so browsers (WhatsApp Web, Discord, GitHub, Gmail, etc.) and other apps can paste them directly.
pub fn sync_system_clipboard(paths: &[String], operation: &str) -> FerrumResult<()> {
    if paths.is_empty() {
        return Ok(());
    }

    let op = if operation == "cut" { "cut" } else { "copy" };
    let uri_list = build_uri_list(paths);
    let gnome_payload = build_gnome_copied_files(paths, op);

    if is_wayland() && command_exists("wl-copy") {
        // Prefer x-special/gnome-copied-files if only one format can be held;
        // text/uri-list is universally understood by browsers and Electron apps.
        let _ = spawn_piped("wl-copy", &["--type", "text/uri-list"], &uri_list);
        return Ok(());
    }

    if command_exists("xclip") {
        // Spawn detached: xclip keeps running in the background to serve X11 selection requests.
        spawn_piped(
            "xclip",
            &["-selection", "clipboard", "-t", "text/uri-list", "-i"],
            &uri_list,
        )?;
        let _ = gnome_payload; // kept helper tested for future multi-target clipboard daemon
        return Ok(());
    }

    if command_exists("xsel") {
        spawn_piped("xsel", &["--clipboard", "--input"], &uri_list)?;
    }

    Ok(())
}

/// Reads file URIs currently stored in the OS clipboard (e.g. copied from Dolphin or a browser).
pub fn read_system_clipboard_files() -> FerrumResult<Option<SystemClipboardFiles>> {
    if is_wayland() && command_exists("wl-paste") {
        if let Some(raw) = run_stdout("wl-paste", &["--type", "x-special/gnome-copied-files"]) {
            if let Some(parsed) = parse_gnome_copied_files(&raw) {
                return Ok(Some(parsed));
            }
        }
        if let Some(raw) = run_stdout("wl-paste", &["--type", "text/uri-list"]) {
            if let Some(parsed) = parse_uri_list(&raw) {
                return Ok(Some(parsed));
            }
        }
        return Ok(None);
    }

    if command_exists("xclip") {
        if let Some(raw) = run_stdout(
            "xclip",
            &[
                "-selection",
                "clipboard",
                "-o",
                "-t",
                "x-special/gnome-copied-files",
            ],
        ) {
            if let Some(parsed) = parse_gnome_copied_files(&raw) {
                return Ok(Some(parsed));
            }
        }
        if let Some(raw) = run_stdout(
            "xclip",
            &["-selection", "clipboard", "-o", "-t", "text/uri-list"],
        ) {
            if let Some(parsed) = parse_uri_list(&raw) {
                return Ok(Some(parsed));
            }
        }
    }

    Ok(None)
}

pub fn build_uri_list(paths: &[String]) -> String {
    let mut out = String::new();
    for p in paths {
        out.push_str(&path_to_file_uri(Path::new(p)));
        out.push_str("\r\n");
    }
    out
}

pub fn build_gnome_copied_files(paths: &[String], operation: &str) -> String {
    let op = if operation == "cut" { "cut" } else { "copy" };
    let mut out = String::from(op);
    for p in paths {
        out.push('\n');
        out.push_str(&path_to_file_uri(Path::new(p)));
    }
    out
}

pub fn parse_gnome_copied_files(raw: &str) -> Option<SystemClipboardFiles> {
    let mut lines = raw.lines().map(str::trim).filter(|l| !l.is_empty());
    let first = lines.next()?;
    let operation = match first {
        "copy" => "copy",
        "cut" => "cut",
        _ => return None,
    };

    let paths: Vec<String> = lines
        .filter_map(file_uri_to_path)
        .filter(|p| p.exists())
        .map(|p| p.display().to_string())
        .collect();

    if paths.is_empty() {
        return None;
    }
    Some(SystemClipboardFiles {
        operation: operation.to_string(),
        paths,
    })
}

pub fn parse_uri_list(raw: &str) -> Option<SystemClipboardFiles> {
    let paths: Vec<String> = raw
        .lines()
        .filter_map(file_uri_to_path)
        .filter(|p| p.exists())
        .map(|p| p.display().to_string())
        .collect();

    if paths.is_empty() {
        return None;
    }
    Some(SystemClipboardFiles {
        operation: "copy".to_string(),
        paths,
    })
}

fn spawn_piped(program: &str, args: &[&str], payload: &str) -> FerrumResult<()> {
    let mut child = Command::new(program)
        .args(args)
        .stdin(Stdio::piped())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|e| FerrumError::InvalidOperation(format!("Error al ejecutar {program}: {e}")))?;

    if let Some(mut stdin) = child.stdin.take() {
        stdin.write_all(payload.as_bytes()).map_err(|e| {
            FerrumError::InvalidOperation(format!("Error escribiendo portapapeles: {e}"))
        })?;
        drop(stdin);
    }

    Ok(())
}

fn run_stdout(program: &str, args: &[&str]) -> Option<String> {
    let output = Command::new(program)
        .args(args)
        .stdin(Stdio::null())
        .stderr(Stdio::null())
        .output()
        .ok()?;
    if !output.status.success() {
        return None;
    }
    let text = String::from_utf8(output.stdout).ok()?;
    if text.trim().is_empty() {
        None
    } else {
        Some(text)
    }
}

fn is_wayland() -> bool {
    std::env::var_os("WAYLAND_DISPLAY").is_some()
}

fn command_exists(name: &str) -> bool {
    Command::new("which")
        .arg(name)
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .map(|s| s.success())
        .unwrap_or(false)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use tempfile::tempdir;

    #[test]
    fn builds_and_parses_clipboard_payloads() {
        let dir = tempdir().expect("tempdir");
        let file = dir.path().join("foto prueba.png");
        fs::write(&file, b"png").expect("write");

        let paths = vec![file.display().to_string()];
        let uri_list = build_uri_list(&paths);
        assert!(uri_list.ends_with("\r\n"));
        let parsed_uri = parse_uri_list(&uri_list).expect("parse uri list");
        assert_eq!(parsed_uri.operation, "copy");
        assert_eq!(parsed_uri.paths, paths);

        let gnome = build_gnome_copied_files(&paths, "cut");
        let parsed_gnome = parse_gnome_copied_files(&gnome).expect("parse gnome");
        assert_eq!(parsed_gnome.operation, "cut");
        assert_eq!(parsed_gnome.paths, paths);
    }
}
