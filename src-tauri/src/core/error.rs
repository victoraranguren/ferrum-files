use serde::Serialize;
use thiserror::Error;

#[derive(Debug, Error)]
pub enum FerrumError {
    #[error("Ruta no encontrada: {0}")]
    NotFound(String),
    #[error("Permiso denegado: {0}")]
    PermissionDenied(String),
    #[error("Operación inválida: {0}")]
    InvalidOperation(String),
    #[error("Error del sistema de archivos: {0}")]
    Io(#[from] std::io::Error),
    #[error("No se pudo mover a la papelera: {0}")]
    Trash(String),
    #[error("No se pudo abrir la aplicación del sistema: {0}")]
    ExternalLaunch(String),
}

#[derive(Serialize)]
struct SerializedError {
    code: &'static str,
    message: String,
}

impl Serialize for FerrumError {
    fn serialize<S>(&self, serializer: S) -> Result<S::Ok, S::Error>
    where
        S: serde::Serializer,
    {
        let code = match self {
            FerrumError::NotFound(_) => "NOT_FOUND",
            FerrumError::PermissionDenied(_) => "PERMISSION_DENIED",
            FerrumError::InvalidOperation(_) => "INVALID_OPERATION",
            FerrumError::Io(err) if err.kind() == std::io::ErrorKind::PermissionDenied => {
                "PERMISSION_DENIED"
            }
            FerrumError::Io(err) if err.kind() == std::io::ErrorKind::NotFound => "NOT_FOUND",
            FerrumError::Io(_) => "IO_ERROR",
            FerrumError::Trash(_) => "TRASH_ERROR",
            FerrumError::ExternalLaunch(_) => "EXTERNAL_LAUNCH_ERROR",
        };

        SerializedError {
            code,
            message: self.to_string(),
        }
        .serialize(serializer)
    }
}

pub type FerrumResult<T> = Result<T, FerrumError>;
