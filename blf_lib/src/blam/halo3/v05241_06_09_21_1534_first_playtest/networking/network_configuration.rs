use binrw::{BinRead, BinWrite};
use serde::{Deserialize, Serialize};
use blf_lib::types::array::StaticArray;
use blf_lib::types::bool::Bool;
use blf_lib::types::numbers::Float32;
use blf_lib_derive::TestSize;
use crate::blf::chunks::halo3::v06481_06_11_17_1330_alpha_release::s_blf_chunk_network_configuration::{
    s_data_mine_configuration, s_delivery_configuration, s_experience_configuration, s_griefer_configuration,
    s_logic_session_tracker_configuration, s_network_memory_configuration, s_observer_configuration,
    s_replication_configuration, s_session_configuration, s_session_interface_configuration,
    s_simulation_control_relevance, s_simulation_entity_configuration, s_simulation_event_configuration,
    s_simulation_netdebug_configuration, s_simulation_position_relevance, s_simulation_shared_configuration,
    s_simulation_view_configuration, s_simulation_warping_configuration, s_simulation_zoom_relevance,
    s_transport_configuration, s_user_interface, s_voice_configuration,
};

/// The version `network_configuration.dat` must carry.
pub const k_network_configuration_file_version: u32 = 48;
/// `sizeof(s_network_configuration)`, header included: the file is not compressed and must be exactly this size.
pub const k_network_configuration_file_size: usize = 0x1168;

// The layout falls between those of Halo 2 and the alpha (06481), and the names come from the two.
// Its size, types and values were checked against the defaults the game builds for itself.
// Unknown fields are named for their offset in the file.

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_bandwidth_configuration {
    pub bandwidth_outlier_discard_fraction: Float32,
    pub bandwidth_minimum_measurement_count: i32,
    pub bandwidth_safety_margin_bps: i32,
    pub bandwidth_minimum_known_good_bps: i32,
    pub bandwidth_tracking_minimum_duration_msec: i32,
    pub bandwidth_tracking_maximum_satiation: Float32,
    pub bandwidth_dispute_minimum_count: i32,
    pub bandwidth_dispute_threshold_bps: i32,
    pub bandwidth_dispute_increase_bps: i32,
    pub handoff_bandwidth_weight: Float32,
    pub handoff_latency_weight: Float32,
    pub handoff_latency_exponent: Float32,
    pub upstream_bandwidth_requirement_bps: StaticArray<i32, 17>,
    pub upstream_bandwidth_desired_bps: StaticArray<i32, 17>,
    pub minimum_player_restricted_count: i32,
    pub minimum_host_upstream_bandwidth_bps: i32,
    pub minimum_host_downstream_bandwidth_bps: i32,
    pub minimum_host_delegation_advantage_bps: i32,
    pub good_host_upstream_bandwidth_bps: i32,
    pub good_host_downstream_bandwidth_bps: i32,
    pub minimum_voice_repeater_upstream_bandwidth_bps: i32,
    pub minimum_voice_repeater_downstream_bandwidth_bps: i32,
    pub out_of_game_voice_minimum_bandwidth_bps: i32,
    pub out_of_game_voice_channel_bandwidth_bps: StaticArray<i32, 17>,
    pub in_game_voice_minimum_bandwidth_bps: i32,
    pub in_game_voice_channel_bandwidth_bps: StaticArray<i32, 17>,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_life_cycle_handler_joining_configuration {
    pub network_session_migration_wait_timeout_msec: i32,
    pub network_session_migration_disband_timeout_msec: i32,
    pub join_remote_squad_player_reservation_timeout_msec: i32,
    pub request_migration_start_retry_interval_msec: i32,
    pub request_migration_abort_retry_interval_msec: i32,
    pub joining_search_qos_bps: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_life_cycle_handler_matchmaking_configuration {
    #[brw(pad_after = 3)]
    pub perform_nat_check: Bool,
    /// The chance, from 0 to 1, of a squad taking matchmaking role 1 whatever its size.
    pub unknown1a0: Float32,
    /// The share of a full game's players a squad can lack and still count as full when it picks its role.
    pub unknown1a4: Float32,
    /// How long, in milliseconds, a squad looks for a match before giving up, but the game never does.
    pub unknown1a8: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_life_cycle_configuration {
    pub joining: s_life_cycle_handler_joining_configuration,
    #[brw(pad_after = 4)]
    pub matchmaking: s_life_cycle_handler_matchmaking_configuration,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_logic_matchmaking_seeker_configuration {
    pub unknown1c8: i32,
    pub ping_desirability_bonus: StaticArray<i32, 10>,
    pub initial_minimum_suitable_desirability: i32,
    pub final_minimum_suitable_desirability: i32,
    pub average_skill_range_for_desirability_bonus: i32,
    pub maximum_average_skill_desirability_bonus: i32,
    pub minimum_average_skill_desirability_bonus: i32,
    pub language_desirability_bonus: StaticArray<StaticArray<i32, 9>, 9>,
    pub needed_party_size_desirability_bonus: i32,
    #[brw(pad_after = 4)]
    pub maximum_wait_time_for_desirability_bonus: i32,
    pub wait_time_desirability_bonus_factor: f64,
    pub good_host_desirability_bonus: i32,
    pub online_search_maximum_results: i32,
    #[brw(pad_after = 4)]
    pub minimum_qos_complete_count: i32,
    pub minimum_qos_complete_fraction: f64,
    pub unknown378: i32,
    pub session_search_wait_time_ms: i32,
    pub failed_session_search_wait_time_ms: i32,
    pub unknown384: i32,
    #[brw(pad_after = 4)]
    pub final_session_search_query_minimum_time_ms: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_logic_group_session_configuration {
    pub reservation_timeout_msec: i32,
    pub wait_time_suitability_maximum: i32,
    pub wait_time_suitability_scale: i32,
    pub preferred_squad_size_suitability_bonus: i32,
    pub skill_difference_suitability_penalty: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_logic_leaderboard_configuration {
    pub consecutive_failed_download_threshold: i32,
    pub milliseconds_between_failed_downloads: i32,
    pub milliseconds_between_consecutive_failed_downloads: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_matchmaking_advertisement_configuration {
    pub advertisement_creation_retry_interval_msec: i32,
    pub matchmaking_advertisement_update_interval_msec: i32,
    pub qos_listener_update_interval_msec: i32,
    pub out_of_game_qos_reply_bandwidth_bps: i32,
    pub in_game_qos_reply_bandwidth_bps: i32,
    pub disabled_qos_reply_bandwidth_bps: i32,
    pub unknown3d8: i32,
    pub unknown3dc: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_logic_configuration {
    pub session_tracker: s_logic_session_tracker_configuration,
    pub seeker: s_logic_matchmaking_seeker_configuration,
    pub group_session: s_logic_group_session_configuration,
    pub leaderboard: s_logic_leaderboard_configuration,
    pub session_interface: s_session_interface_configuration,
    pub matchmaking_advertisement: s_matchmaking_advertisement_configuration,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_simulation_world_configuration {
    pub maximum_catchup_views: i32,
    pub join_timeout: i32,
    pub establishing_view_timeout: i32,
    pub join_progress_fraction_threshold: Float32,
    pub maximum_catchup_attempts: i32,
    pub catchup_failure_timeout: i32,
    pub client_join_failure_count: i32,
    pub client_activation_failure_timeout: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_simulation_configuration {
    pub zoom_relevance: s_simulation_zoom_relevance,
    pub control_relevance: s_simulation_control_relevance,
    pub position_relevance: s_simulation_position_relevance,
    pub netdebug: s_simulation_netdebug_configuration,
    pub view: s_simulation_view_configuration,
    pub shared: s_simulation_shared_configuration,
    pub world: s_simulation_world_configuration,
    pub events: StaticArray<s_simulation_event_configuration, 32>,
    pub entities: StaticArray<s_simulation_entity_configuration, 21>,
    pub warping: s_simulation_warping_configuration,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(big)]
pub struct s_clan_configuration {
    pub clan_data_refresh_time_seconds: i32,
    pub clan_member_list_refresh_time_seconds: i32,
}

/// The payload: in the game this also inherits the storage file header.
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite, TestSize)]
#[brw(big)]
#[Size(0x1158)]
pub struct s_network_configuration {
    /// Never read. An hour each, and where the alpha keeps the intervals between its downloads.
    pub unknown10: StaticArray<i32, 3>,
    pub bandwidth: s_bandwidth_configuration,
    pub life_cycle: s_life_cycle_configuration,
    pub logic: s_logic_configuration,
    pub simulation: s_simulation_configuration,
    pub replication: s_replication_configuration,
    pub session: s_session_configuration,
    pub observer: s_observer_configuration,
    pub delivery: s_delivery_configuration,
    pub transport: s_transport_configuration,
    pub voice: s_voice_configuration,
    pub data_mine: s_data_mine_configuration,
    pub griefer_config: s_griefer_configuration,
    pub memory: s_network_memory_configuration,
    pub clan: s_clan_configuration,
    pub user_interface: s_user_interface,
    pub experience_configuration: s_experience_configuration,
}
