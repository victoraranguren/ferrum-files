use crate::desktop_integration::domain::StartupContext;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;

const MAX_UNDO_HISTORY: usize = 50;

#[derive(Debug, Clone)]
pub enum UndoAction {
    Rename { from: PathBuf, to: PathBuf },
    Move { moves: Vec<(PathBuf, PathBuf)> },
}

pub struct AppState {
    undo_stack: Mutex<Vec<UndoAction>>,
    startup_context: StartupContext,
    picker_response_path: Option<PathBuf>,
    picker_submitted: AtomicBool,
}

impl Default for AppState {
    fn default() -> Self {
        Self::new(StartupContext::default(), None)
    }
}

impl AppState {
    pub fn new(startup_context: StartupContext, picker_response_path: Option<PathBuf>) -> Self {
        Self {
            undo_stack: Mutex::new(Vec::new()),
            startup_context,
            picker_response_path,
            picker_submitted: AtomicBool::new(false),
        }
    }

    pub fn startup_context(&self) -> StartupContext {
        self.startup_context.clone()
    }

    pub fn picker_response_path(&self) -> Option<PathBuf> {
        self.picker_response_path.clone()
    }

    pub fn mark_picker_submitted(&self) {
        self.picker_submitted.store(true, Ordering::SeqCst);
    }

    pub fn is_picker_submitted(&self) -> bool {
        self.picker_submitted.load(Ordering::SeqCst)
    }

    pub fn push_undo(&self, action: UndoAction) {
        if let Ok(mut stack) = self.undo_stack.lock() {
            if stack.len() >= MAX_UNDO_HISTORY {
                stack.remove(0);
            }
            stack.push(action);
        }
    }

    pub fn pop_undo(&self) -> Option<UndoAction> {
        self.undo_stack
            .lock()
            .ok()
            .and_then(|mut stack| stack.pop())
    }

    pub fn undo_count(&self) -> usize {
        self.undo_stack.lock().map(|stack| stack.len()).unwrap_or(0)
    }
}
