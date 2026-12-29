use binrw::{BinRead, BinWrite};
use serde::{Deserialize, Deserializer, Serialize, Serializer};
use blf_lib::SERDE_DESERIALIZE_RESULT;

pub const SECURE_SIGNATURE_SIZE: usize = 20;

/// What `XCalculateSignature` produces. Hex in JSON.
#[derive(Default, PartialEq, Debug, Clone, Copy, BinRead, BinWrite)]
pub struct s_secure_signature {
    pub data: [u8; SECURE_SIGNATURE_SIZE],
}

impl Serialize for s_secure_signature {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        serializer.serialize_str(&hex::encode_upper(self.data))
    }
}

impl<'de> Deserialize<'de> for s_secure_signature {
    fn deserialize<D: Deserializer<'de>>(d: D) -> Result<Self, D::Error> {
        let bytes = SERDE_DESERIALIZE_RESULT!(hex::decode(String::deserialize(d)?))?;
        let data: [u8; SECURE_SIGNATURE_SIZE] = SERDE_DESERIALIZE_RESULT!(bytes.try_into().map_err(|bytes: Vec<u8>| format!(
            "A secure signature is {SECURE_SIGNATURE_SIZE} bytes, got {}", bytes.len()
        )))?;
        Ok(Self { data })
    }
}
