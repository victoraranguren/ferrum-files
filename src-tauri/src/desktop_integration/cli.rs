use crate::desktop_integration::uri::file_uri_to_path;
use crate::shared::path_utils::expand_and_resolve;
use std::path::PathBuf;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum CliMode {
    PortalDaemon,
    Picker {
        request_file: PathBuf,
        response_file: PathBuf,
    },
    Explorer {
        startup_path: Option<String>,
        select_path: Option<String>,
        open_properties: bool,
        daemon: bool,
    },
}

pub fn parse_cli() -> CliMode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    parse_cli_args(&args)
}

pub fn parse_cli_args(args: &[String]) -> CliMode {
    if args.iter().any(|a| a == "--portal") {
        return CliMode::PortalDaemon;
    }

    if let Some(pos) = args.iter().position(|a| a == "--pick") {
        if let (Some(req), Some(res)) = (args.get(pos + 1), args.get(pos + 2)) {
            return CliMode::Picker {
                request_file: PathBuf::from(req),
                response_file: PathBuf::from(res),
            };
        }
    }

    let mut startup_path: Option<String> = None;
    let mut select_path: Option<String> = None;
    let mut open_properties = false;
    let mut daemon = false;

    let mut i = 0;
    while i < args.len() {
        let arg = args[i].trim();
        match arg {
            "--daemon" => {
                daemon = true;
                i += 1;
            }
            "--select" => {
                if let Some(raw_target) = args.get(i + 1) {
                    apply_target(raw_target, true, &mut startup_path, &mut select_path);
                    i += 2;
                } else {
                    i += 1;
                }
            }
            "--properties" => {
                open_properties = true;
                if let Some(raw_target) = args.get(i + 1) {
                    apply_target(raw_target, false, &mut startup_path, &mut select_path);
                    i += 2;
                } else {
                    i += 1;
                }
            }
            "" => {
                i += 1;
            }
            other if other.starts_with('-') => {
                i += 1;
            }
            positional => {
                apply_target(positional, false, &mut startup_path, &mut select_path);
                i += 1;
            }
        }
    }

    CliMode::Explorer {
        startup_path,
        select_path,
        open_properties,
        daemon,
    }
}

fn apply_target(
    raw: &str,
    force_select: bool,
    startup_path: &mut Option<String>,
    select_path: &mut Option<String>,
) {
    let Some(candidate) = resolve_path_or_uri(raw) else {
        return;
    };
    if candidate.is_dir() && !force_select {
        *startup_path = Some(candidate.display().to_string());
    } else if candidate.is_dir() && force_select {
        *select_path = Some(candidate.display().to_string());
        *startup_path = candidate
            .parent()
            .map(|p| p.display().to_string())
            .or_else(|| Some(candidate.display().to_string()));
    } else {
        *select_path = Some(candidate.display().to_string());
        *startup_path = candidate.parent().map(|p| p.display().to_string());
    }
}

fn resolve_path_or_uri(raw: &str) -> Option<PathBuf> {
    let path_str = if raw.starts_with("file://") {
        file_uri_to_path(raw)?.to_string_lossy().to_string()
    } else {
        raw.to_string()
    };
    expand_and_resolve(&path_str).ok()
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use tempfile::tempdir;

    #[test]
    fn parses_portal_and_picker_modes() {
        let portal = parse_cli_args(&["--portal".to_string()]);
        assert_eq!(portal, CliMode::PortalDaemon);

        let picker = parse_cli_args(&[
            "--pick".to_string(),
            "/tmp/req.json".to_string(),
            "/tmp/res.json".to_string(),
        ]);
        assert_eq!(
            picker,
            CliMode::Picker {
                request_file: PathBuf::from("/tmp/req.json"),
                response_file: PathBuf::from("/tmp/res.json"),
            }
        );
    }

    #[test]
    fn parses_select_properties_and_file_uri() {
        let dir = tempdir().expect("tempdir");
        let file = dir.path().join("report 2026.pdf");
        fs::write(&file, b"pdf").expect("write");

        let selected = parse_cli_args(&["--select".to_string(), file.display().to_string()]);
        match selected {
            CliMode::Explorer {
                startup_path,
                select_path,
                open_properties,
                daemon,
            } => {
                assert_eq!(startup_path, Some(dir.path().display().to_string()));
                assert_eq!(select_path, Some(file.display().to_string()));
                assert!(!open_properties);
                assert!(!daemon);
            }
            other => panic!("unexpected mode: {other:?}"),
        }

        let uri = crate::desktop_integration::uri::path_to_file_uri(&file);
        let props = parse_cli_args(&["--properties".to_string(), uri]);
        match props {
            CliMode::Explorer {
                startup_path,
                select_path,
                open_properties,
                ..
            } => {
                assert_eq!(startup_path, Some(dir.path().display().to_string()));
                assert_eq!(select_path, Some(file.display().to_string()));
                assert!(open_properties);
            }
            other => panic!("unexpected mode: {other:?}"),
        }
    }
}
