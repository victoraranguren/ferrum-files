use dbus::arg::{ArgType, IterAppend, PropMap, RefArg, Variant};
use dbus::blocking::{BlockingSender, Connection};
use dbus::channel::{MatchingReceiver, Sender};
use dbus::message::{MatchRule, Message};
use dbus::strings::{Path as DBusPath, Signature};
use raw_window_handle::{HasWindowHandle, RawWindowHandle};
use std::collections::HashMap;
use std::ffi::CString;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use std::time::Duration;
use tauri::{AppHandle, Emitter, WebviewWindow};

pub const REGISTRAR_BUS_NAME: &str = "com.canonical.AppMenu.Registrar";
pub const REGISTRAR_OBJECT_PATH: &str = "/com/canonical/AppMenu/Registrar";
pub const DBUSMENU_IFACE: &str = "com.canonical.dbusmenu";
pub const MENU_OBJECT_PATH: &str = "/com/canonical/menu";

const MENU_VERSION: u32 = 3;
const MENU_REVISION: u32 = 1;

const INTROSPECT_XML: &str = r#"<!DOCTYPE node PUBLIC "-//freedesktop//DTD D-BUS Object Introspection 1.0//EN"
"http://www.freedesktop.org/standards/dbus/1.0/introspect.dtd">
<node>
  <interface name="com.canonical.dbusmenu">
    <property name="Version" type="u" access="read"/>
    <property name="TextDirection" type="s" access="read"/>
    <property name="Status" type="s" access="read"/>
    <property name="IconThemePath" type="as" access="read"/>
    <method name="GetLayout">
      <arg name="parentId" type="i" direction="in"/>
      <arg name="recursionDepth" type="i" direction="in"/>
      <arg name="propertyNames" type="as" direction="in"/>
      <arg name="revision" type="u" direction="out"/>
      <arg name="layout" type="(ia{sv}av)" direction="out"/>
    </method>
    <method name="GetGroupProperties">
      <arg name="ids" type="ai" direction="in"/>
      <arg name="propertyNames" type="as" direction="in"/>
      <arg name="properties" type="a(ia{sv})" direction="out"/>
    </method>
    <method name="GetProperty">
      <arg name="id" type="i" direction="in"/>
      <arg name="name" type="s" direction="in"/>
      <arg name="value" type="v" direction="out"/>
    </method>
    <method name="Event">
      <arg name="id" type="i" direction="in"/>
      <arg name="eventId" type="s" direction="in"/>
      <arg name="data" type="v" direction="in"/>
      <arg name="timestamp" type="u" direction="in"/>
    </method>
    <method name="EventGroup">
      <arg name="events" type="a(isvu)" direction="in"/>
      <arg name="idErrors" type="ai" direction="out"/>
    </method>
    <method name="AboutToShow">
      <arg name="id" type="i" direction="in"/>
      <arg name="needUpdate" type="b" direction="out"/>
    </method>
    <method name="AboutToShowGroup">
      <arg name="ids" type="ai" direction="in"/>
      <arg name="updatesNeeded" type="ai" direction="out"/>
      <arg name="idErrors" type="ai" direction="out"/>
    </method>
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

#[derive(Debug, Clone)]
enum MenuKind {
    Root,
    Submenu {
        label: &'static str,
    },
    Item {
        label: &'static str,
        action: &'static str,
        shortcut: &'static [&'static str],
    },
    Separator,
}

#[derive(Debug, Clone)]
struct MenuNode {
    id: i32,
    kind: MenuKind,
    children: Vec<i32>,
}

struct MenuTree {
    nodes: HashMap<i32, MenuNode>,
    next_id: i32,
}

impl MenuTree {
    fn new() -> Self {
        let mut nodes = HashMap::new();
        nodes.insert(
            0,
            MenuNode {
                id: 0,
                kind: MenuKind::Root,
                children: Vec::new(),
            },
        );
        Self { nodes, next_id: 1 }
    }

    fn alloc_id(&mut self) -> i32 {
        let id = self.next_id;
        self.next_id += 1;
        id
    }

    fn add_submenu(&mut self, parent: i32, label: &'static str) -> i32 {
        let id = self.alloc_id();
        self.nodes.insert(
            id,
            MenuNode {
                id,
                kind: MenuKind::Submenu { label },
                children: Vec::new(),
            },
        );
        if let Some(p) = self.nodes.get_mut(&parent) {
            p.children.push(id);
        }
        id
    }

    fn add_item(
        &mut self,
        parent: i32,
        label: &'static str,
        action: &'static str,
        shortcut: &'static [&'static str],
    ) {
        let id = self.alloc_id();
        self.nodes.insert(
            id,
            MenuNode {
                id,
                kind: MenuKind::Item {
                    label,
                    action,
                    shortcut,
                },
                children: Vec::new(),
            },
        );
        if let Some(p) = self.nodes.get_mut(&parent) {
            p.children.push(id);
        }
    }

    fn add_separator(&mut self, parent: i32) {
        let id = self.alloc_id();
        self.nodes.insert(
            id,
            MenuNode {
                id,
                kind: MenuKind::Separator,
                children: Vec::new(),
            },
        );
        if let Some(p) = self.nodes.get_mut(&parent) {
            p.children.push(id);
        }
    }

    fn get(&self, id: i32) -> Option<&MenuNode> {
        self.nodes.get(&id)
    }

    fn action_for(&self, id: i32) -> Option<&'static str> {
        match self.nodes.get(&id)?.kind {
            MenuKind::Item { action, .. } => Some(action),
            _ => None,
        }
    }
}

fn build_menu_tree() -> MenuTree {
    let mut tree = MenuTree::new();

    // _Archivo
    let file = tree.add_submenu(0, "_Archivo");
    tree.add_item(file, "Nueva pestaña", "file.new_tab", &["Control", "t"]);
    tree.add_item(file, "Cerrar pestaña", "file.close_tab", &["Control", "w"]);
    tree.add_separator(file);
    tree.add_item(
        file,
        "Nueva carpeta...",
        "file.new_folder",
        &["Control", "Shift", "n"],
    );
    tree.add_item(file, "Nuevo archivo...", "file.new_file", &[]);
    tree.add_separator(file);
    tree.add_item(file, "Renombrar...", "file.rename", &["F2"]);
    tree.add_item(file, "Mover a la papelera", "file.trash", &["Delete"]);
    tree.add_item(file, "Propiedades", "file.properties", &["Alt", "Return"]);
    tree.add_separator(file);
    tree.add_item(file, "Salir", "file.quit", &["Control", "q"]);

    // _Editar
    let edit = tree.add_submenu(0, "_Editar");
    tree.add_item(edit, "Deshacer", "edit.undo", &["Control", "z"]);
    tree.add_separator(edit);
    tree.add_item(edit, "Cortar", "edit.cut", &["Control", "x"]);
    tree.add_item(edit, "Copiar", "edit.copy", &["Control", "c"]);
    tree.add_item(edit, "Pegar", "edit.paste", &["Control", "v"]);
    tree.add_separator(edit);
    tree.add_item(
        edit,
        "Buscar en carpeta...",
        "edit.search",
        &["Control", "f"],
    );

    // _Ver
    let view = tree.add_submenu(0, "_Ver");
    tree.add_item(view, "Actualizar", "view.refresh", &["F5"]);
    tree.add_item(view, "Vista dividida", "view.toggle_split", &["F3"]);
    tree.add_item(view, "Modo Peso", "view.toggle_weight_mode", &[]);
    tree.add_item(
        view,
        "Panel de vista previa",
        "view.toggle_preview",
        &["Alt", "p"],
    );
    tree.add_item(view, "Panel inspector", "view.toggle_inspector", &[]);
    tree.add_item(
        view,
        "Mostrar archivos ocultos",
        "view.toggle_hidden",
        &["Control", "h"],
    );
    tree.add_item(
        view,
        "Cambiar diseño (Lista / Cuadrícula)",
        "view.toggle_layout",
        &[],
    );
    tree.add_separator(view);
    tree.add_item(
        view,
        "Alternar tema claro / oscuro",
        "view.toggle_theme",
        &[],
    );
    tree.add_item(view, "Temas y fondos...", "view.open_theme_studio", &[]);
    tree.add_item(view, "Acercar", "view.zoom_in", &["Control", "plus"]);
    tree.add_item(view, "Alejar", "view.zoom_out", &["Control", "minus"]);
    tree.add_item(
        view,
        "Restablecer zoom (100%)",
        "view.zoom_reset",
        &["Control", "0"],
    );

    // _Ir
    let go = tree.add_submenu(0, "_Ir");
    tree.add_item(go, "Inicio", "go.home", &[]);
    tree.add_item(go, "Atrás", "go.back", &["Alt", "Left"]);
    tree.add_item(go, "Adelante", "go.forward", &["Alt", "Right"]);
    tree.add_item(go, "Carpeta superior", "go.up", &["Alt", "Up"]);
    tree.add_item(go, "Editar ruta", "go.edit_path", &["Control", "l"]);
    tree.add_separator(go);
    tree.add_item(go, "Carpeta personal", "go.place_home", &[]);
    tree.add_item(go, "Descargas", "go.place_downloads", &[]);
    tree.add_item(go, "Documentos", "go.place_documents", &[]);
    tree.add_item(go, "Papelera", "go.place_trash", &[]);

    // _Herramientas
    let tools = tree.add_submenu(0, "_Herramientas");
    tree.add_item(tools, "Abrir terminal aquí", "tools.open_terminal", &["F4"]);
    tree.add_separator(tools);
    tree.add_item(tools, "Limpiador PC", "tools.cleaner", &[]);
    tree.add_item(tools, "Dev Bloat", "tools.cleaner_dev_bloat", &[]);
    tree.add_item(tools, "Archivos grandes", "tools.cleaner_large_files", &[]);
    tree.add_item(tools, "Duplicados BLAKE3", "tools.cleaner_duplicates", &[]);

    tree
}

fn wants_prop(property_names: &[String], name: &str) -> bool {
    property_names.is_empty() || property_names.iter().any(|p| p == name)
}

fn append_node_props(iter: &mut IterAppend<'_>, node: &MenuNode, property_names: &[String]) {
    iter.append_dict(
        &Signature::from("s"),
        &Signature::from("v"),
        |dict| match node.kind {
            MenuKind::Root => {
                if wants_prop(property_names, "children-display") {
                    dict.append_dict_entry(|e| {
                        e.append("children-display");
                        e.append_variant(&Signature::from("s"), |v| v.append("submenu"));
                    });
                }
            }
            MenuKind::Submenu { label } => {
                if wants_prop(property_names, "label") {
                    dict.append_dict_entry(|e| {
                        e.append("label");
                        e.append_variant(&Signature::from("s"), |v| v.append(label));
                    });
                }
                if wants_prop(property_names, "enabled") {
                    dict.append_dict_entry(|e| {
                        e.append("enabled");
                        e.append_variant(&Signature::from("b"), |v| v.append(true));
                    });
                }
                if wants_prop(property_names, "visible") {
                    dict.append_dict_entry(|e| {
                        e.append("visible");
                        e.append_variant(&Signature::from("b"), |v| v.append(true));
                    });
                }
                if wants_prop(property_names, "children-display") {
                    dict.append_dict_entry(|e| {
                        e.append("children-display");
                        e.append_variant(&Signature::from("s"), |v| v.append("submenu"));
                    });
                }
            }
            MenuKind::Item {
                label, shortcut, ..
            } => {
                if wants_prop(property_names, "type") {
                    dict.append_dict_entry(|e| {
                        e.append("type");
                        e.append_variant(&Signature::from("s"), |v| v.append("standard"));
                    });
                }
                if wants_prop(property_names, "label") {
                    dict.append_dict_entry(|e| {
                        e.append("label");
                        e.append_variant(&Signature::from("s"), |v| v.append(label));
                    });
                }
                if wants_prop(property_names, "enabled") {
                    dict.append_dict_entry(|e| {
                        e.append("enabled");
                        e.append_variant(&Signature::from("b"), |v| v.append(true));
                    });
                }
                if wants_prop(property_names, "visible") {
                    dict.append_dict_entry(|e| {
                        e.append("visible");
                        e.append_variant(&Signature::from("b"), |v| v.append(true));
                    });
                }
                if !shortcut.is_empty() && wants_prop(property_names, "shortcut") {
                    dict.append_dict_entry(|e| {
                        e.append("shortcut");
                        e.append_variant(&Signature::from("aas"), |v| {
                            v.append_array(&Signature::from("as"), |outer| {
                                outer.append_array(&Signature::from("s"), |inner| {
                                    for key in shortcut {
                                        inner.append(*key);
                                    }
                                });
                            });
                        });
                    });
                }
            }
            MenuKind::Separator => {
                if wants_prop(property_names, "type") {
                    dict.append_dict_entry(|e| {
                        e.append("type");
                        e.append_variant(&Signature::from("s"), |v| v.append("separator"));
                    });
                }
                if wants_prop(property_names, "visible") {
                    dict.append_dict_entry(|e| {
                        e.append("visible");
                        e.append_variant(&Signature::from("b"), |v| v.append(true));
                    });
                }
            }
        },
    );
}

fn append_layout_node(
    iter: &mut IterAppend<'_>,
    tree: &MenuTree,
    node: &MenuNode,
    depth: i32,
    property_names: &[String],
) {
    iter.append_struct(|s| {
        s.append(node.id);
        append_node_props(s, node, property_names);
        s.append_array(&Signature::from("v"), |arr| {
            if depth == 0 {
                return;
            }
            let next_depth = if depth < 0 { -1 } else { depth - 1 };
            for child_id in &node.children {
                if let Some(child) = tree.get(*child_id) {
                    arr.append_variant(&Signature::from("(ia{sv}av)"), |v| {
                        append_layout_node(v, tree, child, next_depth, property_names);
                    });
                }
            }
        });
    });
}

fn build_get_layout_reply(
    msg: &Message,
    tree: &MenuTree,
    parent_id: i32,
    recursion_depth: i32,
    property_names: &[String],
) -> Message {
    let Some(node) = tree.get(parent_id) else {
        return dbus_error(
            msg,
            "org.freedesktop.DBus.Error.InvalidArgs",
            "Unknown menu id",
        );
    };

    let mut reply = msg.method_return();
    {
        let mut iter = IterAppend::new(&mut reply);
        iter.append(MENU_REVISION);
        append_layout_node(&mut iter, tree, node, recursion_depth, property_names);
    }
    reply
}

fn build_get_group_properties_reply(
    msg: &Message,
    tree: &MenuTree,
    ids: &[i32],
    property_names: &[String],
) -> Message {
    let mut reply = msg.method_return();
    {
        let mut iter = IterAppend::new(&mut reply);
        iter.append_array(&Signature::from("(ia{sv})"), |arr| {
            let targets: Vec<&MenuNode> = if ids.is_empty() {
                let mut all: Vec<&MenuNode> = tree.nodes.values().collect();
                all.sort_by_key(|n| n.id);
                all
            } else {
                ids.iter().filter_map(|id| tree.get(*id)).collect()
            };

            for node in targets {
                arr.append_struct(|s| {
                    s.append(node.id);
                    append_node_props(s, node, property_names);
                });
            }
        });
    }
    reply
}

fn build_get_property_reply(msg: &Message, tree: &MenuTree, id: i32, name: &str) -> Message {
    let Some(node) = tree.get(id) else {
        return dbus_error(
            msg,
            "org.freedesktop.DBus.Error.InvalidArgs",
            "Unknown menu id",
        );
    };

    let mut reply = msg.method_return();
    let mut found = true;
    {
        let mut iter = IterAppend::new(&mut reply);
        match (&node.kind, name) {
            (MenuKind::Root, "children-display")
            | (MenuKind::Submenu { .. }, "children-display") => {
                iter.append_variant(&Signature::from("s"), |v| v.append("submenu"));
            }
            (MenuKind::Submenu { label }, "label") | (MenuKind::Item { label, .. }, "label") => {
                iter.append_variant(&Signature::from("s"), |v| v.append(*label));
            }
            (MenuKind::Item { .. }, "type") => {
                iter.append_variant(&Signature::from("s"), |v| v.append("standard"));
            }
            (MenuKind::Separator, "type") => {
                iter.append_variant(&Signature::from("s"), |v| v.append("separator"));
            }
            (MenuKind::Submenu { .. }, "enabled") | (MenuKind::Item { .. }, "enabled") => {
                iter.append_variant(&Signature::from("b"), |v| v.append(true));
            }
            (MenuKind::Submenu { .. }, "visible")
            | (MenuKind::Item { .. }, "visible")
            | (MenuKind::Separator, "visible") => {
                iter.append_variant(&Signature::from("b"), |v| v.append(true));
            }
            (MenuKind::Item { shortcut, .. }, "shortcut") if !shortcut.is_empty() => {
                iter.append_variant(&Signature::from("aas"), |v| {
                    v.append_array(&Signature::from("as"), |outer| {
                        outer.append_array(&Signature::from("s"), |inner| {
                            for key in *shortcut {
                                inner.append(*key);
                            }
                        });
                    });
                });
            }
            _ => {
                found = false;
            }
        }
    }

    if found {
        reply
    } else {
        dbus_error(
            msg,
            "org.freedesktop.DBus.Error.InvalidArgs",
            "Unknown menu property",
        )
    }
}

fn read_event_group_clicks(msg: &Message) -> Vec<(i32, String)> {
    let mut result = Vec::new();
    let mut iter = msg.iter_init();
    if let Some(mut arr) = iter.recurse(ArgType::Array) {
        while let Some(mut entry) = arr.recurse(ArgType::Struct) {
            let id = entry.read::<i32>().unwrap_or(-1);
            let event_id = entry.read::<String>().unwrap_or_default();
            if id >= 0 && !event_id.is_empty() {
                result.push((id, event_id));
            }
            if !arr.next() {
                break;
            }
        }
    }
    result
}

fn dbus_error(msg: &Message, error_name: &str, text: &str) -> Message {
    let name = error_name.into();
    let c_text = CString::new(text).unwrap_or_default();
    msg.error(&name, &c_text)
}

fn dispatch_action(app: &AppHandle, action: &'static str) {
    if action == "file.quit" {
        app.exit(0);
    } else {
        let _ = app.emit("ferrum://menu-action", action.to_string());
    }
}

/// Extracts the X11 window ID (XID) from a Tauri `WebviewWindow` when running under X11.
/// Returns `None` on Wayland or when the underlying GTK window is not realized yet.
pub fn extract_x11_window_id(window: &WebviewWindow) -> Option<u32> {
    let handle = window.window_handle().ok()?;
    match handle.as_raw() {
        RawWindowHandle::Xlib(h) => {
            let id = h.window;
            if id == 0 {
                None
            } else {
                u32::try_from(id).ok()
            }
        }
        RawWindowHandle::Xcb(h) => Some(h.window.get()),
        _ => None,
    }
}

fn register_with_registrar(conn: &Connection, window_id: u32) -> bool {
    let Ok(msg) = Message::new_method_call(
        REGISTRAR_BUS_NAME,
        REGISTRAR_OBJECT_PATH,
        REGISTRAR_BUS_NAME,
        "RegisterWindow",
    ) else {
        return false;
    };
    let call = msg.append2(window_id, DBusPath::from(MENU_OBJECT_PATH));
    conn.send_with_reply_and_block(call, Duration::from_millis(800))
        .is_ok()
}

fn unregister_with_registrar(conn: &Connection, window_id: u32) {
    if let Ok(msg) = Message::new_method_call(
        REGISTRAR_BUS_NAME,
        REGISTRAR_OBJECT_PATH,
        REGISTRAR_BUS_NAME,
        "UnregisterWindow",
    ) {
        let call = msg.append1(window_id);
        let _ = conn.send_with_reply_and_block(call, Duration::from_millis(500));
    }
}

/// Spawns a background thread exporting `com.canonical.dbusmenu` at `/com/canonical/menu`
/// and registering `window_id` with KDE Plasma's `com.canonical.AppMenu.Registrar` on the
/// exact same D-Bus connection.
///
/// Setting the returned `AtomicBool` to `true` unregisters the window and stops the thread.
pub fn spawn_global_menu_service(app_handle: AppHandle, window_id: u32) -> Arc<AtomicBool> {
    let shutdown = Arc::new(AtomicBool::new(false));
    let shutdown_worker = Arc::clone(&shutdown);

    std::thread::Builder::new()
        .name("ferrum-global-menu".to_string())
        .spawn(move || {
            let Ok(conn) = Connection::new_session() else {
                return;
            };

            let tree = Arc::new(build_menu_tree());
            let tree_for_handler = Arc::clone(&tree);
            let app_for_handler = app_handle.clone();
            let (reply_tx, reply_rx) = std::sync::mpsc::channel::<Message>();

            let rule = MatchRule::new_method_call();
            conn.start_receive(
                rule,
                Box::new(move |msg, _conn| {
                    let Some(path) = msg.path() else {
                        return true;
                    };
                    if &*path != MENU_OBJECT_PATH {
                        return true;
                    }

                    let iface = msg.interface().map(|s| s.to_string()).unwrap_or_default();
                    let member = msg.member().map(|s| s.to_string()).unwrap_or_default();

                    if iface == "org.freedesktop.DBus.Introspectable" && member == "Introspect" {
                        let _ = reply_tx.send(msg.method_return().append1(INTROSPECT_XML));
                        return true;
                    }

                    if iface == "org.freedesktop.DBus.Properties" {
                        match member.as_str() {
                            "Get" => {
                                let (req_iface, prop): (String, String) =
                                    msg.read2().unwrap_or_default();
                                if req_iface != DBUSMENU_IFACE {
                                    let _ = reply_tx.send(dbus_error(
                                        &msg,
                                        "org.freedesktop.DBus.Error.InvalidArgs",
                                        "Unknown interface",
                                    ));
                                    return true;
                                }
                                let reply = match prop.as_str() {
                                    "Version" => msg.method_return().append1(Variant(MENU_VERSION)),
                                    "TextDirection" => {
                                        msg.method_return().append1(Variant("ltr".to_string()))
                                    }
                                    "Status" => {
                                        msg.method_return().append1(Variant("normal".to_string()))
                                    }
                                    "IconThemePath" => {
                                        msg.method_return().append1(Variant(Vec::<String>::new()))
                                    }
                                    _ => dbus_error(
                                        &msg,
                                        "org.freedesktop.DBus.Error.InvalidArgs",
                                        "Unknown property",
                                    ),
                                };
                                let _ = reply_tx.send(reply);
                                return true;
                            }
                            "GetAll" => {
                                let req_iface: String = msg.read1().unwrap_or_default();
                                if req_iface != DBUSMENU_IFACE {
                                    let _ = reply_tx.send(dbus_error(
                                        &msg,
                                        "org.freedesktop.DBus.Error.InvalidArgs",
                                        "Unknown interface",
                                    ));
                                    return true;
                                }
                                let mut props: PropMap = PropMap::new();
                                props.insert(
                                    "Version".to_string(),
                                    Variant(Box::new(MENU_VERSION) as Box<dyn RefArg>),
                                );
                                props.insert(
                                    "TextDirection".to_string(),
                                    Variant(Box::new("ltr".to_string()) as Box<dyn RefArg>),
                                );
                                props.insert(
                                    "Status".to_string(),
                                    Variant(Box::new("normal".to_string()) as Box<dyn RefArg>),
                                );
                                props.insert(
                                    "IconThemePath".to_string(),
                                    Variant(Box::new(Vec::<String>::new()) as Box<dyn RefArg>),
                                );
                                let _ = reply_tx.send(msg.method_return().append1(props));
                                return true;
                            }
                            _ => {}
                        }
                    }

                    if iface == DBUSMENU_IFACE {
                        match member.as_str() {
                            "GetLayout" => {
                                let (parent_id, recursion_depth, prop_names): (
                                    i32,
                                    i32,
                                    Vec<String>,
                                ) = msg.read3().unwrap_or_default();
                                let reply = build_get_layout_reply(
                                    &msg,
                                    &tree_for_handler,
                                    parent_id,
                                    recursion_depth,
                                    &prop_names,
                                );
                                let _ = reply_tx.send(reply);
                                return true;
                            }
                            "GetGroupProperties" => {
                                let (ids, prop_names): (Vec<i32>, Vec<String>) =
                                    msg.read2().unwrap_or_default();
                                let reply = build_get_group_properties_reply(
                                    &msg,
                                    &tree_for_handler,
                                    &ids,
                                    &prop_names,
                                );
                                let _ = reply_tx.send(reply);
                                return true;
                            }
                            "GetProperty" => {
                                let (id, name): (i32, String) = msg.read2().unwrap_or_default();
                                let reply =
                                    build_get_property_reply(&msg, &tree_for_handler, id, &name);
                                let _ = reply_tx.send(reply);
                                return true;
                            }
                            "Event" => {
                                let (id, event_id): (i32, String) = msg.read2().unwrap_or_default();
                                if event_id == "clicked" {
                                    if let Some(action) = tree_for_handler.action_for(id) {
                                        dispatch_action(&app_for_handler, action);
                                    }
                                }
                                let _ = reply_tx.send(msg.method_return());
                                return true;
                            }
                            "EventGroup" => {
                                for (id, event_id) in read_event_group_clicks(&msg) {
                                    if event_id == "clicked" {
                                        if let Some(action) = tree_for_handler.action_for(id) {
                                            dispatch_action(&app_for_handler, action);
                                        }
                                    }
                                }
                                let _ =
                                    reply_tx.send(msg.method_return().append1(Vec::<i32>::new()));
                                return true;
                            }
                            "AboutToShow" => {
                                let _ = reply_tx.send(msg.method_return().append1(false));
                                return true;
                            }
                            "AboutToShowGroup" => {
                                let _ = reply_tx.send(
                                    msg.method_return()
                                        .append2(Vec::<i32>::new(), Vec::<i32>::new()),
                                );
                                return true;
                            }
                            _ => {}
                        }
                    }

                    true
                }),
            );

            // Must register on the exact same connection that serves /com/canonical/menu.
            if !register_with_registrar(&conn, window_id) {
                return;
            }

            while !shutdown_worker.load(Ordering::Relaxed) {
                if conn.process(Duration::from_millis(80)).is_err() {
                    break;
                }
                while let Ok(reply) = reply_rx.try_recv() {
                    let _ = conn.send(reply);
                }
            }

            unregister_with_registrar(&conn, window_id);
        })
        .ok();

    shutdown
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::HashSet;

    #[test]
    fn menu_tree_has_unique_ids_and_valid_root() {
        let tree = build_menu_tree();
        let root = tree.get(0).expect("root node must exist");
        assert!(matches!(root.kind, MenuKind::Root));
        assert_eq!(root.children.len(), 5);

        let mut seen = HashSet::new();
        for (id, node) in &tree.nodes {
            assert_eq!(*id, node.id);
            assert!(seen.insert(*id), "duplicate menu id {id}");
            if *id != 0 {
                assert!(*id > 0, "non-root node id must be positive");
            }
            for child_id in &node.children {
                assert!(tree.get(*child_id).is_some(), "missing child {child_id}");
            }
        }
    }

    #[test]
    fn menu_tree_contains_five_top_menus_and_valid_actions() {
        let tree = build_menu_tree();
        let root = tree.get(0).unwrap();
        let top_labels: Vec<&str> = root
            .children
            .iter()
            .filter_map(|id| match tree.get(*id)?.kind {
                MenuKind::Submenu { label } => Some(label),
                _ => None,
            })
            .collect();
        assert_eq!(
            top_labels,
            vec!["_Archivo", "_Editar", "_Ver", "_Ir", "_Herramientas"]
        );

        let mut actions = HashSet::new();
        for node in tree.nodes.values() {
            if let MenuKind::Item { action, .. } = node.kind {
                assert!(!action.is_empty());
                assert!(actions.insert(action), "duplicate action {action}");
            }
        }
        assert!(actions.contains("file.quit"));
        assert!(actions.contains("view.toggle_weight_mode"));
        assert!(actions.contains("tools.cleaner_duplicates"));
    }

    #[test]
    fn get_layout_reply_has_expected_dbus_signature() {
        let tree = build_menu_tree();
        let mut call = Message::new_method_call(
            "dev.victoraranguren.FerrumFiles",
            MENU_OBJECT_PATH,
            DBUSMENU_IFACE,
            "GetLayout",
        )
        .unwrap();
        call.set_serial(1);
        let reply = build_get_layout_reply(&call, &tree, 0, -1, &[]);
        let mut full_iter = reply.iter_init();
        assert_eq!(&*full_iter.signature(), "u");
        assert!(full_iter.next());
        assert_eq!(&*full_iter.signature(), "(ia{sv}av)");

        let shallow = build_get_layout_reply(&call, &tree, 0, 0, &[]);
        let mut iter = shallow.iter_init();
        assert_eq!(&*iter.signature(), "u");
        assert_eq!(iter.read::<u32>().unwrap(), MENU_REVISION);
        assert_eq!(&*iter.signature(), "(ia{sv}av)");
        let mut root_struct = iter.recurse(ArgType::Struct).expect("root layout struct");
        assert_eq!(root_struct.read::<i32>().unwrap(), 0);
        let _props = root_struct.recurse(ArgType::Array).expect("props array");
        assert!(root_struct.next());
        let mut children = root_struct.recurse(ArgType::Array).expect("children array");
        assert_eq!(children.arg_type(), ArgType::Invalid);
    }
}
