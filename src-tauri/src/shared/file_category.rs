use serde::{Deserialize, Serialize};
use std::path::Path;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum FileCategory {
    Video,
    Image,
    Audio,
    Document,
    Code,
    DevBuild,
    Archive,
    Executable,
    Other,
}

impl FileCategory {
    pub const ALL: [FileCategory; 9] = [
        FileCategory::Video,
        FileCategory::Image,
        FileCategory::Audio,
        FileCategory::Document,
        FileCategory::Code,
        FileCategory::DevBuild,
        FileCategory::Archive,
        FileCategory::Executable,
        FileCategory::Other,
    ];

    pub fn label(self) -> &'static str {
        match self {
            FileCategory::Video => "Videos",
            FileCategory::Image => "Imágenes",
            FileCategory::Audio => "Audio",
            FileCategory::Document => "Documentos",
            FileCategory::Code => "Código",
            FileCategory::DevBuild => "Build y Deps",
            FileCategory::Archive => "Comprimidos",
            FileCategory::Executable => "Binarios e ISOs",
            FileCategory::Other => "Otros",
        }
    }
}

const DEV_BUILD_SEGMENTS: &[&str] = &[
    "node_modules",
    "target",
    ".next",
    ".nuxt",
    ".turbo",
    ".parcel-cache",
    "__pycache__",
    ".venv",
    "venv",
    ".gradle",
    ".pytest_cache",
    ".mypy_cache",
    "dist",
    "build",
    ".cargo",
];

pub fn is_dev_build_segment(segment: &str) -> bool {
    DEV_BUILD_SEGMENTS.contains(&segment)
}

pub fn classify_path(path: &Path, relative_to_root: Option<&Path>) -> FileCategory {
    let check_path = relative_to_root.unwrap_or(path);
    for component in check_path.components() {
        if let Some(name) = component.as_os_str().to_str() {
            if is_dev_build_segment(name) {
                return FileCategory::DevBuild;
            }
        }
    }

    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .map(|s| s.to_ascii_lowercase());

    classify_extension(ext.as_deref())
}

pub fn classify_extension(ext: Option<&str>) -> FileCategory {
    match ext {
        Some(
            "mp4" | "mkv" | "webm" | "mov" | "avi" | "flv" | "m4v" | "wmv" | "mpeg" | "mpg" | "3gp"
            | "ogv" | "vob" | "m2ts",
        ) => FileCategory::Video,
        Some(
            "png" | "jpg" | "jpeg" | "webp" | "gif" | "svg" | "bmp" | "ico" | "tif" | "tiff"
            | "avif" | "heic" | "heif" | "psd" | "xcf" | "raw" | "cr2" | "nef" | "dng" | "ai",
        ) => FileCategory::Image,
        Some(
            "mp3" | "flac" | "wav" | "ogg" | "opus" | "m4a" | "aac" | "wma" | "aiff" | "mid"
            | "midi" | "alac",
        ) => FileCategory::Audio,
        Some(
            "pdf" | "doc" | "docx" | "xls" | "xlsx" | "ppt" | "pptx" | "odt" | "ods" | "odp"
            | "rtf" | "txt" | "md" | "markdown" | "csv" | "epub" | "tex" | "pages" | "numbers"
            | "key" | "log",
        ) => FileCategory::Document,
        Some(
            "rs" | "ts" | "tsx" | "js" | "jsx" | "mjs" | "cjs" | "py" | "go" | "c" | "cpp" | "cc"
            | "cxx" | "h" | "hpp" | "java" | "kt" | "kts" | "swift" | "rb" | "php" | "cs" | "sh"
            | "bash" | "zsh" | "fish" | "html" | "htm" | "css" | "scss" | "sass" | "less" | "json"
            | "jsonc" | "toml" | "yaml" | "yml" | "xml" | "sql" | "graphql" | "gql" | "sol"
            | "proto" | "lock" | "ini" | "cfg" | "conf" | "nix" | "lua" | "zig" | "vue" | "svelte"
            | "astro" | "prisma",
        ) => FileCategory::Code,
        Some("o" | "rlib" | "rmeta" | "pyc" | "pyo" | "class" | "wasm" | "map" | "tsbuildinfo") => {
            FileCategory::DevBuild
        }
        Some(
            "zip" | "tar" | "gz" | "tgz" | "bz2" | "xz" | "zst" | "7z" | "rar" | "lz4" | "cab"
            | "dmg" | "pkg" | "txz" | "tbz2",
        ) => FileCategory::Archive,
        Some(
            "bin" | "exe" | "msi" | "deb" | "rpm" | "appimage" | "flatpak" | "snap" | "iso" | "img"
            | "so" | "dll" | "dylib" | "a" | "elf" | "run" | "apk" | "jar" | "efi",
        ) => FileCategory::Executable,
        _ => FileCategory::Other,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::path::PathBuf;

    #[test]
    fn classifies_common_extensions() {
        assert_eq!(classify_extension(Some("mp4")), FileCategory::Video);
        assert_eq!(classify_extension(Some("png")), FileCategory::Image);
        assert_eq!(classify_extension(Some("rs")), FileCategory::Code);
        assert_eq!(classify_extension(Some("pdf")), FileCategory::Document);
        assert_eq!(classify_extension(Some("deb")), FileCategory::Executable);
        assert_eq!(classify_extension(Some("zst")), FileCategory::Archive);
        assert_eq!(classify_extension(Some("unknown_ext")), FileCategory::Other);
    }

    #[test]
    fn classifies_dev_build_ancestry_over_extension() {
        let root_rel = PathBuf::from("target/debug/deps/libfoo.rs");
        assert_eq!(
            classify_path(&root_rel, Some(&root_rel)),
            FileCategory::DevBuild
        );

        let nm_rel = PathBuf::from("node_modules/react/index.js");
        assert_eq!(
            classify_path(&nm_rel, Some(&nm_rel)),
            FileCategory::DevBuild
        );
    }
}
