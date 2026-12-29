use binrw::{BinRead, BinWrite};
use blf_lib::blam::common::memory::crc::crc_checksum_buffer;
use blf_lib::blam::common::memory::data_compress::{runtime_data_compress, runtime_data_decompress};
use blf_lib::io::bitstream::e_bitstream_byte_order;
use blf_lib_derivable::result::{BLFLibError, BLFLibResult};
use blf_lib_derive::TestSize;

/// Opens every file Halo 2 keeps in Xbox Live storage.
#[derive(Default, PartialEq, Debug, Clone, BinRead, BinWrite, TestSize)]
#[brw(little)]
#[Size(0x10)]
pub struct s_network_storage_file_header {
    pub network_storage_crc_value: u32,
    pub network_storage_version_number: u32,
    pub network_storage_total_size: u32,
    pub network_storage_padding_of_the_future: u32,
}

pub const k_network_storage_file_header_size: usize = 0x10;

/// The checksum covers everything after the checksum itself.
pub fn generate_checksum_for_network_storage_file(buffer: &[u8]) -> u32 {
    crc_checksum_buffer(0xFFFFFFFF, &buffer[4..])
}

/// Wraps a payload in a network storage file header.
pub fn create_network_storage_buffer_file(version_number: u32, payload: &[u8]) -> Vec<u8> {
    let total_size = k_network_storage_file_header_size + payload.len();
    let mut file = Vec::with_capacity(total_size);
    file.extend_from_slice(&0u32.to_le_bytes());
    file.extend_from_slice(&version_number.to_le_bytes());
    file.extend_from_slice(&(total_size as u32).to_le_bytes());
    file.extend_from_slice(&0u32.to_le_bytes());
    file.extend_from_slice(payload);
    let checksum = generate_checksum_for_network_storage_file(&file);
    file[0..4].copy_from_slice(&checksum.to_le_bytes());
    file
}

/// The checks `c_network_storage_item_interface::validate_buffer_contents` makes. Returns the payload.
pub fn validate_buffer_contents(buffer: &[u8], current_version: u32) -> BLFLibResult<&[u8]> {
    if buffer.len() < k_network_storage_file_header_size {
        return Err(BLFLibError::from(format!(
            "header is missing (file size {} < header size {})", buffer.len(), k_network_storage_file_header_size
        )));
    }

    let crc_value = u32::from_le_bytes(buffer[0..4].try_into()?);
    let version_number = u32::from_le_bytes(buffer[4..8].try_into()?);
    let total_size = u32::from_le_bytes(buffer[8..12].try_into()?);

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

/// A network storage file whose payload went through `runtime_data_compress`,
/// as the hopper, message of the day and online signature files do.
/// Fails if the file is larger than the buffer the game downloads it into.
pub fn create_compressed_network_storage_buffer_file(
    version_number: u32,
    uncompressed_payload: &Vec<u8>,
    download_buffer_max_size: usize,
) -> BLFLibResult<Vec<u8>> {
    let mut compressed = Vec::new();
    runtime_data_compress(uncompressed_payload, &mut compressed, e_bitstream_byte_order::_bitstream_byte_order_big_endian)?;
    let file = create_network_storage_buffer_file(version_number, &compressed);

    if file.len() > download_buffer_max_size {
        return Err(BLFLibError::from(format!(
            "the file is {} bytes, more than the {} the game will download", file.len(), download_buffer_max_size
        )));
    }

    Ok(file)
}

/// Validates a compressed network storage file and returns its decompressed payload,
/// which must be exactly `decompressed_size` bytes as the game requires.
pub fn read_compressed_network_storage_buffer_file(
    buffer: &[u8],
    current_version: u32,
    decompressed_size: usize,
) -> BLFLibResult<Vec<u8>> {
    let payload = validate_buffer_contents(buffer, current_version)?;
    if payload.len() < 4 {
        return Err(BLFLibError::from("compressed payload is missing its size"));
    }

    let stated_size = u32::from_be_bytes(payload[0..4].try_into()?) as usize;
    if stated_size != decompressed_size {
        return Err(BLFLibError::from(format!("invalid decompressed size {} != expected {}", stated_size, decompressed_size)));
    }

    let mut decompressed = Vec::with_capacity(decompressed_size);
    runtime_data_decompress(payload, &mut decompressed, e_bitstream_byte_order::_bitstream_byte_order_big_endian)?;
    if decompressed.len() != decompressed_size {
        return Err(BLFLibError::from(format!("decompressed {} bytes, expected {}", decompressed.len(), decompressed_size)));
    }

    Ok(decompressed)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn storage_file_round_trips() {
        let payload = vec![1u8, 2, 3, 4, 5];
        let file = create_network_storage_buffer_file(41, &payload);

        assert_eq!(file.len(), 0x15);
        assert_eq!(&file[4..12], &[41, 0, 0, 0, 0x15, 0, 0, 0]);
        // crc_checksum_buffer does not invert its result, so this is the complement of a standard CRC-32.
        assert_eq!(
            u32::from_le_bytes(file[0..4].try_into().unwrap()),
            !flate2::Crc::new().tap_update(&file[4..]),
        );
        assert_eq!(validate_buffer_contents(&file, 41).unwrap(), payload.as_slice());
    }

    #[test]
    fn storage_file_validation_rejects_what_the_game_rejects() {
        let mut file = create_network_storage_buffer_file(4, &[0u8; 8]);

        assert!(validate_buffer_contents(&file, 5).is_err(), "wrong version");
        assert!(validate_buffer_contents(&file[..file.len() - 1], 4).is_err(), "size mismatch");
        file[20] ^= 1;
        assert!(validate_buffer_contents(&file, 4).is_err(), "bad checksum");
    }

    #[test]
    fn compressed_storage_file_round_trips() {
        let payload = vec![7u8; 4096];
        let file = create_compressed_network_storage_buffer_file(1, &payload, 0x8000).unwrap();

        // the uncompressed size, big-endian, opens the payload
        assert_eq!(&file[16..20], &[0, 0, 0x10, 0]);
        assert_eq!(read_compressed_network_storage_buffer_file(&file, 1, 4096).unwrap(), payload);
        assert!(read_compressed_network_storage_buffer_file(&file, 1, 4097).is_err());
        assert!(create_compressed_network_storage_buffer_file(1, &payload, 16).is_err(), "over the download limit");
    }

    trait TapUpdate {
        fn tap_update(self, bytes: &[u8]) -> u32;
    }

    impl TapUpdate for flate2::Crc {
        fn tap_update(mut self, bytes: &[u8]) -> u32 {
            self.update(bytes);
            self.sum()
        }
    }
}
