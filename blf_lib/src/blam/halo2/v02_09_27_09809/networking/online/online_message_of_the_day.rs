use binrw::binrw;
use serde::{Deserialize, Serialize};
use blf_lib::types::string::StaticWcharString;
use blf_lib_derive::TestSize;
use crate::blam::halo2::v02_09_27_09809::cseries::language::s_language_table;

pub const k_maximum_match_faq_messages: usize = 32;
/// Characters in a message, counting the terminator.
pub const k_message_of_the_day_length: usize = 256;

/// The version `message_of_the_day.dat` must carry.
pub const k_message_of_the_day_file_version: u32 = 1;
/// `k_motd_download_buffer_max_size`: the largest `message_of_the_day.dat` the game will download.
pub const k_motd_download_buffer_max_size: usize = 0x8000;
pub const k_message_of_the_day_size: usize = 0x25224;

pub type s_single_message_of_the_day = StaticWcharString<k_message_of_the_day_length>;
pub type s_single_match_faq_message = StaticWcharString<k_message_of_the_day_length>;

/// The tips the game shows, one at random, while it searches for a match.
#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x4004)]
#[serde(transparent)]
pub struct s_match_faq_messages {
    #[br(temp)]
    #[bw(try_calc = i32::try_from(messages.len()))]
    count: i32,
    #[br(count = count.clamp(0, k_maximum_match_faq_messages as i32))]
    #[bw(assert(messages.len() <= k_maximum_match_faq_messages, "at most {} matchmaking tips fit", k_maximum_match_faq_messages))]
    #[brw(pad_size_to = k_maximum_match_faq_messages * k_message_of_the_day_length * 2)]
    pub messages: Vec<s_single_match_faq_message>,
}

/// The payload of `message_of_the_day.dat`, before compression.
#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x25224)]
pub struct s_message_of_the_day {
    pub motd: s_language_table<s_single_message_of_the_day>,
    pub faq: s_language_table<s_match_faq_messages>,
}
