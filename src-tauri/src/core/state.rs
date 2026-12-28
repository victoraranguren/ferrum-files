use std::path::PathBuf;
use std::sync::Mutex;

const MAX_UNDO_HISTORY: usize = 50;

#[derive(Debug, Clone)]
pub enum UndoAction {
    Rename { from: PathBuf, to: PathBuf },
    Move { moves: Vec<(PathBuf, PathBuf)> },
}

#[derive(Default)]
pub struct AppState {
    undo_stack: Mutex<Vec<UndoAction>>,
}

impl AppState {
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
