use binrw::binrw;
use serde::{Deserialize, Serialize};
use blf_lib::types::string::StaticWcharString;
use blf_lib_derive::TestSize;
use crate::blam::halo2::v02_09_27_09809::cseries::language::s_language_table;
use crate::blam::halo2::v02_09_27_09809::saved_games::game_variant::s_game_variant;

pub const k_playlist_name_length: usize = 32;
pub const k_maximum_playlist_entries: usize = 100;
pub const k_playlist_entry_map_name_length: usize = 32;

pub const k_game_variant_playlist_entry_size: usize = 0x37C;

fn is_default<T: Default + PartialEq>(value: &T) -> bool {
    *value == T::default()
}

pub type s_playlist_map_name = StaticWcharString<k_playlist_entry_map_name_length>;

#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x37C)]
pub struct s_game_variant_playlist_entry {
    #[serde(default, skip_serializing_if = "is_default")]
    pub unknown0: i32,
    pub map_id: i32,
    /// one for every language
    #[serde(default, skip_serializing_if = "is_default")]
    pub map_names: s_language_table<s_playlist_map_name>,
    /// How likely the game is to be picked, relative to the playlist's other entries.
    pub preference: i32,
    pub variant: s_game_variant,
}

#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x15CB8)]
pub struct s_game_variant_playlist {
    #[serde(default, skip_serializing_if = "is_default")]
    pub unknown0: i32,
    #[serde(default, skip_serializing_if = "is_default")]
    pub name: StaticWcharString<k_playlist_name_length>,
    #[br(temp)]
    #[bw(try_calc = i32::try_from(entry.len()))]
    number_of_entries: i32,
    #[br(count = number_of_entries.clamp(0, k_maximum_playlist_entries as i32))]
    #[bw(assert(entry.len() <= k_maximum_playlist_entries, "a playlist holds at most {} entries", k_maximum_playlist_entries))]
    #[brw(pad_size_to = k_maximum_playlist_entries * k_game_variant_playlist_entry_size)]
    pub entry: Vec<s_game_variant_playlist_entry>,
}
