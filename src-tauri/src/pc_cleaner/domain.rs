use crate::shared::file_category::FileCategory;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DevBloatItem {
    pub path: String,
    pub folder_name: String,
    pub project_name: String,
    pub project_path: String,
    pub kind: String,
    pub bytes: u64,
    pub file_count: usize,
    pub days_since_touch: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DevBloatReport {
    pub root_path: String,
    pub total_reclaimable_bytes: u64,
    pub scan_duration_ms: u64,
    pub items: Vec<DevBloatItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DuplicateFileEntry {
    pub name: String,
    pub path: String,
    pub modified_ms: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DuplicateGroup {
    pub hash: String,
    pub file_size: u64,
    pub reclaimable_bytes: u64,
    pub category: FileCategory,
    pub files: Vec<DuplicateFileEntry>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DuplicateScanReport {
    pub root_path: String,
    pub total_groups: usize,
    pub total_duplicate_files: usize,
    pub reclaimable_bytes: u64,
    pub scan_duration_ms: u64,
    pub groups: Vec<DuplicateGroup>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LargeFileItem {
    pub name: String,
    pub path: String,
    pub bytes: u64,
    pub category: FileCategory,
    pub modified_ms: i64,
    pub days_since_modified: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LargeFilesReport {
    pub root_path: String,
    pub min_size_mb: u64,
    pub total_bytes: u64,
    pub scan_duration_ms: u64,
    pub items: Vec<LargeFileItem>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CacheTarget {
    pub id: String,
    pub label: String,
    pub description: String,
    pub path: String,
    pub bytes: u64,
    pub file_count: usize,
    pub safe_to_clean: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SystemCachesReport {
    pub total_bytes: u64,
    pub targets: Vec<CacheTarget>,
}
