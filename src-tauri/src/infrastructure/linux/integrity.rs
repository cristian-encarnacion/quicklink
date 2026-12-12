use crate::domains::apps::IntegrityChecker;
use sha2::{Digest, Sha256};
use std::fs::File;
use std::io::{self, Read};
use std::path::Path;

#[derive(Debug, Clone, Default)]
pub struct Sha256IntegrityChecker;

impl IntegrityChecker for Sha256IntegrityChecker {
    fn sha256_file(&self, path: &Path) -> Result<String, String> {
        sha256_file(path).map_err(|e| e.to_string())
    }

    fn verify_checksum(&self, path: &Path, expected: &str) -> Result<bool, String> {
        verify_checksum(path, expected).map_err(|e| format!("No se pudo verificar la integridad: {e}"))
    }
}

pub fn sha256_file(path: &Path) -> io::Result<String> {
    let mut file = File::open(path)?;
    let mut hasher = Sha256::new();
    let mut buffer = [0u8; 8192];

    loop {
        let bytes_read = file.read(&mut buffer)?;
        if bytes_read == 0 {
            break;
        }
        hasher.update(&buffer[..bytes_read]);
    }

    let result = hasher.finalize();
    Ok(format!("{result:x}"))
}

pub fn verify_checksum(path: &Path, expected: &str) -> io::Result<bool> {
    let actual = sha256_file(path)?;
    Ok(actual == expected)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use std::path::PathBuf;
    use std::sync::atomic::{AtomicU64, Ordering};

    static TEST_COUNTER: AtomicU64 = AtomicU64::new(0);

    fn next_test_dir(suffix: &str) -> PathBuf {
        let n = TEST_COUNTER.fetch_add(1, Ordering::Relaxed);
        std::env::temp_dir().join(format!("quicklink-integrity-{suffix}-{n}"))
    }

    #[test]
    fn sha256_of_empty_file_is_deterministic() {
        let dir = next_test_dir("empty");
        fs::create_dir_all(&dir).unwrap();
        let file = dir.join("empty.txt");
        fs::write(&file, "").unwrap();

        let hash = sha256_file(&file).unwrap();
        assert_eq!(
            hash,
            "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
        );

        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn sha256_of_known_content_is_deterministic() {
        let dir = next_test_dir("content");
        fs::create_dir_all(&dir).unwrap();
        let file = dir.join("content.txt");
        fs::write(&file, "hello world").unwrap();

        let hash = sha256_file(&file).unwrap();
        assert_eq!(
            hash,
            "b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9"
        );

        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn verify_checksum_returns_true_when_hash_matches() {
        let dir = next_test_dir("match");
        fs::create_dir_all(&dir).unwrap();
        let file = dir.join("verify.txt");
        fs::write(&file, "test data").unwrap();

        let hash = sha256_file(&file).unwrap();
        assert!(verify_checksum(&file, &hash).unwrap());

        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn verify_checksum_returns_false_when_hash_differs() {
        let dir = next_test_dir("diff");
        fs::create_dir_all(&dir).unwrap();
        let file = dir.join("verify2.txt");
        fs::write(&file, "test data").unwrap();

        assert!(!verify_checksum(&file, "wronghash").unwrap());

        fs::remove_dir_all(dir).ok();
    }

    #[test]
    fn verify_checksum_returns_error_for_nonexistent_file() {
        let path = PathBuf::from("/nonexistent/path/file.AppImage");
        let result = verify_checksum(&path, "somehash");
        assert!(result.is_err());
    }
}
