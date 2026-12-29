use blf_lib::blam::common::memory::crc::crc_checksum_buffer;
use blf_lib_derivable::result::{BLFLibError, BLFLibResult};

/// Checksum, version, total size and four bytes of padding: Halo 2's header, but big-endian.
pub const k_network_storage_file_header_size: usize = 0x10;

/// The checksum covers everything after the checksum itself.
fn generate_checksum_for_network_storage_file(buffer: &[u8]) -> u32 {
    crc_checksum_buffer(0xFFFFFFFF, &buffer[4..])
}

/// Wraps a payload in a network storage file header.
pub fn create_network_storage_buffer_file(version_number: u32, payload: &[u8]) -> Vec<u8> {
    let total_size = k_network_storage_file_header_size + payload.len();
    let mut file = Vec::with_capacity(total_size);
    file.extend_from_slice(&0u32.to_be_bytes());
    file.extend_from_slice(&version_number.to_be_bytes());
    file.extend_from_slice(&(total_size as u32).to_be_bytes());
    file.extend_from_slice(&0u32.to_be_bytes());
    file.extend_from_slice(payload);
    let checksum = generate_checksum_for_network_storage_file(&file);
    file[0..4].copy_from_slice(&checksum.to_be_bytes());
    file
}

/// The checks the game makes on a downloaded file. Returns the payload.
pub fn validate_buffer_contents(buffer: &[u8], current_version: u32) -> BLFLibResult<&[u8]> {
    if buffer.len() < k_network_storage_file_header_size {
        return Err(BLFLibError::from(format!(
            "header is missing (file size {} < header size {})", buffer.len(), k_network_storage_file_header_size
        )));
    }

    let crc_value = u32::from_be_bytes(buffer[0..4].try_into()?);
    let version_number = u32::from_be_bytes(buffer[4..8].try_into()?);
    let total_size = u32::from_be_bytes(buffer[8..12].try_into()?);

    if total_size as usize != buffer.len() {
        return Err(BLFLibError::from(format!("header invalid (header size {} != data size {})", total_size, buffer.len())));
    }
    if version_number != current_version {
        return Err(BLFLibError::from(format!("unexpected version, {} != {}", version_number, current_version)));
    }

    let expected_crc = generate_checksum_for_network_storage_file(buffer);
    if crc_value != expected_crc {
        return Err(BLFLibError::from(format!("checksum mismatch, 0x{:08X} != 0x{:08X}", crc_value, expected_crc)));
    }

    Ok(&buffer[k_network_storage_file_header_size..])
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn storage_file_round_trips() {
        let payload = vec![1u8, 2, 3, 4, 5];
        let file = create_network_storage_buffer_file(48, &payload);

        assert_eq!(&file[4..16], &[0, 0, 0, 48, 0, 0, 0, 0x15, 0, 0, 0, 0]);
        assert_eq!(validate_buffer_contents(&file, 48).unwrap(), payload.as_slice());
    }

    #[test]
    fn storage_file_validation_rejects_what_the_game_rejects() {
        let mut file = create_network_storage_buffer_file(48, &[0u8; 8]);

        assert!(validate_buffer_contents(&file, 47).is_err(), "wrong version");
        assert!(validate_buffer_contents(&file[..file.len() - 1], 48).is_err(), "size mismatch");
        assert!(validate_buffer_contents(&file[..8], 48).is_err(), "no header");
        file[20] ^= 1;
        assert!(validate_buffer_contents(&file, 48).is_err(), "bad checksum");
    }
}
