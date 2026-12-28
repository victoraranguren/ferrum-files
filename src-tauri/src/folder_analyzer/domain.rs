use crate::shared::file_category::FileCategory;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ExtensionStat {
    pub extension: String,
    pub bytes: u64,
    pub file_count: usize,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CategoryBreakdown {
    pub category: FileCategory,
    pub label: String,
    pub bytes: u64,
    pub file_count: usize,
    pub percentage: f64,
    pub top_extensions: Vec<ExtensionStat>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HeavyFile {
    pub name: String,
    pub path: String,
    pub relative_path: String,
    pub bytes: u64,
    pub category: FileCategory,
    pub modified_ms: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ChildWeight {
    pub name: String,
    pub path: String,
    pub is_dir: bool,
    pub bytes: u64,
    pub file_count: usize,
    pub percentage: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FolderAnalysis {
    pub path: String,
    pub name: String,
    pub is_dir: bool,
    pub total_bytes: u64,
    pub total_files: usize,
    pub total_dirs: usize,
    pub permission_errors: usize,
    pub modified_ms: i64,
    pub scan_duration_ms: u64,
    pub categories: Vec<CategoryBreakdown>,
    pub heaviest_files: Vec<HeavyFile>,
    pub direct_children: Vec<ChildWeight>,
}
