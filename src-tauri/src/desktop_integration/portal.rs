use crate::desktop_integration::domain::{
    PickerFilter, PickerFilterRule, PickerRequest, PickerResult,
};
use crate::desktop_integration::uri::path_to_file_uri;
use dbus::arg::{PropMap, RefArg, Variant};
use dbus::blocking::Connection;
use dbus::channel::{MatchingReceiver, Sender};
use dbus::message::{MatchRule, Message};
use dbus::strings::Path as DBusPath;
use std::collections::HashMap;
use std::ffi::CString;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{mpsc, Arc, Mutex};
use std::time::Duration;

pub const PORTAL_BUS_NAME: &str = "org.freedesktop.impl.portal.desktop.ferrum";
pub const PORTAL_OBJECT_PATH: &str = "/org/freedesktop/portal/desktop";
pub const FILE_CHOOSER_IFACE: &str = "org.freedesktop.impl.portal.FileChooser";
pub const REQUEST_IFACE: &str = "org.freedesktop.impl.portal.Request";

const PORTAL_VERSION: u32 = 3;

const INTROSPECT_XML: &str = r#"<!DOCTYPE node PUBLIC "-//freedesktop//DTD D-BUS Object Introspection 1.0//EN"
"http://www.freedesktop.org/standards/dbus/1.0/introspect.dtd">
<node>
  <interface name="org.freedesktop.impl.portal.FileChooser">
    <method name="OpenFile">
      <arg name="handle" type="o" direction="in"/>
      <arg name="app_id" type="s" direction="in"/>
      <arg name="parent_window" type="s" direction="in"/>
      <arg name="title" type="s" direction="in"/>
      <arg name="options" type="a{sv}" direction="in"/>
      <arg name="response" type="u" direction="out"/>
      <arg name="results" type="a{sv}" direction="out"/>
    </method>
    <method name="SaveFile">
      <arg name="handle" type="o" direction="in"/>
      <arg name="app_id" type="s" direction="in"/>
      <arg name="parent_window" type="s" direction="in"/>
      <arg name="title" type="s" direction="in"/>
      <arg name="options" type="a{sv}" direction="in"/>
      <arg name="response" type="u" direction="out"/>
      <arg name="results" type="a{sv}" direction="out"/>
    </method>
    <method name="SaveFiles">
      <arg name="handle" type="o" direction="in"/>
      <arg name="app_id" type="s" direction="in"/>
      <arg name="parent_window" type="s" direction="in"/>
      <arg name="title" type="s" direction="in"/>
      <arg name="options" type="a{sv}" direction="in"/>
      <arg name="response" type="u" direction="out"/>
      <arg name="results" type="a{sv}" direction="out"/>
    </method>
    <property name="version" type="u" access="read"/>
  </interface>
  <interface name="org.freedesktop.DBus.Properties">
    <method name="Get">
      <arg name="interface_name" type="s" direction="in"/>
      <arg name="property_name" type="s" direction="in"/>
      <arg name="value" type="v" direction="out"/>
    </method>
    <method name="GetAll">
      <arg name="interface_name" type="s" direction="in"/>
      <arg name="properties" type="a{sv}" direction="out"/>
    </method>
  </interface>
  <interface name="org.freedesktop.DBus.Introspectable">
    <method name="Introspect">
      <arg name="xml_data" type="s" direction="out"/>
    </method>
  </interface>
</node>"#;

static PICKER_SEQ: AtomicU64 = AtomicU64::new(1);

/// Runs the headless XDG Desktop Portal `FileChooser` backend (`ferrum --portal`).
pub fn run_portal_daemon() {
    let Ok(conn) = Connection::new_session() else {
        eprintln!("ferrum --portal: no se pudo conectar a D-Bus de sesión");
        std::process::exit(1);
    };

    if let Err(err) = conn.request_name(PORTAL_BUS_NAME, true, true, false) {
        eprintln!("ferrum --portal: no se pudo registrar {PORTAL_BUS_NAME}: {err}");
        std::process::exit(1);
    }

    let (reply_tx, reply_rx) = mpsc::channel::<Message>();
    let active_children: Arc<Mutex<HashMap<String, u32>>> = Arc::new(Mutex::new(HashMap::new()));

    let rule = MatchRule::new_method_call();
    conn.start_receive(
        rule,
        Box::new(move |msg, _conn| {
            let path = msg.path().map(|p| p.to_string()).unwrap_or_default();
            let iface = msg.interface().map(|i| i.to_string()).unwrap_or_default();
            let member = msg.member().map(|m| m.to_string()).unwrap_or_default();

            // Cancellation request from xdg-desktop-portal
            if iface == REQUEST_IFACE && member == "Close" {
                if let Ok(mut map) = active_children.lock() {
                    if let Some(pid) = map.remove(&path) {
                        let _ = Command::new("kill")
                            .args(["-TERM", &pid.to_string()])
                            .status();
                    }
                }
                let _ = reply_tx.send(msg.method_return());
                return true;
            }

            if path != PORTAL_OBJECT_PATH {
                return true;
            }

            if iface == "org.freedesktop.DBus.Introspectable" && member == "Introspect" {
                let _ = reply_tx.send(msg.method_return().append1(INTROSPECT_XML));
                return true;
            }

            if iface == "org.freedesktop.DBus.Properties" {
                match member.as_str() {
                    "Get" => {
                        let (req_iface, prop): (String, String) = msg.read2().unwrap_or_default();
                        if req_iface == FILE_CHOOSER_IFACE && prop == "version" {
                            let val: Variant<u32> = Variant(PORTAL_VERSION);
                            let _ = reply_tx.send(msg.method_return().append1(val));
                        } else {
                            let err_msg =
                                CString::new(format!("Unknown property {req_iface}.{prop}"))
                                    .unwrap_or_else(|_| {
                                        CString::new("Unknown property").expect("valid")
                                    });
                            let _ =
                                reply_tx.send(msg.error(
                                    &"org.freedesktop.DBus.Error.InvalidArgs".into(),
                                    &err_msg,
                                ));
                        }
                    }
                    "GetAll" => {
                        let mut props: PropMap = HashMap::new();
                        props.insert("version".to_string(), Variant(Box::new(PORTAL_VERSION)));
                        let _ = reply_tx.send(msg.method_return().append1(props));
                    }
                    _ => {}
                }
                return true;
            }

            if iface == FILE_CHOOSER_IFACE {
                let mode = match member.as_str() {
                    "OpenFile" => "open",
                    "SaveFile" => "save",
                    "SaveFiles" => "saveFiles",
                    _ => return true,
                };

                let Some((handle, _app_id, _parent, title, options)) = msg
                    .read5::<DBusPath<'_>, String, String, String, PropMap>()
                    .ok()
                else {
                    let err_msg =
                        CString::new("Invalid FileChooser arguments").expect("valid CString");
                    let _ = reply_tx.send(
                        msg.error(&"org.freedesktop.DBus.Error.InvalidArgs".into(), &err_msg),
                    );
                    return true;
                };

                let request = parse_picker_request(mode, &title, &options);
                let handle_str = handle.to_string();
                let reply_template = msg.method_return();
                let tx = reply_tx.clone();
                let children = Arc::clone(&active_children);

                std::thread::spawn(move || {
                    let (code, uris) = run_picker_subprocess(&handle_str, &request, &children);
                    let mut results: PropMap = HashMap::new();
                    if code == 0 {
                        results.insert("uris".to_string(), Variant(Box::new(uris)));
                    }
                    let _ = tx.send(reply_template.append2(code, results));
                });
                return true;
            }

            true
        }),
    );

    loop {
        if conn.process(Duration::from_millis(50)).is_err() {
            break;
        }
        while let Ok(reply) = reply_rx.try_recv() {
            let _ = conn.send(reply);
        }
    }
}

fn run_picker_subprocess(
    handle_path: &str,
    request: &PickerRequest,
    active_children: &Arc<Mutex<HashMap<String, u32>>>,
) -> (u32, Vec<String>) {
    let seq = PICKER_SEQ.fetch_add(1, Ordering::Relaxed);
    let pid = std::process::id();
    let req_file = PathBuf::from(format!("/tmp/ferrum-picker-{pid}-{seq}.req.json"));
    let res_file = PathBuf::from(format!("/tmp/ferrum-picker-{pid}-{seq}.res.json"));

    let Ok(serialized) = serde_json::to_string(request) else {
        return (2, Vec::new());
    };
    if fs::write(&req_file, serialized).is_err() {
        return (2, Vec::new());
    }

    let Ok(exe) = std::env::current_exe() else {
        let _ = fs::remove_file(&req_file);
        return (2, Vec::new());
    };

    let Ok(mut child) = Command::new(exe)
        .args([
            "--pick",
            &req_file.display().to_string(),
            &res_file.display().to_string(),
        ])
        .spawn()
    else {
        let _ = fs::remove_file(&req_file);
        return (2, Vec::new());
    };

    let child_pid = child.id();
    if let Ok(mut map) = active_children.lock() {
        map.insert(handle_path.to_string(), child_pid);
    }

    let wait_res = child.wait();
    if let Ok(mut map) = active_children.lock() {
        map.remove(handle_path);
    }

    let outcome = match (wait_res, fs::read_to_string(&res_file)) {
        (Ok(_), Ok(json)) => match serde_json::from_str::<PickerResult>(&json) {
            Ok(res) if !res.cancelled && !res.paths.is_empty() => {
                let uris = res
                    .paths
                    .iter()
                    .map(|p| path_to_file_uri(Path::new(p)))
                    .collect();
                (0u32, uris)
            }
            Ok(_) => (1u32, Vec::new()),
            Err(_) => (2u32, Vec::new()),
        },
        _ => (1u32, Vec::new()),
    };

    let _ = fs::remove_file(&req_file);
    let _ = fs::remove_file(&res_file);
    outcome
}

fn parse_picker_request(mode: &str, title: &str, options: &PropMap) -> PickerRequest {
    let accept_label = get_string_opt(options, "accept_label");
    let multiple = get_bool_opt(options, "multiple").unwrap_or(false);
    let directory = get_bool_opt(options, "directory").unwrap_or(false);
    let mut current_name = get_string_opt(options, "current_name");
    let mut current_folder = get_cstr_bytes_opt(options, "current_folder");

    if current_folder.is_none() {
        if let Some(current_file) = get_cstr_bytes_opt(options, "current_file") {
            let p = Path::new(&current_file);
            if current_name.is_none() {
                current_name = p.file_name().map(|n| n.to_string_lossy().to_string());
            }
            current_folder = p.parent().map(|parent| parent.display().to_string());
        }
    }

    let filters = parse_filters(options);

    let fallback_title = match mode {
        "save" => "Guardar archivo",
        "saveFiles" => "Guardar archivos",
        _ if directory => "Seleccionar carpeta",
        _ if multiple => "Seleccionar archivos",
        _ => "Abrir archivo",
    };

    PickerRequest {
        mode: mode.to_string(),
        title: if title.trim().is_empty() {
            fallback_title.to_string()
        } else {
            title.trim().to_string()
        },
        accept_label,
        multiple,
        directory,
        current_folder,
        current_name,
        filters,
    }
}

fn get_string_opt(options: &PropMap, key: &str) -> Option<String> {
    options
        .get(key)
        .and_then(|v| v.0.as_str())
        .map(str::to_string)
        .filter(|s| !s.is_empty())
}

fn get_bool_opt(options: &PropMap, key: &str) -> Option<bool> {
    options.get(key).and_then(|v| v.0.as_u64()).map(|n| n != 0)
}

fn get_cstr_bytes_opt(options: &PropMap, key: &str) -> Option<String> {
    let val = options.get(key)?;
    let mut bytes = Vec::new();
    for item in val.0.as_iter()? {
        if let Some(b) = item.as_u64() {
            if b == 0 {
                break;
            }
            bytes.push(b as u8);
        }
    }
    if bytes.is_empty() {
        return None;
    }
    String::from_utf8(bytes).ok()
}

fn parse_filters(options: &PropMap) -> Vec<PickerFilter> {
    let Some(val) = options.get("filters") else {
        return Vec::new();
    };
    let Some(filters_iter) = val.0.as_iter() else {
        return Vec::new();
    };

    let mut out = Vec::new();
    for filter_item in filters_iter {
        let Some(mut fields) = filter_item.as_iter() else {
            continue;
        };
        let Some(name_arg) = fields.next() else {
            continue;
        };
        let Some(rules_arg) = fields.next() else {
            continue;
        };
        let name = name_arg.as_str().unwrap_or("Archivos").to_string();
        let mut rules = Vec::new();
        if let Some(rules_iter) = rules_arg.as_iter() {
            for rule_item in rules_iter {
                let Some(mut pair) = rule_item.as_iter() else {
                    continue;
                };
                let kind_num = pair.next().and_then(|a| a.as_u64()).unwrap_or(0);
                let Some(pattern) = pair.next().and_then(|a| a.as_str()) else {
                    continue;
                };
                rules.push(PickerFilterRule {
                    kind: if kind_num == 1 {
                        "mime".to_string()
                    } else {
                        "glob".to_string()
                    },
                    pattern: pattern.to_string(),
                });
            }
        }
        if !rules.is_empty() {
            out.push(PickerFilter { name, rules });
        }
    }
    out
}
