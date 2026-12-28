use std::path::{Path, PathBuf};

/// Converts an absolute local path into an RFC 3986 `file://` URI.
pub fn path_to_file_uri(path: &Path) -> String {
    let raw = path.to_string_lossy();
    let mut encoded = String::with_capacity(raw.len() + 16);
    encoded.push_str("file://");
    for byte in raw.as_bytes() {
        let ch = *byte;
        let is_unreserved = ch.is_ascii_alphanumeric()
            || ch == b'/'
            || ch == b'-'
            || ch == b'_'
            || ch == b'.'
            || ch == b'~';
        if is_unreserved {
            encoded.push(ch as char);
        } else {
            encoded.push('%');
            encoded.push(hex_upper(ch >> 4));
            encoded.push(hex_upper(ch & 0x0f));
        }
    }
    encoded
}

/// Decodes a `file://` URI (with optional `localhost` authority) or plain path into a `PathBuf`.
pub fn file_uri_to_path(raw: &str) -> Option<PathBuf> {
    let trimmed = raw.trim();
    if trimmed.is_empty() || trimmed.starts_with('#') {
        return None;
    }

    let decoded = if let Some(rest) = trimmed.strip_prefix("file://") {
        let without_host = rest.strip_prefix("localhost").unwrap_or(rest);
        percent_decode_utf8(without_host)
    } else if trimmed.contains("://") {
        // Ignore non-file URIs (e.g. http://, trash://)
        return None;
    } else {
        trimmed.to_string()
    };

    if decoded.is_empty() {
        return None;
    }
    Some(PathBuf::from(decoded))
}

pub fn percent_decode_utf8(input: &str) -> String {
    let bytes = input.as_bytes();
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
    String::from_utf8(out).unwrap_or_else(|_| input.to_string())
}

fn hex_upper(nibble: u8) -> char {
    match nibble & 0x0f {
        0..=9 => (b'0' + (nibble & 0x0f)) as char,
        v => (b'A' + (v - 10)) as char,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_trips_special_chars_and_utf8() {
        let samples = [
            "/home/user/Downloads/simple.pdf",
            "/home/user/Mis Documentos/Diseño 2026 #1?.pdf",
            "/tmp/100% ready/file name.tar.xz",
        ];

        for sample in samples {
            let path = Path::new(sample);
            let uri = path_to_file_uri(path);
            assert!(uri.starts_with("file:///"));
            assert!(!uri.contains(' '));
            assert!(!uri.contains('#'));
            assert!(!uri.contains('?'));
            let decoded = file_uri_to_path(&uri).expect("decode uri");
            assert_eq!(decoded, path);
        }
    }

    #[test]
    fn decodes_localhost_authority_and_ignores_http() {
        let p = file_uri_to_path("file://localhost/tmp/hello%20world.txt").expect("decode");
        assert_eq!(p, PathBuf::from("/tmp/hello world.txt"));
        assert!(file_uri_to_path("https://example.com/file.pdf").is_none());
        assert!(file_uri_to_path("# comment").is_none());
    }
}
