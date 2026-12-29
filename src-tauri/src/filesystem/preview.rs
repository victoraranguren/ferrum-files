use crate::core::error::{FerrumError, FerrumResult};
use crate::filesystem::service::entry_from_path;
use crate::shared::file_category::FileCategory;
use crate::shared::path_utils::{expand_and_resolve, is_virtual_linux_mount, modified_ms};
use serde::Serialize;
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom};
use std::path::{Path, PathBuf};
use std::process::Command;
use tauri::http::{header, Request, Response, StatusCode};

const MAX_TEXT_PREVIEW_BYTES: usize = 65_536;
const MAX_EXTENSIONLESS_TEXT_SIZE: u64 = 512 * 1024;
const MAX_INLINE_AUDIO_BYTES: u64 = 30 * 1024 * 1024;
const MAX_INLINE_VIDEO_BYTES: u64 = 25 * 1024 * 1024;
const MAX_DIRECT_THUMB_BYTES: u64 = 256 * 1024;
const MAX_FULL_MEDIA_BYTES: u64 = 64 * 1024 * 1024;
const MAX_RANGE_CHUNK_BYTES: u64 = 8 * 1024 * 1024;
const FOLDER_SAMPLE_LIMIT: usize = 10;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum PreviewKind {
    Image,
    Video,
    Audio,
    Pdf,
    Text,
    Folder,
    Binary,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderPreviewItem {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub size: u64,
    pub category: FileCategory,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderPreviewSummary {
    pub direct_dirs: usize,
    pub direct_files: usize,
    pub direct_bytes: u64,
    pub sample_items: Vec<FolderPreviewItem>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FilePreview {
    pub kind: PreviewKind,
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub size: u64,
    pub modified_ms: i64,
    pub extension: Option<String>,
    pub mime_type: String,
    pub category: FileCategory,
    pub readonly: bool,
    pub text_content: Option<String>,
    pub text_truncated: bool,
    pub line_count: Option<usize>,
    pub media_url: Option<String>,
    pub thumbnail_url: Option<String>,
    pub can_inline_play: bool,
    pub folder_summary: Option<FolderPreviewSummary>,
}

pub fn encode_media_url(path: &Path) -> String {
    let raw = path.to_string_lossy();
    let mut encoded = String::with_capacity(raw.len() + 24);
    for byte in raw.as_bytes() {
        let is_unreserved =
            byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'.' | b'_' | b'~' | b'/');
        if is_unreserved {
            encoded.push(*byte as char);
        } else {
            encoded.push_str(&format!("%{byte:02X}"));
        }
    }
    if !encoded.starts_with('/') {
        encoded.insert(0, '/');
    }
    format!("ferrum-media://localhost{encoded}")
}

pub fn decode_media_path(uri_path: &str) -> PathBuf {
    let bytes = uri_path.as_bytes();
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
    PathBuf::from(String::from_utf8_lossy(&out).into_owned())
}

fn mime_from_extension(ext: Option<&str>) -> &'static str {
    match ext {
        Some("png") => "image/png",
        Some("jpg" | "jpeg") => "image/jpeg",
        Some("webp") => "image/webp",
        Some("gif") => "image/gif",
        Some("svg") => "image/svg+xml",
        Some("bmp") => "image/bmp",
        Some("ico") => "image/x-icon",
        Some("avif") => "image/avif",
        Some("mp4" | "m4v") => "video/mp4",
        Some("webm") => "video/webm",
        Some("mkv") => "video/x-matroska",
        Some("mov") => "video/quicktime",
        Some("avi") => "video/x-msvideo",
        Some("mp3") => "audio/mpeg",
        Some("wav") => "audio/wav",
        Some("ogg" | "opus") => "audio/ogg",
        Some("flac") => "audio/flac",
        Some("m4a") => "audio/mp4",
        Some("aac") => "audio/aac",
        Some("pdf") => "application/pdf",
        Some(e) if is_text_extension(e) => "text/plain; charset=utf-8",
        _ => "application/octet-stream",
    }
}

fn is_image_extension(ext: &str) -> bool {
    matches!(
        ext,
        "png" | "jpg" | "jpeg" | "webp" | "gif" | "svg" | "bmp" | "ico" | "avif"
    )
}

fn is_video_extension(ext: &str) -> bool {
    matches!(ext, "mp4" | "mkv" | "webm" | "mov" | "avi" | "m4v")
}

fn is_audio_extension(ext: &str) -> bool {
    matches!(ext, "mp3" | "wav" | "ogg" | "flac" | "m4a" | "opus" | "aac")
}

fn is_text_extension(ext: &str) -> bool {
    matches!(
        ext,
        "txt"
            | "md"
            | "markdown"
            | "rs"
            | "ts"
            | "tsx"
            | "js"
            | "jsx"
            | "mjs"
            | "cjs"
            | "json"
            | "jsonc"
            | "toml"
            | "yaml"
            | "yml"
            | "xml"
            | "html"
            | "htm"
            | "css"
            | "scss"
            | "sass"
            | "less"
            | "py"
            | "go"
            | "java"
            | "kt"
            | "kts"
            | "c"
            | "h"
            | "cpp"
            | "hpp"
            | "cc"
            | "cs"
            | "php"
            | "rb"
            | "sh"
            | "bash"
            | "zsh"
            | "fish"
            | "sql"
            | "csv"
            | "tsv"
            | "ini"
            | "cfg"
            | "conf"
            | "env"
            | "log"
            | "lock"
            | "gitignore"
            | "gitattributes"
            | "editorconfig"
            | "dockerfile"
            | "makefile"
            | "cmake"
            | "proto"
            | "graphql"
            | "gql"
            | "vue"
            | "svelte"
            | "astro"
            | "hbs"
            | "nix"
            | "lua"
            | "zig"
            | "swift"
            | "dart"
            | "r"
            | "tex"
            | "desktop"
            | "service"
            | "portal"
    )
}

fn is_known_text_filename(name: &str) -> bool {
    let lower = name.to_ascii_lowercase();
    matches!(
        lower.as_str(),
        "dockerfile"
            | "makefile"
            | "license"
            | "readme"
            | "changelog"
            | "authors"
            | ".gitignore"
            | ".gitattributes"
            | ".env"
            | ".env.local"
            | ".env.example"
            | ".bashrc"
            | ".zshrc"
            | ".profile"
            | ".editorconfig"
            | "justfile"
            | "procfile"
    )
}

fn preview_cache_dir() -> Option<PathBuf> {
    let dir = std::env::temp_dir().join("ferrum-previews");
    if dir.is_dir() || fs::create_dir_all(&dir).is_ok() {
        Some(dir)
    } else {
        None
    }
}

fn thumbnail_cache_key(path: &Path, modified_ms: i64, size: u64) -> String {
    let mut hasher = blake3::Hasher::new();
    hasher.update(path.to_string_lossy().as_bytes());
    hasher.update(&modified_ms.to_le_bytes());
    hasher.update(&size.to_le_bytes());
    hasher.finalize().to_hex()[..24].to_string()
}

fn is_raster_thumbnail_extension(ext: &str) -> bool {
    matches!(
        ext,
        "png" | "jpg" | "jpeg" | "webp" | "gif" | "bmp" | "avif"
    )
}

fn wants_thumbnail(query: Option<&str>) -> bool {
    query
        .map(|q| q.split('&').any(|part| part == "thumb=1"))
        .unwrap_or(false)
}

fn render_image_thumbnail(path: &Path, cache_key: &str) -> Option<PathBuf> {
    let cache_dir = preview_cache_dir()?;
    let target_png = cache_dir.join(format!("img-{cache_key}.png"));
    if target_png.is_file() {
        return Some(target_png);
    }
    let target_jpg = cache_dir.join(format!("img-{cache_key}.jpg"));
    if target_jpg.is_file() {
        return Some(target_jpg);
    }

    if let Ok(status) = Command::new("gdk-pixbuf-thumbnailer")
        .args(["-s", "256"])
        .arg(path)
        .arg(&target_png)
        .status()
    {
        if status.success() && target_png.is_file() {
            if let Ok(meta) = fs::metadata(&target_png) {
                if meta.len() > 0 {
                    return Some(target_png);
                }
            }
        }
    }

    if let Ok(status) = Command::new("ffmpeg")
        .args(["-nostdin", "-loglevel", "error", "-i"])
        .arg(path)
        .args(["-frames:v", "1", "-vf", "scale='min(256,iw)':-2", "-y"])
        .arg(&target_jpg)
        .status()
    {
        if status.success() && target_jpg.is_file() {
            if let Ok(meta) = fs::metadata(&target_jpg) {
                if meta.len() > 0 {
                    return Some(target_jpg);
                }
            }
        }
    }

    None
}

fn render_pdf_thumbnail(path: &Path, cache_key: &str) -> Option<PathBuf> {
    let cache_dir = preview_cache_dir()?;
    let target_png = cache_dir.join(format!("pdf-{cache_key}.png"));
    if target_png.is_file() {
        return Some(target_png);
    }

    let prefix = cache_dir.join(format!("pdf-{cache_key}"));
    let status = Command::new("pdftoppm")
        .args([
            "-png",
            "-f",
            "1",
            "-l",
            "1",
            "-scale-to",
            "960",
            "-singlefile",
        ])
        .arg(path)
        .arg(&prefix)
        .status()
        .ok()?;

    if status.success() && target_png.is_file() {
        Some(target_png)
    } else {
        None
    }
}

fn render_video_thumbnail(path: &Path, cache_key: &str) -> Option<PathBuf> {
    let cache_dir = preview_cache_dir()?;
    let target_jpg = cache_dir.join(format!("vid-{cache_key}.jpg"));
    if target_jpg.is_file() {
        return Some(target_jpg);
    }

    for seek in ["00:00:01", "00:00:00"] {
        let status = Command::new("ffmpeg")
            .args(["-nostdin", "-loglevel", "error", "-ss", seek, "-i"])
            .arg(path)
            .args(["-frames:v", "1", "-vf", "scale='min(960,iw)':-2", "-y"])
            .arg(&target_jpg)
            .status()
            .ok()?;

        if status.success() && target_jpg.is_file() {
            if let Ok(meta) = fs::metadata(&target_jpg) {
                if meta.len() > 0 {
                    return Some(target_jpg);
                }
            }
        }
    }

    None
}

fn read_text_preview(path: &Path, file_size: u64) -> Option<(String, bool, usize)> {
    let mut file = File::open(path).ok()?;
    let mut buf = vec![0u8; MAX_TEXT_PREVIEW_BYTES.min(file_size as usize)];
    let bytes_read = file.read(&mut buf).ok()?;
    buf.truncate(bytes_read);

    // Reject binary files containing NUL bytes inside the preview window.
    if buf.contains(&0) {
        return None;
    }

    let text = match String::from_utf8(buf) {
        Ok(valid) => valid,
        Err(err) => {
            let valid_up_to = err.utf8_error().valid_up_to();
            if valid_up_to == 0 && !err.as_bytes().is_empty() {
                return None;
            }
            String::from_utf8_lossy(err.as_bytes()).into_owned()
        }
    };

    let truncated = file_size > MAX_TEXT_PREVIEW_BYTES as u64;
    let line_count = text.lines().count().max(usize::from(!text.is_empty()));
    Some((text, truncated, line_count))
}

pub fn get_file_preview(raw_path: &str, show_hidden: bool) -> FerrumResult<FilePreview> {
    let resolved = expand_and_resolve(raw_path)?;
    if is_virtual_linux_mount(&resolved) {
        return Err(FerrumError::InvalidOperation(
            "No se puede previsualizar una ruta virtual del sistema".to_string(),
        ));
    }

    let entry = entry_from_path(&resolved)?;
    let mime_type = mime_from_extension(entry.extension.as_deref()).to_string();

    if entry.is_dir {
        let mut direct_dirs = 0usize;
        let mut direct_files = 0usize;
        let mut direct_bytes = 0u64;
        let mut items = Vec::new();

        if let Ok(read_dir) = fs::read_dir(&resolved) {
            for item in read_dir.flatten() {
                let Ok(child) = entry_from_path(&item.path()) else {
                    continue;
                };
                if !show_hidden && child.is_hidden {
                    continue;
                }
                if child.is_dir {
                    direct_dirs += 1;
                } else {
                    direct_files += 1;
                    direct_bytes = direct_bytes.saturating_add(child.size);
                }
                items.push(FolderPreviewItem {
                    name: child.name,
                    path: child.path,
                    is_dir: child.is_dir,
                    size: child.size,
                    category: child.category,
                });
            }
        }

        items.sort_by(|a, b| {
            b.is_dir
                .cmp(&a.is_dir)
                .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
        });
        items.truncate(FOLDER_SAMPLE_LIMIT);

        return Ok(FilePreview {
            kind: PreviewKind::Folder,
            name: entry.name,
            path: entry.path,
            is_dir: true,
            size: direct_bytes,
            modified_ms: entry.modified_ms,
            extension: None,
            mime_type: "inode/directory".to_string(),
            category: entry.category,
            readonly: entry.readonly,
            text_content: None,
            text_truncated: false,
            line_count: None,
            media_url: None,
            thumbnail_url: None,
            can_inline_play: false,
            folder_summary: Some(FolderPreviewSummary {
                direct_dirs,
                direct_files,
                direct_bytes,
                sample_items: items,
            }),
        });
    }

    let ext = entry.extension.as_deref().unwrap_or("");
    let cache_key = thumbnail_cache_key(&resolved, entry.modified_ms, entry.size);

    if is_image_extension(ext) {
        return Ok(FilePreview {
            kind: PreviewKind::Image,
            name: entry.name,
            path: entry.path,
            is_dir: false,
            size: entry.size,
            modified_ms: entry.modified_ms,
            extension: entry.extension,
            mime_type,
            category: entry.category,
            readonly: entry.readonly,
            text_content: None,
            text_truncated: false,
            line_count: None,
            media_url: Some(encode_media_url(&resolved)),
            thumbnail_url: None,
            can_inline_play: false,
            folder_summary: None,
        });
    }

    if ext == "pdf" {
        let thumb = render_pdf_thumbnail(&resolved, &cache_key).map(|p| encode_media_url(&p));
        return Ok(FilePreview {
            kind: PreviewKind::Pdf,
            name: entry.name,
            path: entry.path,
            is_dir: false,
            size: entry.size,
            modified_ms: entry.modified_ms,
            extension: entry.extension,
            mime_type,
            category: entry.category,
            readonly: entry.readonly,
            text_content: None,
            text_truncated: false,
            line_count: None,
            media_url: Some(encode_media_url(&resolved)),
            thumbnail_url: thumb,
            can_inline_play: false,
            folder_summary: None,
        });
    }

    if is_video_extension(ext) {
        let thumb = render_video_thumbnail(&resolved, &cache_key).map(|p| encode_media_url(&p));
        let can_inline_play =
            matches!(ext, "mp4" | "webm" | "m4v") && entry.size <= MAX_INLINE_VIDEO_BYTES;
        return Ok(FilePreview {
            kind: PreviewKind::Video,
            name: entry.name,
            path: entry.path,
            is_dir: false,
            size: entry.size,
            modified_ms: entry.modified_ms,
            extension: entry.extension,
            mime_type,
            category: entry.category,
            readonly: entry.readonly,
            text_content: None,
            text_truncated: false,
            line_count: None,
            media_url: Some(encode_media_url(&resolved)),
            thumbnail_url: thumb,
            can_inline_play,
            folder_summary: None,
        });
    }

    if is_audio_extension(ext) {
        let can_inline_play = entry.size <= MAX_INLINE_AUDIO_BYTES;
        return Ok(FilePreview {
            kind: PreviewKind::Audio,
            name: entry.name,
            path: entry.path,
            is_dir: false,
            size: entry.size,
            modified_ms: entry.modified_ms,
            extension: entry.extension,
            mime_type,
            category: entry.category,
            readonly: entry.readonly,
            text_content: None,
            text_truncated: false,
            line_count: None,
            media_url: Some(encode_media_url(&resolved)),
            thumbnail_url: None,
            can_inline_play,
            folder_summary: None,
        });
    }

    let looks_text = is_text_extension(ext)
        || is_known_text_filename(&entry.name)
        || (ext.is_empty() && entry.size <= MAX_EXTENSIONLESS_TEXT_SIZE);

    if looks_text {
        if let Some((content, truncated, line_count)) = read_text_preview(&resolved, entry.size) {
            return Ok(FilePreview {
                kind: PreviewKind::Text,
                name: entry.name,
                path: entry.path,
                is_dir: false,
                size: entry.size,
                modified_ms: entry.modified_ms,
                extension: entry.extension,
                mime_type: "text/plain; charset=utf-8".to_string(),
                category: entry.category,
                readonly: entry.readonly,
                text_content: Some(content),
                text_truncated: truncated,
                line_count: Some(line_count),
                media_url: None,
                thumbnail_url: None,
                can_inline_play: false,
                folder_summary: None,
            });
        }
    }

    Ok(FilePreview {
        kind: PreviewKind::Binary,
        name: entry.name,
        path: entry.path,
        is_dir: false,
        size: entry.size,
        modified_ms: entry.modified_ms,
        extension: entry.extension,
        mime_type,
        category: entry.category,
        readonly: entry.readonly,
        text_content: None,
        text_truncated: false,
        line_count: None,
        media_url: None,
        thumbnail_url: None,
        can_inline_play: false,
        folder_summary: None,
    })
}

fn empty_response(status: StatusCode) -> Response<Vec<u8>> {
    Response::builder()
        .status(status)
        .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
        .body(Vec::new())
        .unwrap_or_else(|_| Response::new(Vec::new()))
}

fn parse_byte_range(header_val: &str, file_len: u64) -> Option<(u64, u64)> {
    let spec = header_val.trim().strip_prefix("bytes=")?;
    let (start_str, end_str) = spec.split_once('-')?;
    if file_len == 0 {
        return None;
    }

    let start = if start_str.is_empty() {
        let suffix: u64 = end_str.parse().ok()?;
        file_len.saturating_sub(suffix)
    } else {
        start_str.parse().ok()?
    };

    if start >= file_len {
        return None;
    }

    let max_end = (file_len - 1).min(start.saturating_add(MAX_RANGE_CHUNK_BYTES - 1));
    let end = if start_str.is_empty() || end_str.is_empty() {
        max_end
    } else {
        let parsed: u64 = end_str.parse().ok()?;
        parsed.min(max_end)
    };

    if end < start {
        return None;
    }
    Some((start, end))
}

pub fn handle_media_protocol(request: Request<Vec<u8>>) -> Response<Vec<u8>> {
    if request.method() != tauri::http::Method::GET {
        return empty_response(StatusCode::METHOD_NOT_ALLOWED);
    }

    let path = decode_media_path(request.uri().path());
    if is_virtual_linux_mount(&path) {
        return empty_response(StatusCode::FORBIDDEN);
    }

    let Ok(meta) = fs::metadata(&path) else {
        return empty_response(StatusCode::NOT_FOUND);
    };
    if !meta.is_file() {
        return empty_response(StatusCode::NOT_FOUND);
    }

    let file_len = meta.len();
    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .map(|s| s.to_ascii_lowercase());

    if wants_thumbnail(request.uri().query())
        && file_len > MAX_DIRECT_THUMB_BYTES
        && ext
            .as_deref()
            .map(is_raster_thumbnail_extension)
            .unwrap_or(false)
    {
        let cache_key = thumbnail_cache_key(&path, modified_ms(&meta), file_len);
        if let Some(thumb_path) = render_image_thumbnail(&path, &cache_key) {
            if let Ok(bytes) = fs::read(&thumb_path) {
                let thumb_mime = if thumb_path.extension().and_then(|e| e.to_str()) == Some("jpg") {
                    "image/jpeg"
                } else {
                    "image/png"
                };
                return Response::builder()
                    .status(StatusCode::OK)
                    .header(header::CONTENT_TYPE, thumb_mime)
                    .header(header::CONTENT_LENGTH, bytes.len().to_string())
                    .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
                    .header(header::CACHE_CONTROL, "public, max-age=3600")
                    .body(bytes)
                    .unwrap_or_else(|_| Response::new(Vec::new()));
            }
        }
    }

    let mime = mime_from_extension(ext.as_deref());

    if let Some(range_header) = request
        .headers()
        .get(header::RANGE)
        .and_then(|v| v.to_str().ok())
    {
        let Some((start, end)) = parse_byte_range(range_header, file_len) else {
            return empty_response(StatusCode::RANGE_NOT_SATISFIABLE);
        };
        let chunk_len = (end - start + 1) as usize;
        let Ok(mut file) = File::open(&path) else {
            return empty_response(StatusCode::INTERNAL_SERVER_ERROR);
        };
        if file.seek(SeekFrom::Start(start)).is_err() {
            return empty_response(StatusCode::INTERNAL_SERVER_ERROR);
        }
        let mut buf = vec![0u8; chunk_len];
        if file.read_exact(&mut buf).is_err() {
            return empty_response(StatusCode::INTERNAL_SERVER_ERROR);
        }

        return Response::builder()
            .status(StatusCode::PARTIAL_CONTENT)
            .header(header::CONTENT_TYPE, mime)
            .header(header::ACCEPT_RANGES, "bytes")
            .header(
                header::CONTENT_RANGE,
                format!("bytes {start}-{end}/{file_len}"),
            )
            .header(header::CONTENT_LENGTH, buf.len().to_string())
            .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
            .header(header::CACHE_CONTROL, "no-cache")
            .body(buf)
            .unwrap_or_else(|_| Response::new(Vec::new()));
    }

    if file_len > MAX_FULL_MEDIA_BYTES {
        return empty_response(StatusCode::PAYLOAD_TOO_LARGE);
    }

    let Ok(bytes) = fs::read(&path) else {
        return empty_response(StatusCode::INTERNAL_SERVER_ERROR);
    };

    Response::builder()
        .status(StatusCode::OK)
        .header(header::CONTENT_TYPE, mime)
        .header(header::ACCEPT_RANGES, "bytes")
        .header(header::CONTENT_LENGTH, bytes.len().to_string())
        .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
        .header(header::CACHE_CONTROL, "no-cache")
        .body(bytes)
        .unwrap_or_else(|_| Response::new(Vec::new()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::tempdir;

    #[test]
    fn encodes_and_decodes_media_urls_with_spaces_and_utf8() {
        let original = Path::new("/home/victor/Imágenes/mi foto 2026 #1.png");
        let url = encode_media_url(original);
        assert!(url.starts_with("ferrum-media://localhost/home/victor/"));
        assert!(!url.contains(' '));
        assert!(!url.contains('#'));
        let path_part = url.strip_prefix("ferrum-media://localhost").unwrap();
        assert_eq!(decode_media_path(path_part), original);
    }

    #[test]
    fn previews_text_truncation_binary_rejection_and_folders() {
        let dir = tempdir().expect("tempdir");

        // Regular UTF-8 text file
        let text_path = dir.path().join("notes.md");
        fs::write(&text_path, "linea 1\nlinea 2\nlinea 3\n").expect("write md");
        let text_preview = get_file_preview(&text_path.display().to_string(), false).expect("md");
        assert_eq!(text_preview.kind, PreviewKind::Text);
        assert!(!text_preview.text_truncated);
        assert_eq!(text_preview.line_count, Some(3));
        assert!(text_preview.text_content.unwrap().contains("linea 2"));

        // Truncated text file (> 64 KB)
        let big_text_path = dir.path().join("big.log");
        let big_content = "A".repeat(MAX_TEXT_PREVIEW_BYTES + 128);
        fs::write(&big_text_path, &big_content).expect("write log");
        let big_preview =
            get_file_preview(&big_text_path.display().to_string(), false).expect("big log");
        assert_eq!(big_preview.kind, PreviewKind::Text);
        assert!(big_preview.text_truncated);
        assert_eq!(
            big_preview.text_content.unwrap().len(),
            MAX_TEXT_PREVIEW_BYTES
        );

        // Extensionless binary with NUL byte should fall back to Binary
        let bin_path = dir.path().join("rawdata");
        fs::write(&bin_path, b"ELF\0\x01\x02\x03").expect("write bin");
        let bin_preview = get_file_preview(&bin_path.display().to_string(), false).expect("bin");
        assert_eq!(bin_preview.kind, PreviewKind::Binary);

        // Folder summary
        fs::create_dir_all(dir.path().join("sub")).expect("mkdir sub");
        let folder_preview =
            get_file_preview(&dir.path().display().to_string(), false).expect("folder");
        assert_eq!(folder_preview.kind, PreviewKind::Folder);
        let summary = folder_preview.folder_summary.expect("folder summary");
        assert_eq!(summary.direct_dirs, 1);
        assert_eq!(summary.direct_files, 3);
        assert_eq!(summary.sample_items[0].name, "sub");
        assert!(summary.sample_items[0].is_dir);
    }

    #[test]
    fn parses_http_byte_ranges_cleanly() {
        assert_eq!(parse_byte_range("bytes=0-99", 1000), Some((0, 99)));
        assert_eq!(parse_byte_range("bytes=500-", 1000), Some((500, 999)));
        assert_eq!(parse_byte_range("bytes=-100", 1000), Some((900, 999)));
        assert_eq!(parse_byte_range("bytes=1000-1200", 1000), None);
    }

    #[test]
    fn detects_thumb_query_param() {
        assert!(wants_thumbnail(Some("thumb=1")));
        assert!(wants_thumbnail(Some("foo=bar&thumb=1")));
        assert!(!wants_thumbnail(Some("thumb=0")));
        assert!(!wants_thumbnail(Some("thumbnail=1")));
        assert!(!wants_thumbnail(None));
    }
}
