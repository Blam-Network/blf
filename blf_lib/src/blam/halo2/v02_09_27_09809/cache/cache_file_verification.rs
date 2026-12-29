use binrw::binrw;
use serde::{Deserialize, Serialize};
use blf_lib::types::string::StaticString;
use blf_lib_derive::TestSize;
use crate::blam::halo2::v02_09_27_09809::memory::secure_signature::s_secure_signature;

pub const k_scenario_verification_name_length: usize = 260;
pub const k_maximum_online_scenario_signatures: usize = 20;

#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x118)]
pub struct s_scenario_signature {
    pub scenario_name: StaticString<k_scenario_verification_name_length>,
    pub signature: s_secure_signature,
}

/// The payload of `online_signatures.dat`: map signatures that add to, and take precedence over,
/// the ones built into the game.
#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x15E4)]
#[serde(transparent)]
pub struct s_online_scenario_signatures {
    #[br(temp)]
    #[bw(try_calc = i32::try_from(scenarios.len()))]
    count: i32,
    #[br(count = count.clamp(0, k_maximum_online_scenario_signatures as i32))]
    #[bw(assert(scenarios.len() <= k_maximum_online_scenario_signatures, "at most {} scenario signatures fit", k_maximum_online_scenario_signatures))]
    #[brw(pad_size_to = k_maximum_online_scenario_signatures * 0x118)]
    pub scenarios: Vec<s_scenario_signature>,
}
