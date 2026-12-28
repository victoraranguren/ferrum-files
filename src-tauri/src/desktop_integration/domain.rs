use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct PickerFilterRule {
    /// "glob" (e.g. "*.png") or "mime" (e.g. "image/*")
    pub kind: String,
    pub pattern: String,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct PickerFilter {
    pub name: String,
    pub rules: Vec<PickerFilterRule>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PickerRequest {
    /// "open" | "save" | "saveFiles"
    pub mode: String,
    pub title: String,
    pub accept_label: Option<String>,
    pub multiple: bool,
    pub directory: bool,
    pub current_folder: Option<String>,
    pub current_name: Option<String>,
    pub filters: Vec<PickerFilter>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PickerResult {
    pub cancelled: bool,
    pub paths: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct StartupContext {
    /// "explorer" | "picker"
    pub mode: String,
    pub startup_path: Option<String>,
    pub select_path: Option<String>,
    pub open_properties: bool,
    pub picker_request: Option<PickerRequest>,
}

impl Default for StartupContext {
    fn default() -> Self {
        Self {
            mode: "explorer".to_string(),
            startup_path: None,
            select_path: None,
            open_properties: false,
            picker_request: None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct NavigateEvent {
    pub path: String,
    pub select_path: Option<String>,
    pub open_properties: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct SystemClipboardFiles {
    /// "copy" | "cut"
    pub operation: String,
    pub paths: Vec<String>,
}
