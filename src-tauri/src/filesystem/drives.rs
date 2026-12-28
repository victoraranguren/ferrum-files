use crate::core::error::{FerrumError, FerrumResult};
use crate::filesystem::domain::DriveInfo;
use dbus::arg::{PropMap, RefArg};
use dbus::blocking::stdintf::org_freedesktop_dbus::ObjectManager;
use dbus::blocking::Connection;
use dbus::strings::Path as DBusPath;
use std::collections::{HashMap, HashSet};
use std::path::Path;
use std::time::Duration;
use sysinfo::Disks;

const UDISKS_BUS_NAME: &str = "org.freedesktop.UDisks2";
const UDISKS_ROOT_PATH: &str = "/org/freedesktop/UDisks2";
const UDISKS_BLOCK_PREFIX: &str = "/org/freedesktop/UDisks2/block_devices/";
const UDISKS_BLOCK_IFACE: &str = "org.freedesktop.UDisks2.Block";
const UDISKS_FS_IFACE: &str = "org.freedesktop.UDisks2.Filesystem";
const UDISKS_DRIVE_IFACE: &str = "org.freedesktop.UDisks2.Drive";
const UDISKS_LOOP_IFACE: &str = "org.freedesktop.UDisks2.Loop";

type ManagedObjects = HashMap<DBusPath<'static>, HashMap<String, PropMap>>;

struct SysDiskStats {
    mount_point: String,
    fs_type: String,
    total_bytes: u64,
    available_bytes: u64,
    used_bytes: u64,
    usage_percent: f64,
    is_removable: bool,
    raw_name: String,
}

struct UDisksDriveMeta {
    model: String,
    removable: bool,
    connection_bus: String,
}

fn extract_str(props: &PropMap, key: &str) -> String {
    props
        .get(key)
        .and_then(|v| v.0.as_str())
        .unwrap_or_default()
        .to_string()
}

fn extract_bool(props: &PropMap, key: &str) -> bool {
    props
        .get(key)
        .and_then(|v| v.0.as_u64())
        .map(|n| n != 0)
        .unwrap_or(false)
}

fn extract_u64(props: &PropMap, key: &str) -> u64 {
    props.get(key).and_then(|v| v.0.as_u64()).unwrap_or(0)
}

fn decode_nul_terminated_bytes(raw: &[u8]) -> String {
    let end = raw.iter().position(|&b| b == 0).unwrap_or(raw.len());
    String::from_utf8_lossy(&raw[..end]).into_owned()
}

fn extract_byte_string(val: &dyn RefArg) -> Option<String> {
    let iter = val.as_iter()?;
    let bytes: Vec<u8> = iter
        .filter_map(|item| item.as_u64().map(|b| b as u8))
        .collect();
    if bytes.is_empty() {
        return None;
    }
    let decoded = decode_nul_terminated_bytes(&bytes);
    if decoded.is_empty() {
        None
    } else {
        Some(decoded)
    }
}

fn extract_byte_string_prop(props: &PropMap, key: &str) -> Option<String> {
    let val = props.get(key)?;
    extract_byte_string(&*val.0)
}

fn extract_byte_string_list_prop(props: &PropMap, key: &str) -> Vec<String> {
    let Some(val) = props.get(key) else {
        return Vec::new();
    };
    let Some(iter) = val.0.as_iter() else {
        return Vec::new();
    };
    iter.filter_map(extract_byte_string).collect()
}

fn is_ignored_mount(mount_str: &str, fs_type: &str) -> bool {
    mount_str.starts_with("/snap")
        || mount_str.starts_with("/boot/efi")
        || mount_str.starts_with("/var/lib/docker")
        || fs_type == "squashfs"
        || fs_type == "tmpfs"
        || fs_type == "overlay"
}

fn is_protected_system_mount(mount_str: &str) -> bool {
    matches!(
        mount_str,
        "/" | "/home" | "/boot" | "/boot/efi" | "/var" | "/usr" | "/etc"
    )
}

fn select_friendly_drive_name(
    mount_point: &str,
    hint_name: &str,
    id_label: &str,
    model: Option<&str>,
    device_path: Option<&str>,
) -> String {
    if mount_point == "/" {
        return "Sistema (/)".to_string();
    }
    if mount_point == "/home" {
        return "Inicio (/home)".to_string();
    }

    let hint_trimmed = hint_name.trim();
    if !hint_trimmed.is_empty() {
        return hint_trimmed.to_string();
    }

    let label_trimmed = id_label.trim();
    if !label_trimmed.is_empty() {
        return label_trimmed.to_string();
    }

    if let Some(m) = model.map(str::trim).filter(|s| !s.is_empty()) {
        return m.to_string();
    }

    if !mount_point.is_empty() {
        if let Some(name) = Path::new(mount_point)
            .file_name()
            .and_then(|n| n.to_str())
            .filter(|s| !s.is_empty())
        {
            return name.to_string();
        }
    }

    if let Some(dev) = device_path {
        if let Some(name) = Path::new(dev)
            .file_name()
            .and_then(|n| n.to_str())
            .filter(|s| !s.is_empty())
        {
            return name.to_string();
        }
    }

    "Disco".to_string()
}

fn validate_udisks_object_path(path: &str) -> bool {
    let Some(suffix) = path.strip_prefix(UDISKS_BLOCK_PREFIX) else {
        return false;
    };
    !suffix.is_empty()
        && suffix
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-')
}

fn collect_sysinfo_disks() -> HashMap<String, SysDiskStats> {
    let disks = Disks::new_with_refreshed_list();
    let mut map = HashMap::new();

    for disk in disks.list() {
        let mount_str = disk.mount_point().display().to_string();
        let fs_type = disk.file_system().to_string_lossy().to_string();
        let total = disk.total_space();
        if total == 0 || is_ignored_mount(&mount_str, &fs_type) {
            continue;
        }
        let available = disk.available_space();
        let used = total.saturating_sub(available);
        let usage_percent = ((used as f64 / total as f64) * 1000.0).round() / 10.0;
        let raw_name = disk.name().to_string_lossy().trim().to_string();

        map.entry(mount_str.clone()).or_insert(SysDiskStats {
            mount_point: mount_str,
            fs_type,
            total_bytes: total,
            available_bytes: available,
            used_bytes: used,
            usage_percent,
            is_removable: disk.is_removable(),
            raw_name,
        });
    }

    map
}

fn fetch_managed_objects(conn: &Connection) -> Option<ManagedObjects> {
    let proxy = conn.with_proxy(UDISKS_BUS_NAME, UDISKS_ROOT_PATH, Duration::from_secs(2));
    proxy.get_managed_objects().ok()
}

fn resolve_udisks_object_path(conn: &Connection, target: &str) -> FerrumResult<String> {
    let trimmed = target.trim();
    if validate_udisks_object_path(trimmed) {
        return Ok(trimmed.to_string());
    }

    if trimmed.starts_with("/dev/") {
        let objects = fetch_managed_objects(conn).ok_or_else(|| {
            FerrumError::InvalidOperation("No se pudo consultar UDisks2 en el sistema".to_string())
        })?;
        for (obj_path, ifaces) in objects {
            if let Some(block) = ifaces.get(UDISKS_BLOCK_IFACE) {
                if let Some(dev_path) = extract_byte_string_prop(block, "Device") {
                    if dev_path == trimmed && ifaces.contains_key(UDISKS_FS_IFACE) {
                        return Ok(obj_path.to_string());
                    }
                }
            }
        }
    }

    Err(FerrumError::NotFound(format!(
        "No se encontró la unidad: {trimmed}"
    )))
}

fn current_mount_points(conn: &Connection, obj_path: &str) -> Vec<String> {
    let Some(objects) = fetch_managed_objects(conn) else {
        return Vec::new();
    };
    let key = DBusPath::from(obj_path.to_string());
    objects
        .get(&key)
        .and_then(|ifaces| ifaces.get(UDISKS_FS_IFACE))
        .map(|fs| extract_byte_string_list_prop(fs, "MountPoints"))
        .unwrap_or_default()
}

fn map_dbus_error(err: &dbus::Error, action: &str) -> FerrumError {
    let name = err.name().unwrap_or_default();
    let msg = err.message().unwrap_or_default();

    if name.contains("NotAuthorizedDismissed") || name.contains("NotAuthorized") {
        let verb = if action == "mount" {
            "montar"
        } else {
            "desmontar"
        };
        return FerrumError::InvalidOperation(format!(
            "Autenticación cancelada o denegada al {verb} la unidad"
        ));
    }

    if action == "unmount" && name.contains("DeviceBusy") {
        return FerrumError::InvalidOperation(
            "La unidad está en uso por otro proceso o carpeta abierta".to_string(),
        );
    }

    if !msg.is_empty() {
        FerrumError::InvalidOperation(msg.to_string())
    } else if !name.is_empty() {
        FerrumError::InvalidOperation(name.to_string())
    } else {
        FerrumError::InvalidOperation(format!("Error de UDisks2 al ejecutar {action}"))
    }
}

pub fn list_drives() -> Vec<DriveInfo> {
    let sys_disks = collect_sysinfo_disks();
    let mut seen_mounts: HashSet<String> = HashSet::new();
    let mut drives: Vec<DriveInfo> = Vec::new();

    if let Ok(conn) = Connection::new_system() {
        if let Some(objects) = fetch_managed_objects(&conn) {
            let mut drive_meta_map: HashMap<String, UDisksDriveMeta> = HashMap::new();
            for (obj_path, ifaces) in &objects {
                if let Some(drive_props) = ifaces.get(UDISKS_DRIVE_IFACE) {
                    drive_meta_map.insert(
                        obj_path.to_string(),
                        UDisksDriveMeta {
                            model: extract_str(drive_props, "Model"),
                            removable: extract_bool(drive_props, "Removable"),
                            connection_bus: extract_str(drive_props, "ConnectionBus"),
                        },
                    );
                }
            }

            for (obj_path, ifaces) in &objects {
                let (Some(block), Some(fs)) =
                    (ifaces.get(UDISKS_BLOCK_IFACE), ifaces.get(UDISKS_FS_IFACE))
                else {
                    continue;
                };

                if extract_bool(block, "HintIgnore") {
                    continue;
                }

                let id_type = extract_str(block, "IdType");
                let block_size = extract_u64(block, "Size");
                if ifaces.contains_key(UDISKS_LOOP_IFACE)
                    && (id_type == "squashfs" || block_size == 0)
                {
                    continue;
                }

                let device_path = extract_byte_string_prop(block, "Device");
                let mount_points = extract_byte_string_list_prop(fs, "MountPoints");
                let mount_point = if mount_points.iter().any(|m| m == "/") {
                    "/".to_string()
                } else {
                    mount_points.first().cloned().unwrap_or_default()
                };

                if !mount_point.is_empty() && is_ignored_mount(&mount_point, &id_type) {
                    continue;
                }

                let drive_obj = extract_str(block, "Drive");
                let drive_meta = drive_meta_map.get(&drive_obj);
                let is_mounted = !mount_point.is_empty();
                let sys_stats = if is_mounted {
                    sys_disks.get(&mount_point)
                } else {
                    None
                };

                let total_bytes = sys_stats.map(|s| s.total_bytes).unwrap_or(block_size);
                let available_bytes = sys_stats.map(|s| s.available_bytes).unwrap_or(0);
                let used_bytes = sys_stats.map(|s| s.used_bytes).unwrap_or(0);
                let usage_percent = sys_stats.map(|s| s.usage_percent).unwrap_or(0.0);
                let fs_type = sys_stats
                    .map(|s| {
                        if s.fs_type.is_empty() {
                            id_type.clone()
                        } else {
                            s.fs_type.clone()
                        }
                    })
                    .unwrap_or(id_type);
                let sys_removable = sys_stats.map(|s| s.is_removable).unwrap_or(false);

                let model = drive_meta
                    .map(|m| m.model.trim().to_string())
                    .filter(|m| !m.is_empty());
                let is_removable = drive_meta
                    .map(|m| m.removable || m.connection_bus == "usb")
                    .unwrap_or(false)
                    || sys_removable;
                let can_unmount = is_mounted && !is_protected_system_mount(&mount_point);

                let name = select_friendly_drive_name(
                    &mount_point,
                    &extract_str(block, "HintName"),
                    &extract_str(block, "IdLabel"),
                    model.as_deref(),
                    device_path.as_deref(),
                );
                let id = device_path.clone().unwrap_or_else(|| obj_path.to_string());

                for mp in mount_points {
                    seen_mounts.insert(mp);
                }

                drives.push(DriveInfo {
                    id,
                    name,
                    device_path,
                    object_path: Some(obj_path.to_string()),
                    mount_point,
                    fs_type,
                    total_bytes,
                    available_bytes,
                    used_bytes,
                    usage_percent,
                    is_removable,
                    is_mounted,
                    can_unmount,
                    model,
                });
            }
        }
    }

    for stats in sys_disks.into_values() {
        if seen_mounts.contains(&stats.mount_point) {
            continue;
        }
        let hint_name = if !stats.raw_name.is_empty() && !stats.raw_name.starts_with("/dev/") {
            stats.raw_name.as_str()
        } else {
            ""
        };
        let name = select_friendly_drive_name(&stats.mount_point, hint_name, "", None, None);
        let id = format!("mount:{}", stats.mount_point);
        let can_unmount = !is_protected_system_mount(&stats.mount_point);

        drives.push(DriveInfo {
            id,
            name,
            device_path: None,
            object_path: None,
            mount_point: stats.mount_point,
            fs_type: stats.fs_type,
            total_bytes: stats.total_bytes,
            available_bytes: stats.available_bytes,
            used_bytes: stats.used_bytes,
            usage_percent: stats.usage_percent,
            is_removable: stats.is_removable,
            is_mounted: true,
            can_unmount,
            model: None,
        });
    }

    drives.sort_by(|a, b| {
        let rank = |d: &DriveInfo| -> u8 {
            if d.mount_point == "/" {
                0
            } else if d.is_mounted {
                1
            } else {
                2
            }
        };
        rank(a)
            .cmp(&rank(b))
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
    });

    drives
}

pub fn mount_drive(target: &str) -> FerrumResult<String> {
    let conn = Connection::new_system().map_err(|e| {
        FerrumError::InvalidOperation(format!("No se pudo conectar al bus del sistema: {e}"))
    })?;
    let obj_path = resolve_udisks_object_path(&conn, target)?;

    let existing = current_mount_points(&conn, &obj_path);
    if let Some(first) = existing.first() {
        return Ok(first.clone());
    }

    let proxy = conn.with_proxy(
        UDISKS_BUS_NAME,
        DBusPath::from(obj_path.clone()),
        Duration::from_secs(120),
    );
    let options: PropMap = PropMap::new();
    match proxy.method_call::<(String,), _, _, _>(UDISKS_FS_IFACE, "Mount", (options,)) {
        Ok((mount_path,)) => Ok(mount_path),
        Err(err) => {
            if err.name().unwrap_or_default().contains("AlreadyMounted") {
                if let Some(first) = current_mount_points(&conn, &obj_path).into_iter().next() {
                    return Ok(first);
                }
            }
            Err(map_dbus_error(&err, "mount"))
        }
    }
}

pub fn unmount_drive(target: &str) -> FerrumResult<()> {
    let conn = Connection::new_system().map_err(|e| {
        FerrumError::InvalidOperation(format!("No se pudo conectar al bus del sistema: {e}"))
    })?;
    let obj_path = resolve_udisks_object_path(&conn, target)?;

    let existing = current_mount_points(&conn, &obj_path);
    if existing.is_empty() {
        return Ok(());
    }
    if existing.iter().any(|mp| is_protected_system_mount(mp)) {
        return Err(FerrumError::InvalidOperation(
            "No se puede desmontar una partición del sistema".to_string(),
        ));
    }

    let proxy = conn.with_proxy(
        UDISKS_BUS_NAME,
        DBusPath::from(obj_path),
        Duration::from_secs(60),
    );
    let options: PropMap = PropMap::new();
    match proxy.method_call::<(), _, _, _>(UDISKS_FS_IFACE, "Unmount", (options,)) {
        Ok(()) => Ok(()),
        Err(err) => {
            if err.name().unwrap_or_default().contains("NotMounted") {
                Ok(())
            } else {
                Err(map_dbus_error(&err, "unmount"))
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn ignored_and_protected_mounts_behave_as_expected() {
        assert!(is_ignored_mount("/boot/efi", "vfat"));
        assert!(is_ignored_mount("/snap/core/1", "squashfs"));
        assert!(is_ignored_mount("/var/lib/docker/overlay2", "overlay"));
        assert!(is_ignored_mount("/run/user/1000", "tmpfs"));
        assert!(!is_ignored_mount("/", "ext4"));
        assert!(!is_ignored_mount("/media/victor/SSD512", "ext4"));

        assert!(is_protected_system_mount("/"));
        assert!(is_protected_system_mount("/home"));
        assert!(is_protected_system_mount("/boot/efi"));
        assert!(!is_protected_system_mount("/media/victor/SSD512"));
        assert!(!is_protected_system_mount("/run/media/victor/FILES"));
    }

    #[test]
    fn selects_friendly_drive_names_in_priority_order() {
        assert_eq!(
            select_friendly_drive_name("/", "", "ROOT", Some("NVMe"), Some("/dev/nvme0n1p1")),
            "Sistema (/)"
        );
        assert_eq!(
            select_friendly_drive_name("/home", "", "HOME", None, Some("/dev/nvme0n1p3")),
            "Inicio (/home)"
        );
        assert_eq!(
            select_friendly_drive_name(
                "",
                "Mis Juegos",
                "SSD512",
                Some("addlink"),
                Some("/dev/sdb1")
            ),
            "Mis Juegos"
        );
        assert_eq!(
            select_friendly_drive_name("", "", "SSD512", Some("addlink"), Some("/dev/sdb1")),
            "SSD512"
        );
        assert_eq!(
            select_friendly_drive_name("", "", "", Some("addlink SATA SSD"), Some("/dev/sdb1")),
            "addlink SATA SSD"
        );
        assert_eq!(
            select_friendly_drive_name("/media/victor/Data", "", "", None, Some("/dev/sdb1")),
            "Data"
        );
        assert_eq!(
            select_friendly_drive_name("", "", "", None, Some("/dev/sdb1")),
            "sdb1"
        );
    }

    #[test]
    fn validates_udisks_object_paths_and_decodes_nul_bytes() {
        assert!(validate_udisks_object_path(
            "/org/freedesktop/UDisks2/block_devices/sdb1"
        ));
        assert!(validate_udisks_object_path(
            "/org/freedesktop/UDisks2/block_devices/nvme0n1p1"
        ));
        assert!(!validate_udisks_object_path(
            "/org/freedesktop/UDisks2/block_devices/"
        ));
        assert!(!validate_udisks_object_path(
            "/org/freedesktop/UDisks2/block_devices/sdb1/extra"
        ));
        assert!(!validate_udisks_object_path("/dev/sdb1"));

        assert_eq!(decode_nul_terminated_bytes(b"/dev/sdb1\0"), "/dev/sdb1");
        assert_eq!(
            decode_nul_terminated_bytes(b"/media/victor/SSD512\0garbage"),
            "/media/victor/SSD512"
        );
    }

    #[test]
    #[ignore = "Requires live system D-Bus / UDisks2 outside sandbox"]
    fn live_udisks_smoke() {
        let drives = list_drives();
        for d in &drives {
            println!(
                "{} | dev={:?} | mp='{}' | fs={} | mounted={} | can_unmount={} | total={}",
                d.name,
                d.device_path,
                d.mount_point,
                d.fs_type,
                d.is_mounted,
                d.can_unmount,
                d.total_bytes
            );
        }
        assert!(drives.iter().any(|d| d.mount_point == "/"));
        assert!(drives
            .iter()
            .any(|d| d.device_path.as_deref() == Some("/dev/sdb1")));
        assert!(drives
            .iter()
            .any(|d| d.device_path.as_deref() == Some("/dev/sda1")));
        assert!(!drives
            .iter()
            .any(|d| d.device_path.as_deref() == Some("/dev/sda2")));
        assert!(!drives
            .iter()
            .any(|d| d.device_path.as_deref() == Some("/dev/nvme0n1p2")));
    }
}
