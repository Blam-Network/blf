use std::fmt;
use std::io::{Read, Seek, Write};
use std::marker::PhantomData;
use binrw::{BinRead, BinResult, BinWrite, Endian};
use serde::de::{MapAccess, Visitor};
use serde::ser::SerializeMap;
use serde::{Deserialize, Deserializer, Serialize, Serializer};
use crate::blam::halo3::v12070_08_09_05_2031_halo3_ship::cseries::language as halo3_language;

pub use halo3_language::get_language_string;

pub const k_language_count: usize = 9;

/// `e_language`, in the order the game indexes its per-language arrays.
pub const k_language_suffixes: [&str; k_language_count] = [
    halo3_language::k_language_suffix_english,
    halo3_language::k_language_suffix_japanese,
    halo3_language::k_language_suffix_german,
    halo3_language::k_language_suffix_french,
    halo3_language::k_language_suffix_spanish,
    halo3_language::k_language_suffix_italian,
    halo3_language::k_language_suffix_korean,
    halo3_language::k_language_suffix_chinese_traditional,
    halo3_language::k_language_suffix_portuguese,
];

/// One value per language, stored as `T[k_language_count]`.
/// In JSON this is a map keyed by language suffix; languages left at their default are omitted.
#[derive(Default, PartialEq, Debug, Clone)]
pub struct s_language_table<T> {
    pub values: [T; k_language_count],
}

impl<T> s_language_table<T> {
    pub fn get(&self, language_suffix: &str) -> Option<&T> {
        k_language_suffixes.iter().position(|suffix| *suffix == language_suffix).map(|index| &self.values[index])
    }

    pub fn get_mut(&mut self, language_suffix: &str) -> Option<&mut T> {
        k_language_suffixes.iter().position(|suffix| *suffix == language_suffix).map(|index| &mut self.values[index])
    }

    pub fn iter(&self) -> impl Iterator<Item = (&'static str, &T)> {
        k_language_suffixes.iter().copied().zip(self.values.iter())
    }
}

impl<T: for<'a> BinRead<Args<'a> = ()>> BinRead for s_language_table<T> {
    type Args<'b> = ();

    fn read_options<R: Read + Seek>(reader: &mut R, endian: Endian, _args: Self::Args<'_>) -> BinResult<Self> {
        let position = reader.stream_position()?;
        let mut values = Vec::with_capacity(k_language_count);
        for _ in 0..k_language_count {
            values.push(T::read_options(reader, endian, ())?);
        }
        let values = values.try_into().map_err(|_| binrw::Error::AssertFail {
            pos: position,
            message: "language table has the wrong length".to_string(),
        })?;
        Ok(Self { values })
    }
}

impl<T: for<'a> BinWrite<Args<'a> = ()>> BinWrite for s_language_table<T> {
    type Args<'b> = ();

    fn write_options<W: Write + Seek>(&self, writer: &mut W, endian: Endian, _args: Self::Args<'_>) -> BinResult<()> {
        for value in &self.values {
            value.write_options(writer, endian, ())?;
        }
        Ok(())
    }
}

impl<T: Serialize + Default + PartialEq> Serialize for s_language_table<T> {
    fn serialize<S: Serializer>(&self, serializer: S) -> Result<S::Ok, S::Error> {
        let default = T::default();
        let mut map = serializer.serialize_map(None)?;
        for (suffix, value) in self.iter() {
            if *value != default {
                map.serialize_entry(suffix, value)?;
            }
        }
        map.end()
    }
}

impl<'de, T: Deserialize<'de> + Default> Deserialize<'de> for s_language_table<T> {
    fn deserialize<D: Deserializer<'de>>(deserializer: D) -> Result<Self, D::Error> {
        struct TableVisitor<T>(PhantomData<T>);

        impl<'de, T: Deserialize<'de> + Default> Visitor<'de> for TableVisitor<T> {
            type Value = s_language_table<T>;

            fn expecting(&self, formatter: &mut fmt::Formatter) -> fmt::Result {
                write!(formatter, "a map keyed by language ({})", k_language_suffixes.join(", "))
            }

            fn visit_map<A: MapAccess<'de>>(self, mut map: A) -> Result<Self::Value, A::Error> {
                let mut table = s_language_table::<T>::default();
                while let Some(key) = map.next_key::<String>()? {
                    match table.get_mut(&key) {
                        Some(slot) => *slot = map.next_value()?,
                        None => return Err(serde::de::Error::unknown_field(
                            // unknown_field wants 'static strs
                            Box::leak(key.into_boxed_str()),
                            &k_language_suffixes,
                        )),
                    }
                }
                Ok(table)
            }
        }

        deserializer.deserialize_map(TableVisitor(PhantomData))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn language_table_json_omits_defaults_and_keeps_game_order() {
        let mut table = s_language_table::<i32>::default();
        *table.get_mut("pt").unwrap() = 9;
        *table.get_mut("en").unwrap() = 1;

        let json = serde_json::to_string(&table).unwrap();
        assert_eq!(json, r#"{"en":1,"pt":9}"#);
        assert_eq!(serde_json::from_str::<s_language_table<i32>>(&json).unwrap(), table);
        assert_eq!(table.values, [1, 0, 0, 0, 0, 0, 0, 0, 9]);
    }

    #[test]
    fn language_table_json_rejects_languages_halo_2_lacks() {
        assert!(serde_json::from_str::<s_language_table<i32>>(r#"{"mx":1}"#).is_err());
    }
}
