#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use ferrum_files_lib::desktop_integration::cli::{parse_cli, CliMode};
use ferrum_files_lib::desktop_integration::{dbus_filemanager, portal};

fn main() {
    let mode = parse_cli();

    if matches!(mode, CliMode::PortalDaemon) {
        portal::run_portal_daemon();
        return;
    }

    if let CliMode::Explorer {
        ref startup_path,
        ref select_path,
        open_properties,
        daemon: false,
    } = mode
    {
        if (startup_path.is_some() || select_path.is_some())
            && dbus_filemanager::try_forward_to_running_instance(
                startup_path.as_deref(),
                select_path.as_deref(),
                open_properties,
            )
        {
            return;
        }
    }

    ferrum_files_lib::run_with_cli(mode);
}
