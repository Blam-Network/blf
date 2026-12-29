use binrw::{binrw, BinRead, BinWrite};
use serde::{Deserialize, Serialize};
use blf_lib::types::array::StaticArray;
use blf_lib::types::bool::Bool;
use blf_lib::types::string::StaticString;
use blf_lib_derive::TestSize;
use crate::blam::halo2::v02_09_27_09809::cseries::language::s_language_table;
use crate::blam::halo2::v02_09_27_09809::saved_games::playlist::s_game_variant_playlist;

pub const k_maximum_hoppers: usize = 16;
pub const k_hopper_maximum_name_length: usize = 16;
pub const k_hopper_description_length: usize = 128;
pub const k_maximum_players: i32 = 16;
pub const k_maximum_player_skill_level: i32 = 127;
pub const k_hopper_timeout_never: i32 = 0x7fffffff;
pub const k_maximum_leaderboard_identifier: u32 = 100;

/// The version `multiplayer_hopper.dat` must carry.
pub const k_multiplayer_hopper_file_version: u32 = 4;
/// `k_download_buffer_max_size`: the largest `multiplayer_hopper.dat` the game will download.
pub const k_multiplayer_hopper_file_download_buffer_max_size: usize = 0x20000;
pub const k_multiplayer_game_config_size: usize = 0x162CC0;

#[derive(Default, PartialEq, Eq, Debug, Clone, Copy, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(repr = i32)]
pub enum e_hopper_type {
    /// An unused hopper slot.
    #[default]
    none = 0,
    unranked_ffa = 1,
    ranked_ffa = 2,
    unranked_teams = 3,
    ranked_teams = 4,
    clan = 5,
}

#[derive(Default, PartialEq, Eq, Debug, Clone, Copy, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(repr = i32)]
pub enum e_hopper_status {
    #[default]
    none = 0,
    ok = 1,
    missing_content = 2,
    invalid = 3,
}

/// Who may play a hopper; the roles are the ones `bungienet_user.dat` hands out.
#[derive(Default, PartialEq, Eq, Debug, Clone, Copy, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(repr = i32)]
pub enum e_bungienet_user {
    #[default]
    unknown = 0,
    none = 1,
    cheater = 4,
    super_user = 7,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_ffa_hopper_configuration {
    pub minimum_player_count: i32,
    pub maximum_player_count: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_ranked_teams_hopper_configuration {
    pub team_count: i32,
    pub minimum_team_size: i32,
    pub maximum_team_size: i32,
    pub maximum_team_imbalance: i32,
    pub minimum_squad_size: i32,
    pub maximum_squad_size: i32,
    #[brw(pad_after = 3)]
    pub enable_big_squad_restrictions: Bool,
    pub minimum_big_squad_size: i32,
    pub maximum_big_squad_size: i32,
    pub maximum_big_squad_imbalance: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_unranked_teams_hopper_configuration {
    pub team_count: i32,
    pub minimum_team_size: i32,
    pub maximum_team_size: i32,
    #[brw(pad_after = 3)]
    pub balance_teams: Bool,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_clan_hopper_configuration {
    pub team_count: i32,
    pub minimum_team_size: i32,
    pub maximum_team_size: i32,
    pub maximum_team_imbalance: i32,
}

pub const k_hopper_type_configuration_size: usize = 0x28;

/// The union at the end of `c_hopper_configuration`; the hopper type says which member is in use.
#[derive(PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
#[br(import(hopper_type: e_hopper_type))]
pub enum s_hopper_type_configuration {
    #[br(pre_assert(hopper_type == e_hopper_type::unranked_ffa || hopper_type == e_hopper_type::ranked_ffa))]
    ffa(#[brw(pad_size_to = k_hopper_type_configuration_size)] s_ffa_hopper_configuration),
    #[br(pre_assert(hopper_type == e_hopper_type::ranked_teams))]
    ranked_teams(#[brw(pad_size_to = k_hopper_type_configuration_size)] s_ranked_teams_hopper_configuration),
    #[br(pre_assert(hopper_type == e_hopper_type::unranked_teams))]
    unranked_teams(#[brw(pad_size_to = k_hopper_type_configuration_size)] s_unranked_teams_hopper_configuration),
    #[br(pre_assert(hopper_type == e_hopper_type::clan))]
    clan(#[brw(pad_size_to = k_hopper_type_configuration_size)] s_clan_hopper_configuration),
    none(StaticArray<i32, 10>),
}

impl Default for s_hopper_type_configuration {
    fn default() -> Self {
        s_hopper_type_configuration::none(StaticArray::default())
    }
}

#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x614)]
pub struct c_hopper_configuration {
    pub m_hopper_type: e_hopper_type,
    /// The game works this out for itself once it has the file.
    #[serde(default)]
    pub m_status: e_hopper_status,
    /// 1 to 100. The weekly and monthly leaderboards are this plus 32 and plus 64.
    pub m_leaderboard_identifier: u32,
    pub m_name: s_language_table<StaticString<k_hopper_maximum_name_length>>,
    pub m_description: s_language_table<StaticString<k_hopper_description_length>>,
    /// For each skill level, the highest skill level it may be matched against.
    pub m_maximum_match_skill_levels: StaticArray<i8, 128>,
    pub m_give_up_timeout_msec: i32,
    pub m_maximum_game_start_timeout_msec: i32,
    /// Indexed by player count minus one.
    pub m_game_start_timeouts: StaticArray<i32, 16>,
    pub m_bungienet_user_restriction_level: e_bungienet_user,
    #[brw(pad_after = 3)]
    pub m_hopper_visible_for_non_bungienet_users: Bool,
    #[br(args(m_hopper_type))]
    pub m_configuration: s_hopper_type_configuration,
}

impl c_hopper_configuration {
    /// Whether the game treats this slot as a hopper at all; a slot that fails is skipped.
    pub fn is_valid(&self) -> bool {
        self.is_universal_valid() && match (&self.m_hopper_type, &self.m_configuration) {
            (e_hopper_type::unranked_ffa | e_hopper_type::ranked_ffa, s_hopper_type_configuration::ffa(ffa)) => {
                ffa.minimum_player_count >= 1
                    && ffa.maximum_player_count <= k_maximum_players
                    && ffa.minimum_player_count <= ffa.maximum_player_count
            }
            (e_hopper_type::ranked_teams, s_hopper_type_configuration::ranked_teams(teams)) => {
                teams.team_count > 1 && teams.team_count <= k_maximum_players
                    && teams.minimum_team_size > 1
                    && teams.maximum_team_size <= k_maximum_players / teams.team_count
                    && teams.minimum_team_size <= teams.maximum_team_size
                    && teams.minimum_squad_size > 0
                    && teams.maximum_squad_size <= teams.maximum_team_size
                    && teams.minimum_squad_size <= teams.maximum_squad_size
                    && teams.maximum_team_imbalance >= 0
                    && teams.maximum_team_imbalance <= teams.maximum_team_size - teams.minimum_team_size
            }
            (e_hopper_type::unranked_teams, s_hopper_type_configuration::unranked_teams(teams)) => {
                teams.team_count > 1 && teams.team_count <= k_maximum_players
                    && teams.minimum_team_size >= 1
                    && teams.maximum_team_size <= k_maximum_players / teams.team_count
                    && teams.minimum_team_size <= teams.maximum_team_size
            }
            (e_hopper_type::clan, s_hopper_type_configuration::clan(clan)) => {
                clan.team_count > 1 && clan.team_count <= k_maximum_players
                    && clan.minimum_team_size >= 1
                    && clan.maximum_team_size <= k_maximum_players / clan.team_count
                    && clan.minimum_team_size <= clan.maximum_team_size
            }
            _ => false,
        }
    }

    fn is_universal_valid(&self) -> bool {
        self.m_hopper_type != e_hopper_type::none
            && self.m_leaderboard_identifier > 0
            && self.m_leaderboard_identifier <= k_maximum_leaderboard_identifier
            && self.m_maximum_match_skill_levels.get().iter().enumerate().all(|(skill_level, maximum)| {
                *maximum as i32 >= skill_level as i32 && *maximum as i32 <= k_maximum_player_skill_level
            })
    }
}

/// The payload of `multiplayer_hopper.dat`, before compression.
#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x162CC0)]
pub struct s_multiplayer_game_config {
    pub hopper_configurations: StaticArray<c_hopper_configuration, k_maximum_hoppers>,
    pub playlists: StaticArray<s_game_variant_playlist, k_maximum_hoppers>,
}
