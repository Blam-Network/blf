use binrw::{BinRead, BinWrite};
use serde::{Deserialize, Serialize};
use blf_lib::types::array::StaticArray;
use blf_lib::types::bool::Bool;
use blf_lib_derive::TestSize;

/// The version `network_configuration.dat` must carry.
pub const k_network_configuration_file_version: u32 = 41;
/// `sizeof(s_network_configuration)`, header included: the file is not compressed and must be exactly this size.
pub const k_network_configuration_file_size: usize = 0x17D8;

// What follows mirrors networking/network_configuration.h field for field.
// `s_network_configuration` is the payload: in the game it also inherits the storage file header.

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_bandwidth_configuration {
    pub bandwidth_outlier_discard_fraction: f32,
    pub bandwidth_minimum_measurement_count: i32,
    pub bandwidth_safety_margin_bps: i32,
    pub bandwidth_minimum_known_good_bps: i32,
    pub bandwidth_tracking_minimum_duration_msec: i32,
    pub bandwidth_tracking_maximum_satiation: f32,
    pub bandwidth_dispute_minimum_count: i32,
    pub bandwidth_dispute_threshold_bps: i32,
    pub bandwidth_dispute_increase_bps: i32,
    pub handoff_bandwidth_weight: f32,
    pub handoff_latency_weight: f32,
    pub handoff_latency_exponent: f32,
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
#[brw(little)]
pub struct s_life_cycle_handler_joining_configuration {
    pub network_session_migration_wait_timeout_msec: i32,
    pub network_session_migration_disband_timeout_msec: i32,
    pub join_remote_squad_player_reservation_timeout_msec: i32,
    pub request_migration_start_retry_interval_msec: i32,
    pub request_migration_abort_retry_interval_msec: i32,
    pub joining_search_qos_bps: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_life_cycle_handler_matchmaking_configuration {
    pub waiting_timeout_msec: i32,
    pub gather_timeout_random_range_msec: i32,
    pub search_timeout_msec: i32,
    pub search_timeout_random_range_msec: i32,
    pub join_request_count_threshold: i32,
    pub join_request_wait_seconds: i32,
    pub disbanding_timeout_msec: i32,
    #[brw(pad_after = 3)]
    pub perform_nat_check: Bool,
    pub strict_nat_search_limit: i32,
    pub initial_gather_chance_percent: StaticArray<i32, 16>,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_life_cycle_configuration {
    pub joining: s_life_cycle_handler_joining_configuration,
    #[brw(pad_after = 4)]
    pub matchmaking: s_life_cycle_handler_matchmaking_configuration,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_logic_matchmaking_seeker_configuration {
    pub unsuitable_session_cache_count: i32,
    pub unknown4: i32,
    pub ping_desirability_bonus: StaticArray<i32, 10>,
    pub initial_minimum_suitable_desirability: i32,
    pub final_minimum_suitable_desirability: i32,
    pub average_skill_range_for_desirability_bonus: i32,
    pub maximum_average_skill_desirability_bonus: i32,
    pub minimum_average_skill_desirability_bonus: i32,
    pub language_desirability_bonus: StaticArray<StaticArray<i32, 9>, 9>,
    pub needed_party_size_desirability_bonus: i32,
    pub maximum_wait_time_for_desirability_bonus: i32,
    pub wait_time_desirability_bonus_factor: f64,
    pub good_host_desirability_bonus: i32,
    pub full_qos_timeout_msec: i32,
    pub qos_bps: i32,
    pub default_qos_refresh_interval_msec: i32,
    pub unknown1a8: i32,
    pub unknown1ac: i32,
    pub online_search_maximum_results: i32,
    pub qos_receive_timeout_msec: i32,
    #[brw(pad_after = 4)]
    pub minimum_qos_complete_count: i32,
    pub minimum_qos_complete_fraction: f64,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_logic_group_session_configuration {
    pub reservation_timeout_msec: i32,
    pub wait_time_suitability_maximum: i32,
    pub wait_time_suitability_scale: i32,
    pub preferred_squad_size_suitability_bonus: i32,
    pub skill_difference_suitability_penalty: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_logic_leaderboard_configuration {
    pub arbitration_duration_seconds: i32,
    pub win_experience_delta: StaticArray<i16, 255>,
    pub loss_experience_delta: StaticArray<i16, 255>,
    pub experience_threshold: StaticArray<i32, 128>,
    pub loss_multiplier_percentage: StaticArray<u8, 128>,
    pub win_multiplier_percentage: StaticArray<u8, 128>,
    pub loss_experience_bonus: StaticArray<i16, 128>,
    pub win_experience_bonus: StaticArray<i16, 128>,
    pub stats_refresh_interval_msec: i32,
    pub maximum_experience_delta: i32,
    pub minimum_experience_delta: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_logic_configuration {
    pub seeker: s_logic_matchmaking_seeker_configuration,
    pub group_session: s_logic_group_session_configuration,
    pub leaderboard: s_logic_leaderboard_configuration,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_session_interface_configuration {
    pub peer_properties_interval_msec: i32,
    pub user_addition_interval_msec: i32,
    pub user_removal_interval_msec: i32,
    pub user_properties_interval_msec: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_matchmaking_advertisement_configuration {
    pub advertisement_creation_retry_interval_msec: i32,
    pub matchmaking_advertisement_update_interval_msec: i32,
    pub qos_listener_update_interval_msec: i32,
    pub matchmaking_qos_reply_bandwidth_bps: i32,
    pub gateway_out_of_game_qos_reply_bandwidth_bps: i32,
    pub gateway_in_game_qos_reply_bandwidth_bps: i32,
    pub qos_disabled_reply_bandwidth_bps: i32,
    pub unknown1c: StaticArray<u8, 4>,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_zoom_relevance {
    pub zoom_0_tolerance: f32,
    pub zoom_1_tolerance: f32,
    pub zoom_0_relevance_bonus: f32,
    pub zoom_1_relevance_bonus: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_control_relevance {
    pub zero_relevance_distance: f32,
    pub max_relevance: f32,
    pub min_relevance: f32,
    pub min_period: i32,
    pub max_period: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_position_relevance {
    pub distance_to_player_threshold: f32,
    pub aiming_vector_high_tolerance: f32,
    pub aiming_vector_medium_tolerance: f32,
    pub distance_to_player_medium_tolerance: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_netdebug_configuration {
    pub bar_maximum_count: i32,
    pub axis_bounds: StaticArray<StaticArray<i32, 2>, 4>,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_view_configuration {
    pub game_results_update_interval_msec: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_shared_configuration {
    pub action_persist_time: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_world_configuration {
    pub maximum_catchup_views: i32,
    pub join_timeout: i32,
    pub establishing_view_timeout: i32,
    pub join_progress_fraction_threshold: f32,
    pub maximum_catchup_attempts: i32,
    pub catchup_failure_timeout: i32,
    pub client_join_failure_count: i32,
    pub client_activation_failure_timeout: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_event_configuration {
    pub constant_priority: f32,
    pub cancel_timer_milliseconds: i32,
    pub zero_relevance_distance: f32,
    pub minimum_priority: f32,
    pub maximum_priority: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_entity_creation_configuration {
    pub constant_priority: f32,
    pub creation_zero_relevance_distance: f32,
    pub creation_minimum_priority: f32,
    pub creation_maximum_priority: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_entity_update_configuration {
    pub constant_priority: f32,
    pub zero_relevance_distance: f32,
    pub minimum_relevance: f32,
    pub maximum_relevance: f32,
    pub minimum_period: i32,
    pub maximum_period: i32,
    pub normal_minimum_priority: f32,
    pub normal_maximum_priority: f32,
    pub delayed_time_threshold: i32,
    pub delayed_minimum_priority: f32,
    pub delayed_maximum_priority: f32,
    pub maximum_priority: f32,
    pub player_priority: f32,
    pub dead_priority: f32,
    pub in_motion_by_unit: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_entity_configuration {
    pub creation_configuration: s_simulation_entity_creation_configuration,
    pub update_configuration: s_simulation_entity_update_configuration,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_simulation_configuration {
    pub zoom_relevance: s_simulation_zoom_relevance,
    pub control_relevance: s_simulation_control_relevance,
    pub position_relevance: s_simulation_position_relevance,
    pub netdebug: s_simulation_netdebug_configuration,
    pub view: s_simulation_view_configuration,
    pub shared: s_simulation_shared_configuration,
    pub world: s_simulation_world_configuration,
    pub events: StaticArray<s_simulation_event_configuration, 26>,
    pub entities: StaticArray<s_simulation_entity_configuration, 17>,
    pub object_predicted_accept_tolerance: f32,
    pub object_corrective_accept_tolerance: f32,
    pub vehicle_predicted_accept_tolerance: f32,
    pub vehicle_corrective_accept_tolerance: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_event_manager_view_configuration {
    pub replication_event_maximum_blocked_time: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_replication_control_view {
    pub base_non_player_motion_priority: f32,
    pub max_priority_threshold: i32,
    pub max_priority: f32,
    pub medium_priority_base: f32,
    pub medium_priority_relevance_scale: f32,
    pub min_priority_base: f32,
    pub min_priority_relevance_scale: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_replication_configuration {
    pub event_manager_view: s_event_manager_view_configuration,
    pub replication_control_view: s_replication_control_view,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_session_configuration {
    pub join_request_interval_msec: i32,
    pub join_secure_connection_timeout_msec: i32,
    pub join_initial_update_timeout_msec: i32,
    pub join_abort_interval_msec: i32,
    pub join_abort_timeout_msec: i32,
    pub host_rejoin_accept_timeout_msec: i32,
    pub leave_timeout_msec: i32,
    pub leave_request_interval_msec: i32,
    pub host_handoff_initiate_timeout_msec: i32,
    pub host_handoff_connectivity_wait_msec: i32,
    pub host_handoff_selection_delay_msec: i32,
    pub host_handoff_selection_timeout_msec: i32,
    pub host_transition_timeout_msec: i32,
    pub host_reestablish_timeout_msec: i32,
    pub election_failsafe_timeout_msec: i32,
    pub election_peer_timeout_msec: i32,
    pub election_ignore_dissension_msec: i32,
    pub guaranteed_election_send_interval_msec: i32,
    pub time_synchronization_interval_msec: i32,
    pub time_synchronization_retry_msec: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_observer_configuration {
    pub secure_connect_attempts: i32,
    pub secure_connect_intervals: StaticArray<i32, 8>,
    pub connect_attempts: i32,
    pub connect_intervals: StaticArray<i32, 8>,
    pub non_simulation_reconnect_attempts: i32,
    pub non_simulation_reconnect_intervals: StaticArray<i32, 8>,
    pub death_recovery_time: i32,
    pub heartbeat_send_timeout: i32,
    pub connection_active_send_timeout: i32,
    pub connection_alive_send_timeout: i32,
    pub connection_alive_receive_timeout: i32,
    pub connection_drop_minimum_active_time: i32,
    pub connection_drop_receive_timeout: i32,
    pub minimum_undesired_connection_timeout_msec: i32,
    pub maximum_undesired_connection_timeout_msec: i32,
    pub safety_window_threshold: f32,
    pub safety_packet_interval: f32,
    pub safety_packet_maximum_interval: f32,
    pub packet_rate_multiplier_count: i32,
    pub packet_rate_multipliers: StaticArray<f32, 16>,
    pub packet_window_minimum_bytes: i32,
    pub voice_fraction_authority: f32,
    pub voice_fraction_client: f32,
    pub voice_fraction_non_simulation: f32,
    pub voice_maximum_packet_rate: f32,
    pub voice_receive_fast_acknowledge_time: i32,
    pub bandwidth_interval: i32,
    pub loss_detection_window_size: i32,
    pub flood_max_aperture_msec: i32,
    pub flood_packet_fraction: f32,
    pub desired_payload_bytes_out_of_game: i32,
    pub desired_payload_bytes_simulation: i32,
    pub desired_minimum_packet_rate_multiplier: f32,
    pub minimum_bandwidth_bps: i32,
    pub bandwidth_adjust_interval: i32,
    pub bandwidth_flood_channel_fraction: f32,
    pub bandwidth_flood_check_threshold: i32,
    pub bandwidth_flood_backoff_kbps: i32,
    pub bandwidth_flood_backoff_repeat_interval: i32,
    pub bandwidth_clear_check_threshold: i32,
    pub bandwidth_check_threshold_maximum: i32,
    pub bandwidth_initial_backoff_kbps: i32,
    pub bandwidth_known_good_minimum_kbps: i32,
    pub bandwidth_increment_known_bad_threshold_kbps: i32,
    pub bandwidth_increment_kbps: i32,
    #[brw(pad_after = 3)]
    pub generate_stream_events: Bool,
    pub observer_stream_expansion_interval_msec: i32,
    pub stream_minimum_bps: i32,
    pub stream_maximum_bps: i32,
    pub stream_initial_startup_msec: i32,
    pub stream_initial_bps: i32,
    pub stream_initial_total_bps_unreliable: i32,
    pub stream_initial_total_bps_reliable: i32,
    pub stream_initial_minimum_bps_per_stream: i32,
    pub stream_rtt_noise_msec: i32,
    pub stream_minimum_rtt_msec: i32,
    pub stream_rtt_average_gain_bits: i32,
    pub stream_loss_window_size: i32,
    pub stream_loss_throttle_fraction: f32,
    pub stream_throttle_rtt_multiplier: i32,
    pub stream_throttle_reduce_multiplier: f32,
    pub stream_throttle_cookie_event_count: i32,
    pub stream_throttle_cookie_backoff_threshold: i32,
    pub stream_bandwidth_step_bps: i32,
    pub stream_bandwidth_step_max_fraction: f32,
    pub stream_bandwidth_backoff_bps: i32,
    pub stream_bandwidth_backoff_max_fraction: f32,
    pub stream_period_maximum_msec: i32,
    pub stream_growth_period_minimum_msec: i32,
    pub stream_throughput_recording_period_minimum_msec: i32,
    pub stream_throughput_satiated_bandwidth_bps: i32,
    pub stream_throughput_satiated_stream_fraction: f32,
    pub stream_satiation_timeout_msec: i32,
    pub stream_congestion_bandwidth_average_gain_bits: i32,
    pub stream_congestion_offender_bandwidth_increment_bps: i32,
    pub stream_congestion_offender_timeout_msec: i32,
    pub stream_growth_maximum_count: i32,
    pub stream_growth_maximum_fraction: f32,
    pub stream_growth_desire_maximum: f32,
    pub stream_growth_desire_delay_multiplier: i32,
    pub stream_growth_desire_penalty_bandwidth_multiplier: f32,
    pub stream_growth_out_of_game_maximum_rtt_increase_msec: i32,
    pub stream_growth_simulation_maximum_rtt_increase_msec: i32,
    pub stream_non_growth_simulation_maximum_rtt_increase_msec: i32,
    pub stream_growth_backoff_rtt_event_threshold: i32,
    pub stream_growth_incremental_rtt_event_threshold: i32,
    pub stream_growth_incremental_rtt_increase_msec: i32,
    pub stream_cautious_expansion_limited_periods_count: i32,
    pub stream_cautious_expansion_instability_timeout_msec: i32,
    pub unknown1f4: i32,
    pub unknown1f8: i32,
    pub unknown1fc: f32,
    pub unknown200: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_channel_configuration {
    pub connect_request_interval_msec: i32,
    pub connect_request_count: i32,
    pub connect_request_timeout_msec: i32,
    pub establish_timeout_msec: i32,
    pub packet_statistics_interval: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_connection_configuration {
    pub sequence_advance_rate: i32,
    pub discard_ancient_reply_sequence_threshold: i32,
    pub packet_skipped_outoforder_threshold: i32,
    pub retain_lost_packets_msec: i32,
    pub latency_average_gain_bits: i32,
    pub latency_deviation_gain_bits: i32,
    pub timeout_deviations: i32,
    pub timeout_minimum_tolerance_msec: i32,
    pub timeout_minimum_msec: i32,
    pub initial_latency_minimum_msec: i32,
    pub initial_latency_average_msec: i32,
    pub initial_latency_deviation_msec: i32,
    pub initial_timeout_msec: i32,
    pub backoff_increment_msec: i32,
    pub backoff_max_msec: i32,
    pub backoff_decrement_msec: i32,
    pub bandwidth_warning_latency_multiplier: f32,
    pub bandwidth_warning_latency_minimum_increase: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_delivery_configuration {
    pub channel: s_channel_configuration,
    pub connection: s_connection_configuration,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_transport_configuration {
    pub address_resolution_timeout_msec: i32,
    pub qos_probe_count: StaticArray<i32, 2>,
    pub qos_probe_bps: StaticArray<i32, 2>,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_voice_configuration {
    pub push_to_talk_inactivity_threshold_seconds: f32,
    pub maximum_push_to_talk_time_seconds: f32,
    #[brw(pad_after = 3)]
    pub clients_can_be_preferred_consumers_of_voice_repeater: Bool,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_data_mine_configuration {
    pub ui_upload_record_threshold: i32,
    pub ui_upload_time_threshold: i32,
    #[brw(pad_after = 3)]
    pub record_uploads_prevent_game_from_starting: Bool,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_griefer_configuration {
    pub betrayal_decrement_time: u32,
    pub eject_decrement_time: u32,
    pub betrayal_cutoff: f32,
    pub ejection_cutoff: i32,
    pub friendly_assist_amount: f32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_network_memory_configuration {
    pub network_heap_large_size: i32,
    pub network_heap_small_size: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_clan_configuration {
    pub clan_data_refresh_time_seconds: i32,
    pub clan_member_list_refresh_time_seconds: i32,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite, TestSize)]
#[brw(little)]
#[Size(0x17C8)]
pub struct s_network_configuration {
    pub bandwidth: s_bandwidth_configuration,
    pub life_cycle: s_life_cycle_configuration,
    pub logic: s_logic_configuration,
    pub session_interface: s_session_interface_configuration,
    pub matchmaking_advertisement: s_matchmaking_advertisement_configuration,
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
    pub unknown17d4: Bool,
    #[brw(pad_after = 2)]
    pub unknown17d5: Bool,
}
