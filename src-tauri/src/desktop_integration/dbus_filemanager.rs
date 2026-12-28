use crate::desktop_integration::domain::NavigateEvent;
use crate::desktop_integration::uri::{file_uri_to_path, path_to_file_uri};
use dbus::blocking::{BlockingSender, Connection};
use dbus::channel::{MatchingReceiver, Sender};
use dbus::message::{MatchRule, Message};
use std::path::Path;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager};

pub const FERRUM_BUS_NAME: &str = "dev.victoraranguren.FerrumFiles";
pub const FILE_MANAGER_BUS_NAME: &str = "org.freedesktop.FileManager1";
pub const FILE_MANAGER_OBJECT_PATH: &str = "/org/freedesktop/FileManager1";

const INTROSPECT_XML: &str = r#"<!DOCTYPE node PUBLIC "-//freedesktop//DTD D-BUS Object Introspection 1.0//EN"
"http://www.freedesktop.org/standards/dbus/1.0/introspect.dtd">
<node>
  <interface name="org.freedesktop.FileManager1">
    <method name="ShowFolders">
      <arg name="URIs" type="as" direction="in"/>
      <arg name="StartupId" type="s" direction="in"/>
    </method>
    <method name="ShowItems">
      <arg name="URIs" type="as" direction="in"/>
      <arg name="StartupId" type="s" direction="in"/>
    </method>
    <method name="ShowItemProperties">
      <arg name="URIs" type="as" direction="in"/>
      <arg name="StartupId" type="s" direction="in"/>
    </method>
  </interface>
  <interface name="org.freedesktop.DBus.Introspectable">
    <method name="Introspect">
      <arg name="xml_data" type="s" direction="out"/>
    </method>
  </interface>
</node>"#;

/// Forwards CLI navigation requests strictly to an already-running Ferrum instance
/// (uses our dedicated bus name so we never accidentally forward to Dolphin).
pub fn try_forward_to_running_instance(
    startup_path: Option<&str>,
    select_path: Option<&str>,
    open_properties: bool,
) -> bool {
    let target = select_path.or(startup_path);
    let Some(target_path) = target else {
        return false;
    };

    let Ok(conn) = Connection::new_session() else {
        return false;
    };

    let method = if open_properties {
        "ShowItemProperties"
    } else if select_path.is_some() {
        "ShowItems"
    } else {
        "ShowFolders"
    };

    let uri = path_to_file_uri(Path::new(target_path));
    let Ok(msg) = Message::new_method_call(
        FERRUM_BUS_NAME,
        FILE_MANAGER_OBJECT_PATH,
        FILE_MANAGER_BUS_NAME,
        method,
    ) else {
        return false;
    };

    let call = msg.append2(vec![uri], String::new());
    conn.send_with_reply_and_block(call, Duration::from_millis(800))
        .is_ok()
}

/// Starts a background D-Bus listener implementing `org.freedesktop.FileManager1`
/// so browser "Show in folder" actions focus Ferrum and highlight the target file.
pub fn spawn_filemanager_dbus_service(app_handle: AppHandle) {
    std::thread::Builder::new()
        .name("ferrum-filemanager-dbus".to_string())
        .spawn(move || {
            let Ok(conn) = Connection::new_session() else {
                return;
            };

            // Claim our dedicated single-instance name first (do not steal from another Ferrum window).
            let _ = conn.request_name(FERRUM_BUS_NAME, false, false, true);
            // Claim org.freedesktop.FileManager1 while active so browsers route "Show in folder" here.
            let _ = conn.request_name(FILE_MANAGER_BUS_NAME, true, true, false);

            let app_for_handler = app_handle.clone();
            let (reply_tx, reply_rx) = std::sync::mpsc::channel::<Message>();

            let rule = MatchRule::new_method_call();
            conn.start_receive(
                rule,
                Box::new(move |msg, _conn| {
                    let Some(path) = msg.path() else {
                        return true;
                    };
                    if &*path != FILE_MANAGER_OBJECT_PATH {
                        return true;
                    }

                    let iface = msg.interface().map(|s| s.to_string()).unwrap_or_default();
                    let member = msg.member().map(|s| s.to_string()).unwrap_or_default();

                    if iface == "org.freedesktop.DBus.Introspectable" && member == "Introspect" {
                        let reply = msg.method_return().append1(INTROSPECT_XML);
                        let _ = reply_tx.send(reply);
                        return true;
                    }

                    if iface == FILE_MANAGER_BUS_NAME {
                        let (uris, _startup_id): (Vec<String>, String) =
                            msg.read2().unwrap_or_default();
                        let first_path = uris.iter().find_map(|u| file_uri_to_path(u));

                        if let Some(target) = first_path {
                            let nav = match member.as_str() {
                                "ShowFolders" => {
                                    let dir = if target.is_dir() {
                                        target
                                    } else {
                                        target.parent().map(Path::to_path_buf).unwrap_or(target)
                                    };
                                    Some(NavigateEvent {
                                        path: dir.display().to_string(),
                                        select_path: None,
                                        open_properties: false,
                                    })
                                }
                                "ShowItems" => {
                                    let dir = target
                                        .parent()
                                        .map(Path::to_path_buf)
                                        .unwrap_or_else(|| target.clone());
                                    Some(NavigateEvent {
                                        path: dir.display().to_string(),
                                        select_path: Some(target.display().to_string()),
                                        open_properties: false,
                                    })
                                }
                                "ShowItemProperties" => {
                                    let dir = if target.is_dir() {
                                        target.clone()
                                    } else {
                                        target
                                            .parent()
                                            .map(Path::to_path_buf)
                                            .unwrap_or_else(|| target.clone())
                                    };
                                    Some(NavigateEvent {
                                        path: dir.display().to_string(),
                                        select_path: Some(target.display().to_string()),
                                        open_properties: true,
                                    })
                                }
                                _ => None,
                            };

                            if let Some(event) = nav {
                                let _ = app_for_handler.emit("ferrum://navigate", event);
                                focus_main_window(&app_for_handler);
                            }
                        }

                        let _ = reply_tx.send(msg.method_return());
                        return true;
                    }

                    true
                }),
            );

            loop {
                if conn.process(Duration::from_millis(80)).is_err() {
                    break;
                }
                while let Ok(reply) = reply_rx.try_recv() {
                    let _ = conn.send(reply);
                }
            }
        })
        .ok();
}

fn focus_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}
