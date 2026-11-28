import { CFieldType, c } from "@craftycodie/cstruct";
import type {
  BitfieldOf,
  c_bitstream_reader,
  c_bitstream_writer,
} from "../../../../bitstream/index.js";
import {
  bigBitfieldFromWords,
  bigBitfieldToWords,
  bigFlagsFromWords,
  bigFlagsToWords,
  bitfieldFromRaw,
  bitfieldToRaw,
  decodeBigBitfield,
  defaultBigBitfield,
  encodeBigBitfield,
} from "../../../../bitstream/index.js";
import { BlfError } from "../../../../error.js";
import { counted_array } from "../memory/counted_array.js";
import type { s_content_item_metadata } from "../saved_games/saved_game_files.js";
import { c_game_engine_base_variant } from "./game_engine_default.js";
import {
  e_sandbox_edit_mode_settings,
  e_sandbox_variant_flags,
} from "./game_engine_enums.js";
import { c_player_traits } from "./game_engine_player_traits.js";
import { c_game_engine_survival_variant } from "./game_engine_survival.js";
import { s_player_trait_option } from "./game_engine_traits.js";
import { s_game_engine_player_rating_parameters } from "./megalogamengine/game_engine_player_rating_parameters.js";
import {
  action_field,
  c_action,
} from "./megalogamengine/megalogamengine_actions.js";
import {
  c_condition,
  condition_field,
} from "./megalogamengine/megalogamengine_conditions.js";
import { e_megalo_widget_position } from "./megalogamengine/megalogamengine_hud_widgets.js";
import { c_object_filter } from "./megalogamengine/megalogamengine_map_objects.js";
import { c_megalogamengine_map_permissions } from "./megalogamengine/megalogamengine_map_permissions.js";
import { c_megalo_game_statistic } from "./megalogamengine/megalogamengine_statistics.js";
import { c_trigger } from "./megalogamengine/megalogamengine_trigger.js";
import {
  s_user_defined_option,
  user_defined_options_field,
} from "./megalogamengine/megalogamengine_user_defined_options.js";
import {
  s_variable_metadata_global,
  s_variable_metadata_object,
  s_variable_metadata_player,
  s_variable_metadata_team,
  variable_metadata_global_field,
  variable_metadata_object_field,
  variable_metadata_player_field,
  variable_metadata_team_field,
} from "./megalogamengine/megalogamengine_variable_metadata.js";
import { c_string_table, string_table_field } from "./string_table.js";

@c.class()
export class s_custom_game_engine_definition {
  @c.field(counted_array<c_trigger>(c_trigger, 320, "i32"), { padBefore: 4 })
  m_triggers: c_trigger[] = [];
  @c.field(counted_array<c_condition>(condition_field(), 512, "i32"), {
    padBefore: 4,
  })
  m_conditions: c_condition[] = [];
  @c.field(counted_array<c_action>(action_field(), 1024, "i32"), {
    padBefore: 4,
  })
  m_actions: c_action[] = [];
  @c.field(
    counted_array<c_megalo_game_statistic>(c_megalo_game_statistic, 4, "i32"),
    { padBefore: 4 }
  )
  m_statistics: c_megalo_game_statistic[] = [];
  @c.field(variable_metadata_global_field())
  m_global_variable_metadata = s_variable_metadata_global();
  @c.field(variable_metadata_player_field())
  m_player_variable_metadata = s_variable_metadata_player();
  @c.field(variable_metadata_object_field())
  m_object_variable_metadata = s_variable_metadata_object();
  @c.field(variable_metadata_team_field())
  m_team_variable_metadata = s_variable_metadata_team();
  @c.field(counted_array<e_megalo_widget_position>(c.u8(), 4, "i32"), {
    padBefore: 4,
  })
  m_hud_widgets: e_megalo_widget_position[] = [];
  @c.field(counted_array<c_object_filter>(c_object_filter, 16, "i32"), {
    padBefore: 4,
  })
  m_object_filters: c_object_filter[] = [];
  @c.field(c.i32())
  m_initialization_trigger_index = 0;
  @c.field(c.i32())
  m_local_initialization_trigger_index = 0;
  @c.field(c.i32())
  m_host_migration_trigger_index = 0;
  @c.field(c.i32())
  m_double_migration_trigger_index = 0;
  @c.field(c.i32())
  m_object_death_event_trigger_index = 0;
  @c.field(c.i32())
  m_local_trigger_index = 0;
  @c.field(c.i32())
  m_pregame_trigger_index = 0;
  @c.field(
    c
      .u32()
      .array(64)
      .transform(
        (words: number[]) => bigFlagsFromWords(words, 2048),
        (flags: boolean[]) => bigFlagsToWords(flags) as never
      )
  )
  m_objects_used: boolean[] = Array.from({ length: 2048 }, () => false);
  initialize(): void {
    Object.assign(this, new s_custom_game_engine_definition());
    this.m_initialization_trigger_index = -1;
    this.m_local_initialization_trigger_index = -1;
    this.m_host_migration_trigger_index = -1;
    this.m_double_migration_trigger_index = -1;
    this.m_object_death_event_trigger_index = -1;
    this.m_local_trigger_index = -1;
    this.m_pregame_trigger_index = -1;
  }
  decode(bitstream: c_bitstream_reader): void {
    const condition_count = bitstream.read_integer("condition-count", 10);
    for (let i = 0; i < condition_count; i++) {
      const condition = new c_condition();
      condition.decode(bitstream);
      this.m_conditions.push(condition);
    }
    const action_count = bitstream.read_integer("action-count", 11);
    for (let i = 0; i < action_count; i++) {
      const action = new c_action();
      action.decode(bitstream);
      this.m_actions.push(action);
    }
    const trigger_count = bitstream.read_integer("trigger-count", 9);
    for (let i = 0; i < trigger_count; i++) {
      const trigger = new c_trigger();
      trigger.decode(bitstream);
      this.m_triggers.push(trigger);
    }
    const statistic_count = bitstream.read_integer("game-statistic-count", 3);
    for (let i = 0; i < statistic_count; i++) {
      const statistic = new c_megalo_game_statistic();
      statistic.decode(bitstream);
      this.m_statistics.push(statistic);
    }
    this.m_global_variable_metadata.decode(bitstream);
    this.m_player_variable_metadata.decode(bitstream);
    this.m_object_variable_metadata.decode(bitstream);
    this.m_team_variable_metadata.decode(bitstream);
    const widget_count = bitstream.read_integer("hud-widget-count", 3);
    for (let i = 0; i < widget_count; i++) {
      this.m_hud_widgets.push(
        bitstream.read_enum("position", 4, e_megalo_widget_position)
      );
    }
    this.m_initialization_trigger_index =
      bitstream.read_integer("initial-trigger-index", 9) - 1;
    this.m_local_initialization_trigger_index =
      bitstream.read_integer("local-initialization-trigger-index", 9) - 1;
    this.m_host_migration_trigger_index =
      bitstream.read_integer("host-migration-trigger-index", 9) - 1;
    this.m_double_migration_trigger_index =
      bitstream.read_integer("double-migration-trigger-index", 9) - 1;
    this.m_object_death_event_trigger_index =
      bitstream.read_integer("death-event-trigger-index", 9) - 1;
    this.m_local_trigger_index =
      bitstream.read_integer("local-trigger-index", 9) - 1;
    this.m_pregame_trigger_index =
      bitstream.read_integer("pregame-trigger-index", 9) - 1;
    this.m_objects_used = bitstream.read_big_flags("object-types-used", 2048);
    const object_filter_count = bitstream.read_integer(
      "object-filter-count",
      5
    );
    for (let i = 0; i < object_filter_count; i++) {
      const filter = new c_object_filter();
      filter.decode(bitstream);
      this.m_object_filters.push(filter);
    }
  }
  encode(bitstream: c_bitstream_writer): void {
    bitstream.write_integer(this.m_conditions.length, 10);
    for (const condition of this.m_conditions) {
      condition.encode(bitstream);
    }
    bitstream.write_integer(this.m_actions.length, 11);
    for (const action of this.m_actions) {
      action.encode(bitstream);
    }
    bitstream.write_integer(this.m_triggers.length, 9);
    for (const trigger of this.m_triggers) {
      trigger.encode(bitstream);
    }
    bitstream.write_integer(this.m_statistics.length, 3);
    for (const statistic of this.m_statistics) {
      statistic.encode(bitstream);
    }
    this.m_global_variable_metadata.encode(bitstream);
    this.m_player_variable_metadata.encode(bitstream);
    this.m_object_variable_metadata.encode(bitstream);
    this.m_team_variable_metadata.encode(bitstream);
    bitstream.write_integer(this.m_hud_widgets.length, 3);
    for (const widget of this.m_hud_widgets) {
      bitstream.write_enum(widget, 4, e_megalo_widget_position);
    }
    bitstream.write_integer(this.m_initialization_trigger_index + 1, 9);
    bitstream.write_integer(this.m_local_initialization_trigger_index + 1, 9);
    bitstream.write_integer(this.m_host_migration_trigger_index + 1, 9);
    bitstream.write_integer(this.m_double_migration_trigger_index + 1, 9);
    bitstream.write_integer(this.m_object_death_event_trigger_index + 1, 9);
    bitstream.write_integer(this.m_local_trigger_index + 1, 9);
    bitstream.write_integer(this.m_pregame_trigger_index + 1, 9);
    bitstream.write_big_flags(this.m_objects_used, "object-types-used");
    bitstream.write_integer(this.m_object_filters.length, 5);
    for (const filter of this.m_object_filters) {
      filter.encode(bitstream);
    }
  }
}

const k_game_variant_tu1_flags = [
  "always_spillover_damage",
  "armor_lock_stickies_remain",
  "attached_damage_bypass_shields",
  "active_camo_override_energy_curve",
  "sword_gun_clang_kills",
  "magnum_is_automatic",
  "unknown",
] as const;

export type e_game_variant_tu1_flags = BitfieldOf<
  typeof k_game_variant_tu1_flags
>;

export const k_game_variant_parameter_flags = [
  "game_misc_score_to_win_round",
  "game_misc_teams",
  "game_misc_round_reset_map",
  "game_misc_round_time_limit",
  "game_misc_sudden_death_time_limit",
  "game_misc_perfection_enabled",
  "game_misc_round_limit",
  "game_misc_early_win_count",
  "game_respawn_inherit_timer",
  "game_respawn_with_teammate",
  "game_respawn_at_location",
  "game_respawn_on_kill",
  "game_respawn_lives_per_round",
  "game_respawn_team_lives_per_round",
  "game_respawn_respawn_time",
  "game_respawn_suicide_penalty",
  "game_respawn_betrayal_penalty",
  "game_respawn_growth",
  "game_respawn_initial_loadout_selection_time",
  "game_respawn_traits_duration",
  "respawn_shld_dmg_resistance",
  "respawn_body_multiplier",
  "respawn_body_recharge_rate",
  "respawn_shld_multiplier",
  "respawn_shld_recharge_rate",
  "respawn_overshld_recharge_rate",
  "respawn_headshot_immunity",
  "respawn_assassination_immunity",
  "respawn_deathless",
  "respawn_vampirism",
  "respawn_dmg_modifier_percentage",
  "respawn_melee_dmg_modifier_percentage",
  "respawn_initial_primary_weapon",
  "respawn_initial_secondary_weapon",
  "respawn_initial_equipment",
  "respawn_initial_grenade_count",
  "respawn_recharging_grenades",
  "respawn_infinite_ammo",
  "respawn_infinite_equipment",
  "respawn_weapon_pickup",
  "respawn_equipment_usage",
  "respawn_equipment_drops",
  "respawn_walking_speed",
  "respawn_personal_gravity",
  "respawn_vehicle_use",
  "respawn_jump_modifier",
  "respawn_double_jump",
  "respawn_motion_tracker",
  "respawn_motion_tracker_range",
  "respawn_directional_damage",
  "respawn_waypoint",
  "respawn_active_camo",
  "respawn_visual",
  "respawn_forced_change_colors",
  "respawn_gamertag_visibility",
  "game_social_observers",
  "game_social_team_changing",
  "game_social_friendly_fire",
  "game_social_betrayal_booting",
  "game_social_enemy_voice",
  "game_social_open_channel_voice",
  "game_social_dead_player_voice",
  "game_map_grenades",
  "game_map_equipment",
  "game_map_turrets",
  "game_map_shortcuts",
  "game_map_powerups",
  "game_map_indestructible_vehicles",
  "player_shld_dmg_resistance",
  "player_body_multiplier",
  "player_body_recharge_rate",
  "player_shld_multiplier",
  "player_shld_recharge_rate",
  "player_overshld_recharge_rate",
  "player_headshot_immunity",
  "player_assassination_immunity",
  "player_deathless",
  "player_vampirism",
  "player_dmg_modifier_percentage",
  "player_melee_dmg_modifier_percentage",
  "player_initial_primary_weapon",
  "player_initial_secondary_weapon",
  "player_initial_equipment",
  "player_initial_grenade_count",
  "player_recharging_grenades",
  "player_infinite_ammo",
  "player_infinite_equipment",
  "player_weapon_pickup",
  "player_equipment_usage",
  "player_equipment_drops",
  "player_walking_speed",
  "player_personal_gravity",
  "player_vehicle_use",
  "player_jump_modifier",
  "player_double_jump",
  "player_motion_tracker",
  "player_motion_tracker_range",
  "player_directional_damage",
  "player_waypoint",
  "player_active_camo",
  "player_visual",
  "player_forced_change_colors",
  "player_gamertag_visibility",
  "game_map_weapon_set",
  "game_map_vehicle_set",
  "red_powerup_shld_dmg_resistance",
  "red_powerup_body_multiplier",
  "red_powerup_body_recharge_rate",
  "red_powerup_shld_multiplier",
  "red_powerup_shld_recharge_rate",
  "red_powerup_overshld_recharge_rate",
  "red_powerup_headshot_immunity",
  "red_powerup_assassination_immunity",
  "red_powerup_deathless",
  "red_powerup_vampirism",
  "red_powerup_dmg_modifier_percentage",
  "red_powerup_melee_dmg_modifier_percentage",
  "red_powerup_initial_primary_weapon",
  "red_powerup_initial_secondary_weapon",
  "red_powerup_initial_equipment",
  "red_powerup_initial_grenade_count",
  "red_powerup_recharging_grenades",
  "red_powerup_infinite_ammo",
  "red_powerup_infinite_equipment",
  "red_powerup_weapon_pickup",
  "red_powerup_equipment_usage",
  "red_powerup_equipment_drops",
  "red_powerup_walking_speed",
  "red_powerup_personal_gravity",
  "red_powerup_vehicle_use",
  "red_powerup_jump_modifier",
  "red_powerup_double_jump",
  "red_powerup_motion_tracker",
  "red_powerup_motion_tracker_range",
  "red_powerup_directional_damage",
  "red_powerup_waypoint",
  "red_powerup_active_camo",
  "red_powerup_visual",
  "red_powerup_forced_change_colors",
  "red_powerup_gamertag_visibility",
  "blue_powerup_shld_dmg_resistance",
  "blue_powerup_body_multiplier",
  "blue_powerup_body_recharge_rate",
  "blue_powerup_shld_multiplier",
  "blue_powerup_shld_recharge_rate",
  "blue_powerup_overshld_recharge_rate",
  "blue_powerup_headshot_immunity",
  "blue_powerup_assassination_immunity",
  "blue_powerup_deathless",
  "blue_powerup_vampirism",
  "blue_powerup_dmg_modifier_percentage",
  "blue_powerup_melee_dmg_modifier_percentage",
  "blue_powerup_initial_primary_weapon",
  "blue_powerup_initial_secondary_weapon",
  "blue_powerup_initial_equipment",
  "blue_powerup_initial_grenade_count",
  "blue_powerup_recharging_grenades",
  "blue_powerup_infinite_ammo",
  "blue_powerup_infinite_equipment",
  "blue_powerup_weapon_pickup",
  "blue_powerup_equipment_usage",
  "blue_powerup_equipment_drops",
  "blue_powerup_walking_speed",
  "blue_powerup_personal_gravity",
  "blue_powerup_vehicle_use",
  "blue_powerup_jump_modifier",
  "blue_powerup_double_jump",
  "blue_powerup_motion_tracker",
  "blue_powerup_motion_tracker_range",
  "blue_powerup_directional_damage",
  "blue_powerup_waypoint",
  "blue_powerup_active_camo",
  "blue_powerup_visual",
  "blue_powerup_forced_change_colors",
  "blue_powerup_gamertag_visibility",
  "yellow_powerup_shld_dmg_resistance",
  "yellow_powerup_body_multiplier",
  "yellow_powerup_body_recharge_rate",
  "yellow_powerup_shld_multiplier",
  "yellow_powerup_shld_recharge_rate",
  "yellow_powerup_overshld_recharge_rate",
  "yellow_powerup_headshot_immunity",
  "yellow_powerup_assassination_immunity",
  "yellow_powerup_deathless",
  "yellow_powerup_vampirism",
  "yellow_powerup_dmg_modifier_percentage",
  "yellow_powerup_melee_dmg_modifier_percentage",
  "yellow_powerup_initial_primary_weapon",
  "yellow_powerup_initial_secondary_weapon",
  "yellow_powerup_initial_equipment",
  "yellow_powerup_initial_grenade_count",
  "yellow_powerup_recharging_grenades",
  "yellow_powerup_infinite_ammo",
  "yellow_powerup_infinite_equipment",
  "yellow_powerup_weapon_pickup",
  "yellow_powerup_equipment_usage",
  "yellow_powerup_equipment_drops",
  "yellow_powerup_walking_speed",
  "yellow_powerup_personal_gravity",
  "yellow_powerup_vehicle_use",
  "yellow_powerup_jump_modifier",
  "yellow_powerup_double_jump",
  "yellow_powerup_motion_tracker",
  "yellow_powerup_motion_tracker_range",
  "yellow_powerup_directional_damage",
  "yellow_powerup_waypoint",
  "yellow_powerup_active_camo",
  "yellow_powerup_visual",
  "yellow_powerup_forced_change_colors",
  "yellow_powerup_gamertag_visibility",
  "game_map_red_powerup_duration",
  "game_map_blue_powerup_duration",
  "game_map_yellow_powerup_duration",
  "sandbox_open_voice_channel",
  "sandbox_enter_editor_mode",
  "sandbox_respawn_time",
  "sandbox_editor_shld_dmg_resistance",
  "sandbox_editor_body_multiplier",
  "sandbox_editor_body_recharge_rate",
  "sandbox_editor_shld_multiplier",
  "sandbox_editor_shld_recharge_rate",
  "sandbox_editor_overshld_recharge_rate",
  "sandbox_editor_headshot_immunity",
  "sandbox_editor_assassination_immunity",
  "sandbox_editor_deathless",
  "sandbox_editor_vampirism",
  "sandbox_editor_dmg_modifier_percentage",
  "sandbox_editor_melee_dmg_modifier_percentage",
  "sandbox_editor_initial_primary_weapon",
  "sandbox_editor_initial_secondary_weapon",
  "sandbox_editor_initial_equipment",
  "sandbox_editor_initial_grenade_count",
  "sandbox_editor_recharging_grenades",
  "sandbox_editor_infinite_ammo",
  "sandbox_editor_infinite_equipment",
  "sandbox_editor_weapon_pickup",
  "sandbox_editor_equipment_usage",
  "sandbox_editor_equipment_drops",
  "sandbox_editor_walking_speed",
  "sandbox_editor_personal_gravity",
  "sandbox_editor_vehicle_use",
  "sandbox_editor_jump_modifier",
  "sandbox_editor_double_jump",
  "sandbox_editor_motion_tracker",
  "sandbox_editor_motion_tracker_range",
  "sandbox_editor_directional_damage",
  "sandbox_editor_waypoint",
  "sandbox_editor_active_camo",
  "sandbox_editor_visual",
  "sandbox_editor_forced_change_colors",
  "sandbox_editor_gamertag_visibility",
  "megalo_custom_1_shld_dmg_resistance",
  "megalo_custom_1_body_multiplier",
  "megalo_custom_1_body_recharge_rate",
  "megalo_custom_1_shld_multiplier",
  "megalo_custom_1_shld_recharge_rate",
  "megalo_custom_1_overshld_recharge_rate",
  "megalo_custom_1_headshot_immunity",
  "megalo_custom_1_assassination_immunity",
  "megalo_custom_1_deathless",
  "megalo_custom_1_vampirism",
  "megalo_custom_1_dmg_modifier_percentage",
  "megalo_custom_1_melee_dmg_modifier_percentage",
  "megalo_custom_1_initial_primary_weapon",
  "megalo_custom_1_initial_secondary_weapon",
  "megalo_custom_1_initial_equipment",
  "megalo_custom_1_initial_grenade_count",
  "megalo_custom_1_recharging_grenades",
  "megalo_custom_1_infinite_ammo",
  "megalo_custom_1_infinite_equipment",
  "megalo_custom_1_weapon_pickup",
  "megalo_custom_1_equipment_usage",
  "megalo_custom_1_equipment_drops",
  "megalo_custom_1_walking_speed",
  "megalo_custom_1_personal_gravity",
  "megalo_custom_1_vehicle_use",
  "megalo_custom_1_jump_modifier",
  "megalo_custom_1_double_jump",
  "megalo_custom_1_motion_tracker",
  "megalo_custom_1_motion_tracker_range",
  "megalo_custom_1_directional_damage",
  "megalo_custom_1_waypoint",
  "megalo_custom_1_active_camo",
  "megalo_custom_1_visual",
  "megalo_custom_1_forced_change_colors",
  "megalo_custom_1_gamertag_visibility",
  "megalo_custom_2_shld_dmg_resistance",
  "megalo_custom_2_body_multiplier",
  "megalo_custom_2_body_recharge_rate",
  "megalo_custom_2_shld_multiplier",
  "megalo_custom_2_shld_recharge_rate",
  "megalo_custom_2_overshld_recharge_rate",
  "megalo_custom_2_headshot_immunity",
  "megalo_custom_2_assassination_immunity",
  "megalo_custom_2_deathless",
  "megalo_custom_2_vampirism",
  "megalo_custom_2_dmg_modifier_percentage",
  "megalo_custom_2_melee_dmg_modifier_percentage",
  "megalo_custom_2_initial_primary_weapon",
  "megalo_custom_2_initial_secondary_weapon",
  "megalo_custom_2_initial_equipment",
  "megalo_custom_2_initial_grenade_count",
  "megalo_custom_2_recharging_grenades",
  "megalo_custom_2_infinite_ammo",
  "megalo_custom_2_infinite_equipment",
  "megalo_custom_2_weapon_pickup",
  "megalo_custom_2_equipment_usage",
  "megalo_custom_2_equipment_drops",
  "megalo_custom_2_walking_speed",
  "megalo_custom_2_personal_gravity",
  "megalo_custom_2_vehicle_use",
  "megalo_custom_2_jump_modifier",
  "megalo_custom_2_double_jump",
  "megalo_custom_2_motion_tracker",
  "megalo_custom_2_motion_tracker_range",
  "megalo_custom_2_directional_damage",
  "megalo_custom_2_waypoint",
  "megalo_custom_2_active_camo",
  "megalo_custom_2_visual",
  "megalo_custom_2_forced_change_colors",
  "megalo_custom_2_gamertag_visibility",
  "megalo_custom_3_shld_dmg_resistance",
  "megalo_custom_3_body_multiplier",
  "megalo_custom_3_body_recharge_rate",
  "megalo_custom_3_shld_multiplier",
  "megalo_custom_3_shld_recharge_rate",
  "megalo_custom_3_overshld_recharge_rate",
  "megalo_custom_3_headshot_immunity",
  "megalo_custom_3_assassination_immunity",
  "megalo_custom_3_deathless",
  "megalo_custom_3_vampirism",
  "megalo_custom_3_dmg_modifier_percentage",
  "megalo_custom_3_melee_dmg_modifier_percentage",
  "megalo_custom_3_initial_primary_weapon",
  "megalo_custom_3_initial_secondary_weapon",
  "megalo_custom_3_initial_equipment",
  "megalo_custom_3_initial_grenade_count",
  "megalo_custom_3_recharging_grenades",
  "megalo_custom_3_infinite_ammo",
  "megalo_custom_3_infinite_equipment",
  "megalo_custom_3_weapon_pickup",
  "megalo_custom_3_equipment_usage",
  "megalo_custom_3_equipment_drops",
  "megalo_custom_3_walking_speed",
  "megalo_custom_3_personal_gravity",
  "megalo_custom_3_vehicle_use",
  "megalo_custom_3_jump_modifier",
  "megalo_custom_3_double_jump",
  "megalo_custom_3_motion_tracker",
  "megalo_custom_3_motion_tracker_range",
  "megalo_custom_3_directional_damage",
  "megalo_custom_3_waypoint",
  "megalo_custom_3_active_camo",
  "megalo_custom_3_visual",
  "megalo_custom_3_forced_change_colors",
  "megalo_custom_3_gamertag_visibility",
  "megalo_custom_4_shld_dmg_resistance",
  "megalo_custom_4_body_multiplier",
  "megalo_custom_4_body_recharge_rate",
  "megalo_custom_4_shld_multiplier",
  "megalo_custom_4_shld_recharge_rate",
  "megalo_custom_4_overshld_recharge_rate",
  "megalo_custom_4_headshot_immunity",
  "megalo_custom_4_assassination_immunity",
  "megalo_custom_4_deathless",
  "megalo_custom_4_vampirism",
  "megalo_custom_4_dmg_modifier_percentage",
  "megalo_custom_4_melee_dmg_modifier_percentage",
  "megalo_custom_4_initial_primary_weapon",
  "megalo_custom_4_initial_secondary_weapon",
  "megalo_custom_4_initial_equipment",
  "megalo_custom_4_initial_grenade_count",
  "megalo_custom_4_recharging_grenades",
  "megalo_custom_4_infinite_ammo",
  "megalo_custom_4_infinite_equipment",
  "megalo_custom_4_weapon_pickup",
  "megalo_custom_4_equipment_usage",
  "megalo_custom_4_equipment_drops",
  "megalo_custom_4_walking_speed",
  "megalo_custom_4_personal_gravity",
  "megalo_custom_4_vehicle_use",
  "megalo_custom_4_jump_modifier",
  "megalo_custom_4_double_jump",
  "megalo_custom_4_motion_tracker",
  "megalo_custom_4_motion_tracker_range",
  "megalo_custom_4_directional_damage",
  "megalo_custom_4_waypoint",
  "megalo_custom_4_active_camo",
  "megalo_custom_4_visual",
  "megalo_custom_4_forced_change_colors",
  "megalo_custom_4_gamertag_visibility",
  "template_shld_dmg_resistance",
  "template_body_multiplier",
  "template_body_recharge_rate",
  "template_shld_multiplier",
  "template_shld_recharge_rate",
  "template_overshld_recharge_rate",
  "template_headshot_immunity",
  "template_assassination_immunity",
  "template_deathless",
  "template_vampirism",
  "template_dmg_modifier_percentage",
  "template_melee_dmg_modifier_percentage",
  "template_initial_primary_weapon",
  "template_initial_secondary_weapon",
  "template_initial_equipment",
  "template_initial_grenade_count",
  "template_recharging_grenades",
  "template_infinite_ammo",
  "template_infinite_equipment",
  "template_weapon_pickup",
  "template_equipment_usage",
  "template_equipment_drops",
  "template_walking_speed",
  "template_personal_gravity",
  "template_vehicle_use",
  "template_jump_modifier",
  "template_double_jump",
  "template_motion_tracker",
  "template_motion_tracker_range",
  "template_directional_damage",
  "template_waypoint",
  "template_active_camo",
  "template_visual",
  "template_forced_change_colors",
  "template_gamertag_visibility",
  "template_vision",
  "template_hearing",
  "template_luck",
  "template_weapon",
  "template_grenades",
  "template_equipment_drop",
  "template_ai_assassination_immunity",
  "template_ai_headshot_immunity",
  "template_ai_damage_resistance",
  "template_ai_damage_modifier",
  "survival_enable_scenario_hazards",
  "survival_enable_weapon_drops",
  "survival_enable_ammo_crates",
  "survival_generator_defend_all",
  "survival_generator_random_spawn",
  "survival_game_difficulty",
  "survival_set_count",
  "survival_bonus_lives_awarded",
  "survival_bonus_target",
  "survival_spartan_lives_on_elite_death",
  "survival_extra_life_score_target",
  "survival_shared_team_life_count",
  "survival_elite_life_count",
  "survival_maximum_lives",
  "survival_generator_count",
  "game_elite_respawn_inherit_timer",
  "game_elite_respawn_with_teammate",
  "game_elite_respawn_at_location",
  "game_elite_respawn_on_kill",
  "game_elite_respawn_lives_per_round",
  "game_elite_respawn_team_lives_per_round",
  "game_elite_respawn_respawn_time",
  "game_elite_respawn_suicide_penalty",
  "game_elite_respawn_betrayal_penalty",
  "game_elite_respawn_growth",
  "game_elite_respawn_initial_loadout_selection_time",
  "game_elite_respawn_traits_duration",
  "elite_respawn_shld_dmg_resistance",
  "elite_respawn_body_multiplier",
  "elite_respawn_body_recharge_rate",
  "elite_respawn_shld_multiplier",
  "elite_respawn_shld_recharge_rate",
  "elite_respawn_overshld_recharge_rate",
  "elite_respawn_headshot_immunity",
  "elite_respawn_assassination_immunity",
  "elite_respawn_deathless",
  "elite_respawn_vampirism",
  "elite_respawn_dmg_modifier_percentage",
  "elite_respawn_melee_dmg_modifier_percentage",
  "elite_respawn_initial_primary_weapon",
  "elite_respawn_initial_secondary_weapon",
  "elite_respawn_initial_equipment",
  "elite_respawn_initial_grenade_count",
  "elite_respawn_recharging_grenades",
  "elite_respawn_infinite_ammo",
  "elite_respawn_infinite_equipment",
  "elite_respawn_weapon_pickup",
  "elite_respawn_equipment_usage",
  "elite_respawn_equipment_drops",
  "elite_respawn_walking_speed",
  "elite_respawn_personal_gravity",
  "elite_respawn_vehicle_use",
  "elite_respawn_jump_modifier",
  "elite_respawn_double_jump",
  "elite_respawn_motion_tracker",
  "elite_respawn_motion_tracker_range",
  "elite_respawn_directional_damage",
  "elite_respawn_waypoint",
  "elite_respawn_active_camo",
  "elite_respawn_visual",
  "elite_respawn_forced_change_colors",
  "elite_respawn_gamertag_visibility",
  "spartan_player_traits_shld_dmg_resistance",
  "spartan_player_traits_body_multiplier",
  "spartan_player_traits_body_recharge_rate",
  "spartan_player_traits_shld_multiplier",
  "spartan_player_traits_shld_recharge_rate",
  "spartan_player_traits_overshld_recharge_rate",
  "spartan_player_traits_headshot_immunity",
  "spartan_player_traits_assassination_immunity",
  "spartan_player_traits_deathless",
  "spartan_player_traits_vampirism",
  "spartan_player_traits_dmg_modifier_percentage",
  "spartan_player_traits_melee_dmg_modifier_percentage",
  "spartan_player_traits_initial_primary_weapon",
  "spartan_player_traits_initial_secondary_weapon",
  "spartan_player_traits_initial_equipment",
  "spartan_player_traits_initial_grenade_count",
  "spartan_player_traits_recharging_grenades",
  "spartan_player_traits_infinite_ammo",
  "spartan_player_traits_infinite_equipment",
  "spartan_player_traits_weapon_pickup",
  "spartan_player_traits_equipment_usage",
  "spartan_player_traits_equipment_drops",
  "spartan_player_traits_walking_speed",
  "spartan_player_traits_personal_gravity",
  "spartan_player_traits_vehicle_use",
  "spartan_player_traits_jump_modifier",
  "spartan_player_traits_double_jump",
  "spartan_player_traits_motion_tracker",
  "spartan_player_traits_motion_tracker_range",
  "spartan_player_traits_directional_damage",
  "spartan_player_traits_waypoint",
  "spartan_player_traits_active_camo",
  "spartan_player_traits_visual",
  "spartan_player_traits_forced_change_colors",
  "spartan_player_traits_gamertag_visibility",
  "elite_player_traits_shld_dmg_resistance",
  "elite_player_traits_body_multiplier",
  "elite_player_traits_body_recharge_rate",
  "elite_player_traits_shld_multiplier",
  "elite_player_traits_shld_recharge_rate",
  "elite_player_traits_overshld_recharge_rate",
  "elite_player_traits_headshot_immunity",
  "elite_player_traits_assassination_immunity",
  "elite_player_traits_deathless",
  "elite_player_traits_vampirism",
  "elite_player_traits_dmg_modifier_percentage",
  "elite_player_traits_melee_dmg_modifier_percentage",
  "elite_player_traits_initial_primary_weapon",
  "elite_player_traits_initial_secondary_weapon",
  "elite_player_traits_initial_equipment",
  "elite_player_traits_initial_grenade_count",
  "elite_player_traits_recharging_grenades",
  "elite_player_traits_infinite_ammo",
  "elite_player_traits_infinite_equipment",
  "elite_player_traits_weapon_pickup",
  "elite_player_traits_equipment_usage",
  "elite_player_traits_equipment_drops",
  "elite_player_traits_walking_speed",
  "elite_player_traits_personal_gravity",
  "elite_player_traits_vehicle_use",
  "elite_player_traits_jump_modifier",
  "elite_player_traits_double_jump",
  "elite_player_traits_motion_tracker",
  "elite_player_traits_motion_tracker_range",
  "elite_player_traits_directional_damage",
  "elite_player_traits_waypoint",
  "elite_player_traits_active_camo",
  "elite_player_traits_visual",
  "elite_player_traits_forced_change_colors",
  "elite_player_traits_gamertag_visibility",
  "survival_ai_traits_vision",
  "survival_ai_traits_hearing",
  "survival_ai_traits_luck",
  "survival_ai_traits_weapon",
  "survival_ai_traits_grenades",
  "survival_ai_traits_equipment_drop",
  "survival_ai_traits_ai_assassination_immunity",
  "survival_ai_traits_ai_headshot_immunity",
  "survival_ai_traits_ai_damage_resistance",
  "survival_ai_traits_ai_damage_modifier",
  "survival_round_0_skull0",
  "survival_round_0_skull1",
  "survival_round_0_skull2",
  "survival_round_0_skull3",
  "survival_round_0_skull4",
  "survival_round_0_skull5",
  "survival_round_0_skull6",
  "survival_round_0_skull7",
  "survival_round_0_skull8",
  "survival_round_0_skull9",
  "survival_round_0_skull10",
  "survival_round_0_skull11",
  "survival_round_0_skull12",
  "survival_round_0_skull13",
  "survival_round_0_skull14",
  "survival_round_0_skull15",
  "survival_round_0_skull16",
  "survival_round_0_skull17",
  "survival_round_0_initial_wave_delivered_via_dropship",
  "survival_round_0_initial_wave_wave_squad_advance_type",
  "survival_round_0_initial_wave_squad_type0",
  "survival_round_0_initial_wave_squad_type1",
  "survival_round_0_initial_wave_squad_type2",
  "survival_round_0_initial_wave_squad_type3",
  "survival_round_0_initial_wave_squad_type4",
  "survival_round_0_initial_wave_squad_type5",
  "survival_round_0_initial_wave_squad_type6",
  "survival_round_0_initial_wave_squad_type7",
  "survival_round_0_initial_wave_squad_type8",
  "survival_round_0_initial_wave_squad_type9",
  "survival_round_0_initial_wave_squad_type10",
  "survival_round_0_initial_wave_squad_type11",
  "survival_round_0_primary_wave_delivered_via_dropship",
  "survival_round_0_primary_wave_wave_squad_advance_type",
  "survival_round_0_primary_wave_squad_type0",
  "survival_round_0_primary_wave_squad_type1",
  "survival_round_0_primary_wave_squad_type2",
  "survival_round_0_primary_wave_squad_type3",
  "survival_round_0_primary_wave_squad_type4",
  "survival_round_0_primary_wave_squad_type5",
  "survival_round_0_primary_wave_squad_type6",
  "survival_round_0_primary_wave_squad_type7",
  "survival_round_0_primary_wave_squad_type8",
  "survival_round_0_primary_wave_squad_type9",
  "survival_round_0_primary_wave_squad_type10",
  "survival_round_0_primary_wave_squad_type11",
  "survival_round_0_boss_wave_delivered_via_dropship",
  "survival_round_0_boss_wave_wave_squad_advance_type",
  "survival_round_0_boss_wave_squad_type0",
  "survival_round_0_boss_wave_squad_type1",
  "survival_round_0_boss_wave_squad_type2",
  "survival_round_0_boss_wave_squad_type3",
  "survival_round_0_boss_wave_squad_type4",
  "survival_round_0_boss_wave_squad_type5",
  "survival_round_0_boss_wave_squad_type6",
  "survival_round_0_boss_wave_squad_type7",
  "survival_round_0_boss_wave_squad_type8",
  "survival_round_0_boss_wave_squad_type9",
  "survival_round_0_boss_wave_squad_type10",
  "survival_round_0_boss_wave_squad_type11",
  "survival_round_1_skull0",
  "survival_round_1_skull1",
  "survival_round_1_skull2",
  "survival_round_1_skull3",
  "survival_round_1_skull4",
  "survival_round_1_skull5",
  "survival_round_1_skull6",
  "survival_round_1_skull7",
  "survival_round_1_skull8",
  "survival_round_1_skull9",
  "survival_round_1_skull10",
  "survival_round_1_skull11",
  "survival_round_1_skull12",
  "survival_round_1_skull13",
  "survival_round_1_skull14",
  "survival_round_1_skull15",
  "survival_round_1_skull16",
  "survival_round_1_skull17",
  "survival_round_1_initial_wave_delivered_via_dropship",
  "survival_round_1_initial_wave_wave_squad_advance_type",
  "survival_round_1_initial_wave_squad_type0",
  "survival_round_1_initial_wave_squad_type1",
  "survival_round_1_initial_wave_squad_type2",
  "survival_round_1_initial_wave_squad_type3",
  "survival_round_1_initial_wave_squad_type4",
  "survival_round_1_initial_wave_squad_type5",
  "survival_round_1_initial_wave_squad_type6",
  "survival_round_1_initial_wave_squad_type7",
  "survival_round_1_initial_wave_squad_type8",
  "survival_round_1_initial_wave_squad_type9",
  "survival_round_1_initial_wave_squad_type10",
  "survival_round_1_initial_wave_squad_type11",
  "survival_round_1_primary_wave_delivered_via_dropship",
  "survival_round_1_primary_wave_wave_squad_advance_type",
  "survival_round_1_primary_wave_squad_type0",
  "survival_round_1_primary_wave_squad_type1",
  "survival_round_1_primary_wave_squad_type2",
  "survival_round_1_primary_wave_squad_type3",
  "survival_round_1_primary_wave_squad_type4",
  "survival_round_1_primary_wave_squad_type5",
  "survival_round_1_primary_wave_squad_type6",
  "survival_round_1_primary_wave_squad_type7",
  "survival_round_1_primary_wave_squad_type8",
  "survival_round_1_primary_wave_squad_type9",
  "survival_round_1_primary_wave_squad_type10",
  "survival_round_1_primary_wave_squad_type11",
  "survival_round_1_boss_wave_delivered_via_dropship",
  "survival_round_1_boss_wave_wave_squad_advance_type",
  "survival_round_1_boss_wave_squad_type0",
  "survival_round_1_boss_wave_squad_type1",
  "survival_round_1_boss_wave_squad_type2",
  "survival_round_1_boss_wave_squad_type3",
  "survival_round_1_boss_wave_squad_type4",
  "survival_round_1_boss_wave_squad_type5",
  "survival_round_1_boss_wave_squad_type6",
  "survival_round_1_boss_wave_squad_type7",
  "survival_round_1_boss_wave_squad_type8",
  "survival_round_1_boss_wave_squad_type9",
  "survival_round_1_boss_wave_squad_type10",
  "survival_round_1_boss_wave_squad_type11",
  "survival_round_2_skull0",
  "survival_round_2_skull1",
  "survival_round_2_skull2",
  "survival_round_2_skull3",
  "survival_round_2_skull4",
  "survival_round_2_skull5",
  "survival_round_2_skull6",
  "survival_round_2_skull7",
  "survival_round_2_skull8",
  "survival_round_2_skull9",
  "survival_round_2_skull10",
  "survival_round_2_skull11",
  "survival_round_2_skull12",
  "survival_round_2_skull13",
  "survival_round_2_skull14",
  "survival_round_2_skull15",
  "survival_round_2_skull16",
  "survival_round_2_skull17",
  "survival_round_2_initial_wave_delivered_via_dropship",
  "survival_round_2_initial_wave_wave_squad_advance_type",
  "survival_round_2_initial_wave_squad_type0",
  "survival_round_2_initial_wave_squad_type1",
  "survival_round_2_initial_wave_squad_type2",
  "survival_round_2_initial_wave_squad_type3",
  "survival_round_2_initial_wave_squad_type4",
  "survival_round_2_initial_wave_squad_type5",
  "survival_round_2_initial_wave_squad_type6",
  "survival_round_2_initial_wave_squad_type7",
  "survival_round_2_initial_wave_squad_type8",
  "survival_round_2_initial_wave_squad_type9",
  "survival_round_2_initial_wave_squad_type10",
  "survival_round_2_initial_wave_squad_type11",
  "survival_round_2_primary_wave_delivered_via_dropship",
  "survival_round_2_primary_wave_wave_squad_advance_type",
  "survival_round_2_primary_wave_squad_type0",
  "survival_round_2_primary_wave_squad_type1",
  "survival_round_2_primary_wave_squad_type2",
  "survival_round_2_primary_wave_squad_type3",
  "survival_round_2_primary_wave_squad_type4",
  "survival_round_2_primary_wave_squad_type5",
  "survival_round_2_primary_wave_squad_type6",
  "survival_round_2_primary_wave_squad_type7",
  "survival_round_2_primary_wave_squad_type8",
  "survival_round_2_primary_wave_squad_type9",
  "survival_round_2_primary_wave_squad_type10",
  "survival_round_2_primary_wave_squad_type11",
  "survival_round_2_boss_wave_delivered_via_dropship",
  "survival_round_2_boss_wave_wave_squad_advance_type",
  "survival_round_2_boss_wave_squad_type0",
  "survival_round_2_boss_wave_squad_type1",
  "survival_round_2_boss_wave_squad_type2",
  "survival_round_2_boss_wave_squad_type3",
  "survival_round_2_boss_wave_squad_type4",
  "survival_round_2_boss_wave_squad_type5",
  "survival_round_2_boss_wave_squad_type6",
  "survival_round_2_boss_wave_squad_type7",
  "survival_round_2_boss_wave_squad_type8",
  "survival_round_2_boss_wave_squad_type9",
  "survival_round_2_boss_wave_squad_type10",
  "survival_round_2_boss_wave_squad_type11",
  "survival_bonus_wave_duration",
  "survival_bonus_wave_skull0",
  "survival_bonus_wave_skull1",
  "survival_bonus_wave_skull2",
  "survival_bonus_wave_skull3",
  "survival_bonus_wave_skull4",
  "survival_bonus_wave_skull5",
  "survival_bonus_wave_skull6",
  "survival_bonus_wave_skull7",
  "survival_bonus_wave_skull8",
  "survival_bonus_wave_skull9",
  "survival_bonus_wave_skull10",
  "survival_bonus_wave_skull11",
  "survival_bonus_wave_skull12",
  "survival_bonus_wave_skull13",
  "survival_bonus_wave_skull14",
  "survival_bonus_wave_skull15",
  "survival_bonus_wave_skull16",
  "survival_bonus_wave_skull17",
  "survival_bonus_wave_delivered_via_dropship",
  "survival_bonus_wave_wave_squad_advance_type",
  "survival_bonus_wave_squad_type0",
  "survival_bonus_wave_squad_type1",
  "survival_bonus_wave_squad_type2",
  "survival_bonus_wave_squad_type3",
  "survival_bonus_wave_squad_type4",
  "survival_bonus_wave_squad_type5",
  "survival_bonus_wave_squad_type6",
  "survival_bonus_wave_squad_type7",
  "survival_bonus_wave_squad_type8",
  "survival_bonus_wave_squad_type9",
  "survival_bonus_wave_squad_type10",
  "survival_bonus_wave_squad_type11",
  "red_skull_spartan_player_traits_shld_dmg_resistance",
  "red_skull_spartan_player_traits_body_multiplier",
  "red_skull_spartan_player_traits_body_recharge_rate",
  "red_skull_spartan_player_traits_shld_multiplier",
  "red_skull_spartan_player_traits_shld_recharge_rate",
  "red_skull_spartan_player_traits_overshld_recharge_rate",
  "red_skull_spartan_player_traits_headshot_immunity",
  "red_skull_spartan_player_traits_assassination_immunity",
  "red_skull_spartan_player_traits_deathless",
  "red_skull_spartan_player_traits_vampirism",
  "red_skull_spartan_player_traits_dmg_modifier_percentage",
  "red_skull_spartan_player_traits_melee_dmg_modifier_percentage",
  "red_skull_spartan_player_traits_initial_primary_weapon",
  "red_skull_spartan_player_traits_initial_secondary_weapon",
  "red_skull_spartan_player_traits_initial_equipment",
  "red_skull_spartan_player_traits_initial_grenade_count",
  "red_skull_spartan_player_traits_recharging_grenades",
  "red_skull_spartan_player_traits_infinite_ammo",
  "red_skull_spartan_player_traits_infinite_equipment",
  "red_skull_spartan_player_traits_weapon_pickup",
  "red_skull_spartan_player_traits_equipment_usage",
  "red_skull_spartan_player_traits_equipment_drops",
  "red_skull_spartan_player_traits_walking_speed",
  "red_skull_spartan_player_traits_personal_gravity",
  "red_skull_spartan_player_traits_vehicle_use",
  "red_skull_spartan_player_traits_jump_modifier",
  "red_skull_spartan_player_traits_double_jump",
  "red_skull_spartan_player_traits_motion_tracker",
  "red_skull_spartan_player_traits_motion_tracker_range",
  "red_skull_spartan_player_traits_directional_damage",
  "red_skull_spartan_player_traits_waypoint",
  "red_skull_spartan_player_traits_active_camo",
  "red_skull_spartan_player_traits_visual",
  "red_skull_spartan_player_traits_forced_change_colors",
  "red_skull_spartan_player_traits_gamertag_visibility",
  "red_skull_elite_player_traits_shld_dmg_resistance",
  "red_skull_elite_player_traits_body_multiplier",
  "red_skull_elite_player_traits_body_recharge_rate",
  "red_skull_elite_player_traits_shld_multiplier",
  "red_skull_elite_player_traits_shld_recharge_rate",
  "red_skull_elite_player_traits_overshld_recharge_rate",
  "red_skull_elite_player_traits_headshot_immunity",
  "red_skull_elite_player_traits_assassination_immunity",
  "red_skull_elite_player_traits_deathless",
  "red_skull_elite_player_traits_vampirism",
  "red_skull_elite_player_traits_dmg_modifier_percentage",
  "red_skull_elite_player_traits_melee_dmg_modifier_percentage",
  "red_skull_elite_player_traits_initial_primary_weapon",
  "red_skull_elite_player_traits_initial_secondary_weapon",
  "red_skull_elite_player_traits_initial_equipment",
  "red_skull_elite_player_traits_initial_grenade_count",
  "red_skull_elite_player_traits_recharging_grenades",
  "red_skull_elite_player_traits_infinite_ammo",
  "red_skull_elite_player_traits_infinite_equipment",
  "red_skull_elite_player_traits_weapon_pickup",
  "red_skull_elite_player_traits_equipment_usage",
  "red_skull_elite_player_traits_equipment_drops",
  "red_skull_elite_player_traits_walking_speed",
  "red_skull_elite_player_traits_personal_gravity",
  "red_skull_elite_player_traits_vehicle_use",
  "red_skull_elite_player_traits_jump_modifier",
  "red_skull_elite_player_traits_double_jump",
  "red_skull_elite_player_traits_motion_tracker",
  "red_skull_elite_player_traits_motion_tracker_range",
  "red_skull_elite_player_traits_directional_damage",
  "red_skull_elite_player_traits_waypoint",
  "red_skull_elite_player_traits_active_camo",
  "red_skull_elite_player_traits_visual",
  "red_skull_elite_player_traits_forced_change_colors",
  "red_skull_elite_player_traits_gamertag_visibility",
  "red_skull_ai_traits_vision",
  "red_skull_ai_traits_hearing",
  "red_skull_ai_traits_luck",
  "red_skull_ai_traits_weapon",
  "red_skull_ai_traits_grenades",
  "red_skull_ai_traits_equipment_drop",
  "red_skull_ai_traits_ai_assassination_immunity",
  "red_skull_ai_traits_ai_headshot_immunity",
  "red_skull_ai_traits_ai_damage_resistance",
  "red_skull_ai_traits_ai_damage_modifier",
  "yellow_skull_spartan_player_traits_shld_dmg_resistance",
  "yellow_skull_spartan_player_traits_body_multiplier",
  "yellow_skull_spartan_player_traits_body_recharge_rate",
  "yellow_skull_spartan_player_traits_shld_multiplier",
  "yellow_skull_spartan_player_traits_shld_recharge_rate",
  "yellow_skull_spartan_player_traits_overshld_recharge_rate",
  "yellow_skull_spartan_player_traits_headshot_immunity",
  "yellow_skull_spartan_player_traits_assassination_immunity",
  "yellow_skull_spartan_player_traits_deathless",
  "yellow_skull_spartan_player_traits_vampirism",
  "yellow_skull_spartan_player_traits_dmg_modifier_percentage",
  "yellow_skull_spartan_player_traits_melee_dmg_modifier_percentage",
  "yellow_skull_spartan_player_traits_initial_primary_weapon",
  "yellow_skull_spartan_player_traits_initial_secondary_weapon",
  "yellow_skull_spartan_player_traits_initial_equipment",
  "yellow_skull_spartan_player_traits_initial_grenade_count",
  "yellow_skull_spartan_player_traits_recharging_grenades",
  "yellow_skull_spartan_player_traits_infinite_ammo",
  "yellow_skull_spartan_player_traits_infinite_equipment",
  "yellow_skull_spartan_player_traits_weapon_pickup",
  "yellow_skull_spartan_player_traits_equipment_usage",
  "yellow_skull_spartan_player_traits_equipment_drops",
  "yellow_skull_spartan_player_traits_walking_speed",
  "yellow_skull_spartan_player_traits_personal_gravity",
  "yellow_skull_spartan_player_traits_vehicle_use",
  "yellow_skull_spartan_player_traits_jump_modifier",
  "yellow_skull_spartan_player_traits_double_jump",
  "yellow_skull_spartan_player_traits_motion_tracker",
  "yellow_skull_spartan_player_traits_motion_tracker_range",
  "yellow_skull_spartan_player_traits_directional_damage",
  "yellow_skull_spartan_player_traits_waypoint",
  "yellow_skull_spartan_player_traits_active_camo",
  "yellow_skull_spartan_player_traits_visual",
  "yellow_skull_spartan_player_traits_forced_change_colors",
  "yellow_skull_spartan_player_traits_gamertag_visibility",
  "yellow_skull_elite_player_traits_shld_dmg_resistance",
  "yellow_skull_elite_player_traits_body_multiplier",
  "yellow_skull_elite_player_traits_body_recharge_rate",
  "yellow_skull_elite_player_traits_shld_multiplier",
  "yellow_skull_elite_player_traits_shld_recharge_rate",
  "yellow_skull_elite_player_traits_overshld_recharge_rate",
  "yellow_skull_elite_player_traits_headshot_immunity",
  "yellow_skull_elite_player_traits_assassination_immunity",
  "yellow_skull_elite_player_traits_deathless",
  "yellow_skull_elite_player_traits_vampirism",
  "yellow_skull_elite_player_traits_dmg_modifier_percentage",
  "yellow_skull_elite_player_traits_melee_dmg_modifier_percentage",
  "yellow_skull_elite_player_traits_initial_primary_weapon",
  "yellow_skull_elite_player_traits_initial_secondary_weapon",
  "yellow_skull_elite_player_traits_initial_equipment",
  "yellow_skull_elite_player_traits_initial_grenade_count",
  "yellow_skull_elite_player_traits_recharging_grenades",
  "yellow_skull_elite_player_traits_infinite_ammo",
  "yellow_skull_elite_player_traits_infinite_equipment",
  "yellow_skull_elite_player_traits_weapon_pickup",
  "yellow_skull_elite_player_traits_equipment_usage",
  "yellow_skull_elite_player_traits_equipment_drops",
  "yellow_skull_elite_player_traits_walking_speed",
  "yellow_skull_elite_player_traits_personal_gravity",
  "yellow_skull_elite_player_traits_vehicle_use",
  "yellow_skull_elite_player_traits_jump_modifier",
  "yellow_skull_elite_player_traits_double_jump",
  "yellow_skull_elite_player_traits_motion_tracker",
  "yellow_skull_elite_player_traits_motion_tracker_range",
  "yellow_skull_elite_player_traits_directional_damage",
  "yellow_skull_elite_player_traits_waypoint",
  "yellow_skull_elite_player_traits_active_camo",
  "yellow_skull_elite_player_traits_visual",
  "yellow_skull_elite_player_traits_forced_change_colors",
  "yellow_skull_elite_player_traits_gamertag_visibility",
  "yellow_skull_ai_traits_vision",
  "yellow_skull_ai_traits_hearing",
  "yellow_skull_ai_traits_luck",
  "yellow_skull_ai_traits_weapon",
  "yellow_skull_ai_traits_grenades",
  "yellow_skull_ai_traits_equipment_drop",
  "yellow_skull_ai_traits_ai_assassination_immunity",
  "yellow_skull_ai_traits_ai_headshot_immunity",
  "yellow_skull_ai_traits_ai_damage_resistance",
  "yellow_skull_ai_traits_ai_damage_modifier",
  "blue_skull_spartan_player_traits_shld_dmg_resistance",
  "blue_skull_spartan_player_traits_body_multiplier",
  "blue_skull_spartan_player_traits_body_recharge_rate",
  "blue_skull_spartan_player_traits_shld_multiplier",
  "blue_skull_spartan_player_traits_shld_recharge_rate",
  "blue_skull_spartan_player_traits_overshld_recharge_rate",
  "blue_skull_spartan_player_traits_headshot_immunity",
  "blue_skull_spartan_player_traits_assassination_immunity",
  "blue_skull_spartan_player_traits_deathless",
  "blue_skull_spartan_player_traits_vampirism",
  "blue_skull_spartan_player_traits_dmg_modifier_percentage",
  "blue_skull_spartan_player_traits_melee_dmg_modifier_percentage",
  "blue_skull_spartan_player_traits_initial_primary_weapon",
  "blue_skull_spartan_player_traits_initial_secondary_weapon",
  "blue_skull_spartan_player_traits_initial_equipment",
  "blue_skull_spartan_player_traits_initial_grenade_count",
  "blue_skull_spartan_player_traits_recharging_grenades",
  "blue_skull_spartan_player_traits_infinite_ammo",
  "blue_skull_spartan_player_traits_infinite_equipment",
  "blue_skull_spartan_player_traits_weapon_pickup",
  "blue_skull_spartan_player_traits_equipment_usage",
  "blue_skull_spartan_player_traits_equipment_drops",
  "blue_skull_spartan_player_traits_walking_speed",
  "blue_skull_spartan_player_traits_personal_gravity",
  "blue_skull_spartan_player_traits_vehicle_use",
  "blue_skull_spartan_player_traits_jump_modifier",
  "blue_skull_spartan_player_traits_double_jump",
  "blue_skull_spartan_player_traits_motion_tracker",
  "blue_skull_spartan_player_traits_motion_tracker_range",
  "blue_skull_spartan_player_traits_directional_damage",
  "blue_skull_spartan_player_traits_waypoint",
  "blue_skull_spartan_player_traits_active_camo",
  "blue_skull_spartan_player_traits_visual",
  "blue_skull_spartan_player_traits_forced_change_colors",
  "blue_skull_spartan_player_traits_gamertag_visibility",
  "blue_skull_elite_player_traits_shld_dmg_resistance",
  "blue_skull_elite_player_traits_body_multiplier",
  "blue_skull_elite_player_traits_body_recharge_rate",
  "blue_skull_elite_player_traits_shld_multiplier",
  "blue_skull_elite_player_traits_shld_recharge_rate",
  "blue_skull_elite_player_traits_overshld_recharge_rate",
  "blue_skull_elite_player_traits_headshot_immunity",
  "blue_skull_elite_player_traits_assassination_immunity",
  "blue_skull_elite_player_traits_deathless",
  "blue_skull_elite_player_traits_vampirism",
  "blue_skull_elite_player_traits_dmg_modifier_percentage",
  "blue_skull_elite_player_traits_melee_dmg_modifier_percentage",
  "blue_skull_elite_player_traits_initial_primary_weapon",
  "blue_skull_elite_player_traits_initial_secondary_weapon",
  "blue_skull_elite_player_traits_initial_equipment",
  "blue_skull_elite_player_traits_initial_grenade_count",
  "blue_skull_elite_player_traits_recharging_grenades",
  "blue_skull_elite_player_traits_infinite_ammo",
  "blue_skull_elite_player_traits_infinite_equipment",
  "blue_skull_elite_player_traits_weapon_pickup",
  "blue_skull_elite_player_traits_equipment_usage",
  "blue_skull_elite_player_traits_equipment_drops",
  "blue_skull_elite_player_traits_walking_speed",
  "blue_skull_elite_player_traits_personal_gravity",
  "blue_skull_elite_player_traits_vehicle_use",
  "blue_skull_elite_player_traits_jump_modifier",
  "blue_skull_elite_player_traits_double_jump",
  "blue_skull_elite_player_traits_motion_tracker",
  "blue_skull_elite_player_traits_motion_tracker_range",
  "blue_skull_elite_player_traits_directional_damage",
  "blue_skull_elite_player_traits_waypoint",
  "blue_skull_elite_player_traits_active_camo",
  "blue_skull_elite_player_traits_visual",
  "blue_skull_elite_player_traits_forced_change_colors",
  "blue_skull_elite_player_traits_gamertag_visibility",
  "blue_skull_ai_traits_vision",
  "blue_skull_ai_traits_hearing",
  "blue_skull_ai_traits_luck",
  "blue_skull_ai_traits_weapon",
  "blue_skull_ai_traits_grenades",
  "blue_skull_ai_traits_equipment_drop",
  "blue_skull_ai_traits_ai_assassination_immunity",
  "blue_skull_ai_traits_ai_headshot_immunity",
  "blue_skull_ai_traits_ai_damage_resistance",
  "blue_skull_ai_traits_ai_damage_modifier",
  "survival_round_template_skull0",
  "survival_round_template_skull1",
  "survival_round_template_skull2",
  "survival_round_template_skull3",
  "survival_round_template_skull4",
  "survival_round_template_skull5",
  "survival_round_template_skull6",
  "survival_round_template_skull7",
  "survival_round_template_skull8",
  "survival_round_template_skull9",
  "survival_round_template_skull10",
  "survival_round_template_skull11",
  "survival_round_template_skull12",
  "survival_round_template_skull13",
  "survival_round_template_skull14",
  "survival_round_template_skull15",
  "survival_round_template_skull16",
  "survival_round_template_skull17",
  "survival_round_template_initial_wave_delivered_via_dropship",
  "survival_round_template_initial_wave_wave_squad_advance_type",
  "survival_round_template_initial_wave_squad_type0",
  "survival_round_template_initial_wave_squad_type1",
  "survival_round_template_initial_wave_squad_type2",
  "survival_round_template_initial_wave_squad_type3",
  "survival_round_template_initial_wave_squad_type4",
  "survival_round_template_initial_wave_squad_type5",
  "survival_round_template_initial_wave_squad_type6",
  "survival_round_template_initial_wave_squad_type7",
  "survival_round_template_initial_wave_squad_type8",
  "survival_round_template_initial_wave_squad_type9",
  "survival_round_template_initial_wave_squad_type10",
  "survival_round_template_initial_wave_squad_type11",
  "survival_round_template_primary_wave_delivered_via_dropship",
  "survival_round_template_primary_wave_wave_squad_advance_type",
  "survival_round_template_primary_wave_squad_type0",
  "survival_round_template_primary_wave_squad_type1",
  "survival_round_template_primary_wave_squad_type2",
  "survival_round_template_primary_wave_squad_type3",
  "survival_round_template_primary_wave_squad_type4",
  "survival_round_template_primary_wave_squad_type5",
  "survival_round_template_primary_wave_squad_type6",
  "survival_round_template_primary_wave_squad_type7",
  "survival_round_template_primary_wave_squad_type8",
  "survival_round_template_primary_wave_squad_type9",
  "survival_round_template_primary_wave_squad_type10",
  "survival_round_template_primary_wave_squad_type11",
  "survival_round_template_boss_wave_delivered_via_dropship",
  "survival_round_template_boss_wave_wave_squad_advance_type",
  "survival_round_template_boss_wave_squad_type0",
  "survival_round_template_boss_wave_squad_type1",
  "survival_round_template_boss_wave_squad_type2",
  "survival_round_template_boss_wave_squad_type3",
  "survival_round_template_boss_wave_squad_type4",
  "survival_round_template_boss_wave_squad_type5",
  "survival_round_template_boss_wave_squad_type6",
  "survival_round_template_boss_wave_squad_type7",
  "survival_round_template_boss_wave_squad_type8",
  "survival_round_template_boss_wave_squad_type9",
  "survival_round_template_boss_wave_squad_type10",
  "survival_round_template_boss_wave_squad_type11",
  "spartan_loadouts_enabled",
  "spartan_loadouts_tier1_loadout0_enabled",
  "spartan_loadouts_tier1_loadout0_name",
  "spartan_loadouts_tier1_loadout0_primary",
  "spartan_loadouts_tier1_loadout0_secondary",
  "spartan_loadouts_tier1_loadout0_equipment",
  "spartan_loadouts_tier1_loadout0_grenades",
  "spartan_loadouts_tier1_loadout1_enabled",
  "spartan_loadouts_tier1_loadout1_name",
  "spartan_loadouts_tier1_loadout1_primary",
  "spartan_loadouts_tier1_loadout1_secondary",
  "spartan_loadouts_tier1_loadout1_equipment",
  "spartan_loadouts_tier1_loadout1_grenades",
  "spartan_loadouts_tier1_loadout2_enabled",
  "spartan_loadouts_tier1_loadout2_name",
  "spartan_loadouts_tier1_loadout2_primary",
  "spartan_loadouts_tier1_loadout2_secondary",
  "spartan_loadouts_tier1_loadout2_equipment",
  "spartan_loadouts_tier1_loadout2_grenades",
  "spartan_loadouts_tier1_loadout3_enabled",
  "spartan_loadouts_tier1_loadout3_name",
  "spartan_loadouts_tier1_loadout3_primary",
  "spartan_loadouts_tier1_loadout3_secondary",
  "spartan_loadouts_tier1_loadout3_equipment",
  "spartan_loadouts_tier1_loadout3_grenades",
  "spartan_loadouts_tier1_loadout4_enabled",
  "spartan_loadouts_tier1_loadout4_name",
  "spartan_loadouts_tier1_loadout4_primary",
  "spartan_loadouts_tier1_loadout4_secondary",
  "spartan_loadouts_tier1_loadout4_equipment",
  "spartan_loadouts_tier1_loadout4_grenades",
  "spartan_loadouts_tier2_loadout0_enabled",
  "spartan_loadouts_tier2_loadout0_name",
  "spartan_loadouts_tier2_loadout0_primary",
  "spartan_loadouts_tier2_loadout0_secondary",
  "spartan_loadouts_tier2_loadout0_equipment",
  "spartan_loadouts_tier2_loadout0_grenades",
  "spartan_loadouts_tier2_loadout1_enabled",
  "spartan_loadouts_tier2_loadout1_name",
  "spartan_loadouts_tier2_loadout1_primary",
  "spartan_loadouts_tier2_loadout1_secondary",
  "spartan_loadouts_tier2_loadout1_equipment",
  "spartan_loadouts_tier2_loadout1_grenades",
  "spartan_loadouts_tier2_loadout2_enabled",
  "spartan_loadouts_tier2_loadout2_name",
  "spartan_loadouts_tier2_loadout2_primary",
  "spartan_loadouts_tier2_loadout2_secondary",
  "spartan_loadouts_tier2_loadout2_equipment",
  "spartan_loadouts_tier2_loadout2_grenades",
  "spartan_loadouts_tier2_loadout3_enabled",
  "spartan_loadouts_tier2_loadout3_name",
  "spartan_loadouts_tier2_loadout3_primary",
  "spartan_loadouts_tier2_loadout3_secondary",
  "spartan_loadouts_tier2_loadout3_equipment",
  "spartan_loadouts_tier2_loadout3_grenades",
  "spartan_loadouts_tier2_loadout4_enabled",
  "spartan_loadouts_tier2_loadout4_name",
  "spartan_loadouts_tier2_loadout4_primary",
  "spartan_loadouts_tier2_loadout4_secondary",
  "spartan_loadouts_tier2_loadout4_equipment",
  "spartan_loadouts_tier2_loadout4_grenades",
  "spartan_loadouts_tier3_loadout0_enabled",
  "spartan_loadouts_tier3_loadout0_name",
  "spartan_loadouts_tier3_loadout0_primary",
  "spartan_loadouts_tier3_loadout0_secondary",
  "spartan_loadouts_tier3_loadout0_equipment",
  "spartan_loadouts_tier3_loadout0_grenades",
  "spartan_loadouts_tier3_loadout1_enabled",
  "spartan_loadouts_tier3_loadout1_name",
  "spartan_loadouts_tier3_loadout1_primary",
  "spartan_loadouts_tier3_loadout1_secondary",
  "spartan_loadouts_tier3_loadout1_equipment",
  "spartan_loadouts_tier3_loadout1_grenades",
  "spartan_loadouts_tier3_loadout2_enabled",
  "spartan_loadouts_tier3_loadout2_name",
  "spartan_loadouts_tier3_loadout2_primary",
  "spartan_loadouts_tier3_loadout2_secondary",
  "spartan_loadouts_tier3_loadout2_equipment",
  "spartan_loadouts_tier3_loadout2_grenades",
  "spartan_loadouts_tier3_loadout3_enabled",
  "spartan_loadouts_tier3_loadout3_name",
  "spartan_loadouts_tier3_loadout3_primary",
  "spartan_loadouts_tier3_loadout3_secondary",
  "spartan_loadouts_tier3_loadout3_equipment",
  "spartan_loadouts_tier3_loadout3_grenades",
  "spartan_loadouts_tier3_loadout4_enabled",
  "spartan_loadouts_tier3_loadout4_name",
  "spartan_loadouts_tier3_loadout4_primary",
  "spartan_loadouts_tier3_loadout4_secondary",
  "spartan_loadouts_tier3_loadout4_equipment",
  "spartan_loadouts_tier3_loadout4_grenades",
  "elite_loadouts_enabled",
  "elite_loadouts_tier1_loadout0_enabled",
  "elite_loadouts_tier1_loadout0_name",
  "elite_loadouts_tier1_loadout0_primary",
  "elite_loadouts_tier1_loadout0_secondary",
  "elite_loadouts_tier1_loadout0_equipment",
  "elite_loadouts_tier1_loadout0_grenades",
  "elite_loadouts_tier1_loadout1_enabled",
  "elite_loadouts_tier1_loadout1_name",
  "elite_loadouts_tier1_loadout1_primary",
  "elite_loadouts_tier1_loadout1_secondary",
  "elite_loadouts_tier1_loadout1_equipment",
  "elite_loadouts_tier1_loadout1_grenades",
  "elite_loadouts_tier1_loadout2_enabled",
  "elite_loadouts_tier1_loadout2_name",
  "elite_loadouts_tier1_loadout2_primary",
  "elite_loadouts_tier1_loadout2_secondary",
  "elite_loadouts_tier1_loadout2_equipment",
  "elite_loadouts_tier1_loadout2_grenades",
  "elite_loadouts_tier1_loadout3_enabled",
  "elite_loadouts_tier1_loadout3_name",
  "elite_loadouts_tier1_loadout3_primary",
  "elite_loadouts_tier1_loadout3_secondary",
  "elite_loadouts_tier1_loadout3_equipment",
  "elite_loadouts_tier1_loadout3_grenades",
  "elite_loadouts_tier1_loadout4_enabled",
  "elite_loadouts_tier1_loadout4_name",
  "elite_loadouts_tier1_loadout4_primary",
  "elite_loadouts_tier1_loadout4_secondary",
  "elite_loadouts_tier1_loadout4_equipment",
  "elite_loadouts_tier1_loadout4_grenades",
  "elite_loadouts_tier2_loadout0_enabled",
  "elite_loadouts_tier2_loadout0_name",
  "elite_loadouts_tier2_loadout0_primary",
  "elite_loadouts_tier2_loadout0_secondary",
  "elite_loadouts_tier2_loadout0_equipment",
  "elite_loadouts_tier2_loadout0_grenades",
  "elite_loadouts_tier2_loadout1_enabled",
  "elite_loadouts_tier2_loadout1_name",
  "elite_loadouts_tier2_loadout1_primary",
  "elite_loadouts_tier2_loadout1_secondary",
  "elite_loadouts_tier2_loadout1_equipment",
  "elite_loadouts_tier2_loadout1_grenades",
  "elite_loadouts_tier2_loadout2_enabled",
  "elite_loadouts_tier2_loadout2_name",
  "elite_loadouts_tier2_loadout2_primary",
  "elite_loadouts_tier2_loadout2_secondary",
  "elite_loadouts_tier2_loadout2_equipment",
  "elite_loadouts_tier2_loadout2_grenades",
  "elite_loadouts_tier2_loadout3_enabled",
  "elite_loadouts_tier2_loadout3_name",
  "elite_loadouts_tier2_loadout3_primary",
  "elite_loadouts_tier2_loadout3_secondary",
  "elite_loadouts_tier2_loadout3_equipment",
  "elite_loadouts_tier2_loadout3_grenades",
  "elite_loadouts_tier2_loadout4_enabled",
  "elite_loadouts_tier2_loadout4_name",
  "elite_loadouts_tier2_loadout4_primary",
  "elite_loadouts_tier2_loadout4_secondary",
  "elite_loadouts_tier2_loadout4_equipment",
  "elite_loadouts_tier2_loadout4_grenades",
  "elite_loadouts_tier3_loadout0_enabled",
  "elite_loadouts_tier3_loadout0_name",
  "elite_loadouts_tier3_loadout0_primary",
  "elite_loadouts_tier3_loadout0_secondary",
  "elite_loadouts_tier3_loadout0_equipment",
  "elite_loadouts_tier3_loadout0_grenades",
  "elite_loadouts_tier3_loadout1_enabled",
  "elite_loadouts_tier3_loadout1_name",
  "elite_loadouts_tier3_loadout1_primary",
  "elite_loadouts_tier3_loadout1_secondary",
  "elite_loadouts_tier3_loadout1_equipment",
  "elite_loadouts_tier3_loadout1_grenades",
  "elite_loadouts_tier3_loadout2_enabled",
  "elite_loadouts_tier3_loadout2_name",
  "elite_loadouts_tier3_loadout2_primary",
  "elite_loadouts_tier3_loadout2_secondary",
  "elite_loadouts_tier3_loadout2_equipment",
  "elite_loadouts_tier3_loadout2_grenades",
  "elite_loadouts_tier3_loadout3_enabled",
  "elite_loadouts_tier3_loadout3_name",
  "elite_loadouts_tier3_loadout3_primary",
  "elite_loadouts_tier3_loadout3_secondary",
  "elite_loadouts_tier3_loadout3_equipment",
  "elite_loadouts_tier3_loadout3_grenades",
  "elite_loadouts_tier3_loadout4_enabled",
  "elite_loadouts_tier3_loadout4_name",
  "elite_loadouts_tier3_loadout4_primary",
  "elite_loadouts_tier3_loadout4_secondary",
  "elite_loadouts_tier3_loadout4_equipment",
  "elite_loadouts_tier3_loadout4_grenades",
  "k_number_of_rtx_editable_game_variant_parameters",
  "survival_turn_count",
] as const;

export type s_game_variant_parameter_flags = BitfieldOf<
  typeof k_game_variant_parameter_flags
>;

@c.class()
export class c_game_engine_custom_variant_tu1_settings {
  @c.field(
    c.u32().transform(
      (raw: number) => bitfieldFromRaw(raw, k_game_variant_tu1_flags),
      (flags: e_game_variant_tu1_flags) =>
        bitfieldToRaw(flags, k_game_variant_tu1_flags)
    )
  )
  m_flags: e_game_variant_tu1_flags = {
    always_spillover_damage: false,
    armor_lock_stickies_remain: false,
    attached_damage_bypass_shields: false,
    active_camo_override_energy_curve: false,
    sword_gun_clang_kills: false,
    magnum_is_automatic: false,
    unknown: false,
  };
  @c.field(c.f32())
  m_precision_bloom = 1;
  @c.field(c.f32())
  m_armor_lock_damage_drain = 0.2;
  @c.field(c.f32())
  m_armor_lock_damage_drain_limit = 0.7;
  @c.field(c.f32())
  m_active_camo_energy_curve_min = 0;
  @c.field(c.f32())
  m_active_camo_energy_curve_max = 0;
  @c.field(c.f32())
  m_magnum_damage = 1;
  @c.field(c.f32())
  m_magnum_fire_delay = 1;
  initialize_to_default(): void {
    Object.assign(this, new c_game_engine_custom_variant_tu1_settings());
  }
  decode(bitstream: c_bitstream_reader): void {
    this.m_flags = bitfieldFromRaw(
      bitstream.read_integer("flags", 32),
      k_game_variant_tu1_flags
    );
    this.m_precision_bloom = bitstream.read_quantized_real(
      0,
      2,
      8,
      false,
      true
    );
    this.m_armor_lock_damage_drain = bitstream.read_quantized_real(
      0,
      2,
      8,
      false,
      true
    );
    this.m_armor_lock_damage_drain_limit = bitstream.read_quantized_real(
      0,
      2,
      8,
      false,
      true
    );
    this.m_active_camo_energy_curve_min = bitstream.read_quantized_real(
      0,
      2,
      8,
      false,
      true
    );
    this.m_active_camo_energy_curve_max = bitstream.read_quantized_real(
      0,
      2,
      8,
      false,
      true
    );
    this.m_magnum_damage = bitstream.read_quantized_real(0, 10, 8, false, true);
    this.m_magnum_fire_delay = bitstream.read_quantized_real(
      0,
      10,
      8,
      false,
      true
    );
  }
  encode(bitstream: c_bitstream_writer): void {
    bitstream.write_integer(
      bitfieldToRaw(this.m_flags, k_game_variant_tu1_flags),
      32
    );
    bitstream.write_quantized_real(
      this.m_precision_bloom,
      0,
      2,
      8,
      false,
      true
    );
    bitstream.write_quantized_real(
      this.m_armor_lock_damage_drain,
      0,
      2,
      8,
      false,
      true
    );
    bitstream.write_quantized_real(
      this.m_armor_lock_damage_drain_limit,
      0,
      2,
      8,
      false,
      true
    );
    bitstream.write_quantized_real(
      this.m_active_camo_energy_curve_min,
      0,
      2,
      8,
      false,
      true
    );
    bitstream.write_quantized_real(
      this.m_active_camo_energy_curve_max,
      0,
      2,
      8,
      false,
      true
    );
    bitstream.write_quantized_real(this.m_magnum_damage, 0, 10, 8, false, true);
    bitstream.write_quantized_real(
      this.m_magnum_fire_delay,
      0,
      10,
      8,
      false,
      true
    );
  }
}

export const k_game_engine_custom_variant_encoding_version = 107;

/** MegaloEdit `EngineCategories` / engine_data `category` values. */
export enum e_game_engine_category {
  none = -1,
  ctf = 0,
  slayer = 1,
  oddball = 2,
  koth = 3,
  juggernaut = 4,
  territories = 5,
  assault = 6,
  infection = 7,
  vip = 8,
  invasion = 9,
  stockpile = 10,
  action_sack = 11,
  race = 12,
  headhunter = 13,
  wip = 14,
  dogfight = 15,
  insane = 16,
  bungie = 17,
  ms343 = 18,
  heroic = 19,
  legendary = 20,
  mythic = 21,
  mantis = 22,
  shishka = 23,
  huevos = 24,
  jonnyo = 25,
  dangerboy = 26,
  holiday = 27,
  community = 28,
  matchmaking = 29,
  pre_game_warm_up = 30,
}

@c.class()
export class c_game_engine_custom_variant {
  @c.field(c_game_engine_base_variant)
  m_base_variant = new c_game_engine_base_variant();
  @c.field(
    string_table_field(
      () => new c_string_table(112, 0x4c00, 15, 15, 7),
      112,
      19456
    )
  )
  m_script_strings = new c_string_table(112, 0x4c00, 15, 15, 7);
  @c.field(c.i32())
  m_encoding_version = 0;
  @c.field(
    counted_array<s_player_trait_option>(s_player_trait_option, 16, "i32"),
    { padBefore: 4 }
  )
  m_player_traits: s_player_trait_option[] = [];
  @c.field(user_defined_options_field())
  m_user_defined_options: s_user_defined_option[] = [];
  @c.field(s_custom_game_engine_definition)
  m_game_engine = new s_custom_game_engine_definition();
  @c.field(c.i32())
  m_base_name_string_index = 0;
  @c.field(
    c
      .u32()
      .array(40)
      .transform(
        (words: number[]) =>
          bigBitfieldFromWords(words, k_game_variant_parameter_flags),
        (flags: s_game_variant_parameter_flags) =>
          bigBitfieldToWords(flags, k_game_variant_parameter_flags) as never
      )
  )
  m_base_variant_parameters_locked: s_game_variant_parameter_flags =
    defaultBigBitfield(k_game_variant_parameter_flags);
  @c.field(
    c
      .u32()
      .array(40)
      .transform(
        (words: number[]) =>
          bigBitfieldFromWords(words, k_game_variant_parameter_flags),
        (flags: s_game_variant_parameter_flags) =>
          bigBitfieldToWords(flags, k_game_variant_parameter_flags) as never
      )
  )
  m_base_variant_parameters_hidden: s_game_variant_parameter_flags =
    defaultBigBitfield(k_game_variant_parameter_flags);
  @c.field(
    c.u32().transform(
      (raw: number) => bigFlagsFromWords([raw], 32),
      (flags: boolean[]) => bigFlagsToWords(flags)[0]!
    )
  )
  m_user_defined_options_locked: boolean[] = Array.from(
    { length: 32 },
    () => false
  );
  @c.field(
    c.u32().transform(
      (raw: number) => bigFlagsFromWords([raw], 32),
      (flags: boolean[]) => bigFlagsToWords(flags)[0]!
    )
  )
  m_user_defined_options_hidden: boolean[] = Array.from(
    { length: 32 },
    () => false
  );
  @c.field(
    string_table_field(() => new c_string_table(1, 0x180, 9, 9, 1), 1, 384)
  )
  m_localized_name = new c_string_table(1, 0x180, 9, 9, 1);
  @c.field(
    string_table_field(() => new c_string_table(1, 0xc00, 12, 12, 1), 1, 3072)
  )
  m_localized_description = new c_string_table(1, 0xc00, 12, 12, 1);
  @c.field(
    string_table_field(() => new c_string_table(1, 0x180, 9, 9, 1), 1, 384)
  )
  m_localized_category = new c_string_table(1, 0x180, 9, 9, 1);
  @c.field(c.i32())
  m_engine_category: e_game_engine_category = e_game_engine_category.ctf;
  @c.field(c.i32())
  m_engine_icon = 0;
  @c.field(c_megalogamengine_map_permissions)
  m_map_permissions = new c_megalogamengine_map_permissions();
  @c.field(s_game_engine_player_rating_parameters)
  m_player_ratings = new s_game_engine_player_rating_parameters();
  @c.field(c.i16())
  m_score_to_win_round = 0;
  @c.field(c.bool())
  m_fire_teams_enabled = false;
  @c.field(c.bool())
  m_symmetric_gametype = false;
  @c.field(c_game_engine_custom_variant_tu1_settings)
  m_tu1_settings = new c_game_engine_custom_variant_tu1_settings();
  m_build_number = 0;
  initialize(): void {
    Object.assign(this, new c_game_engine_custom_variant());
    this.m_encoding_version = k_game_engine_custom_variant_encoding_version;
    this.m_base_variant.initialize();
    this.m_base_variant.m_miscellaneous_options.m_flags.round_reset_map = true;
    this.m_base_variant.m_miscellaneous_options.m_flags.round_reset_players = true;
    this.m_player_ratings.initialize_to_default();
    this.m_map_permissions.initialize();
    this.m_game_engine.initialize();
    this.m_tu1_settings.initialize_to_default();
  }
  decode(bitstream: c_bitstream_reader): void {
    this.m_encoding_version = bitstream.read_signed_integer(
      "encoding-version",
      32
    );
    this.m_build_number = bitstream.read_signed_integer("version", 32);
    this.m_base_variant.decode(bitstream);
    const player_trait_count = bitstream.read_integer("player-trait-count", 5);
    for (let i = 0; i < player_trait_count; i++) {
      const traits = new s_player_trait_option();
      traits.decode(bitstream);
      this.m_player_traits.push(traits);
    }
    const user_defined_option_count = bitstream.read_integer(
      "user-defined-option-count",
      5
    );
    for (let i = 0; i < user_defined_option_count; i++) {
      const option = new s_user_defined_option();
      option.decode(bitstream);
      this.m_user_defined_options.push(option);
    }
    this.m_script_strings.decode(bitstream);
    this.m_base_name_string_index = bitstream.read_integer(
      "base-name-string-index",
      7
    );
    this.m_localized_name.decode(bitstream);
    this.m_localized_description.decode(bitstream);
    this.m_localized_category.decode(bitstream);
    this.m_engine_icon = bitstream.read_integer("engine-icon-index", 5) - 1;
    this.m_engine_category = (bitstream.read_integer("engine-category", 5) -
      1) as e_game_engine_category;
    this.m_map_permissions.decode(bitstream);
    this.m_player_ratings.decode(bitstream);
    this.m_score_to_win_round = bitstream.read_signed_integer(
      "score-to-win-round",
      16
    );
    this.m_fire_teams_enabled = bitstream.read_bool("fire-teams-enabled");
    this.m_symmetric_gametype = bitstream.read_bool("symmetric-gametype");
    this.m_base_variant_parameters_locked = decodeBigBitfield(
      bitstream,
      "base-variant-parameters-locked",
      k_game_variant_parameter_flags
    );
    this.m_base_variant_parameters_hidden = decodeBigBitfield(
      bitstream,
      "base-variant-parameters-hidden",
      k_game_variant_parameter_flags
    );
    this.m_user_defined_options_locked = bitstream.read_big_flags(
      "user-defined-options-locked",
      32
    );
    this.m_user_defined_options_hidden = bitstream.read_big_flags(
      "user-defined-options-hidden",
      32
    );
    this.m_game_engine.decode(bitstream);
    if (this.m_encoding_version > 106) {
      this.m_tu1_settings.decode(bitstream);
    }
  }
  encode(bitstream: c_bitstream_writer): void {
    bitstream.write_signed_integer(this.m_encoding_version, 32);
    bitstream.write_signed_integer(this.m_build_number, 32);
    this.m_base_variant.encode(bitstream);
    bitstream.write_integer(this.m_player_traits.length, 5);
    for (const player_trait of this.m_player_traits) {
      player_trait.encode(bitstream);
    }
    bitstream.write_integer(this.m_user_defined_options.length, 5);
    for (const option of this.m_user_defined_options) {
      option.encode(bitstream);
    }
    this.m_script_strings.encode(bitstream);
    bitstream.write_integer(this.m_base_name_string_index, 7);
    this.m_localized_name.encode(bitstream);
    this.m_localized_description.encode(bitstream);
    this.m_localized_category.encode(bitstream);
    bitstream.write_integer(this.m_engine_icon + 1, 5);
    bitstream.write_integer(this.m_engine_category + 1, 5);
    this.m_map_permissions.encode(bitstream);
    this.m_player_ratings.encode(bitstream);
    bitstream.write_signed_integer(this.m_score_to_win_round, 16);
    bitstream.write_bool(this.m_fire_teams_enabled);
    bitstream.write_bool(this.m_symmetric_gametype);
    encodeBigBitfield(
      bitstream,
      this.m_base_variant_parameters_locked,
      k_game_variant_parameter_flags,
      "base-variant-parameters-locked"
    );
    encodeBigBitfield(
      bitstream,
      this.m_base_variant_parameters_hidden,
      k_game_variant_parameter_flags,
      "base-variant-parameters-hidden"
    );
    bitstream.write_big_flags(
      this.m_user_defined_options_locked,
      "user-defined-options-locked"
    );
    bitstream.write_big_flags(
      this.m_user_defined_options_hidden,
      "user-defined-options-hidden"
    );
    this.m_game_engine.encode(bitstream);
    if (this.m_encoding_version > 106) {
      this.m_tu1_settings.encode(bitstream);
    }
  }
}

/** Matches `e_game_variant_parameter` in blf_lib. */
export enum e_game_variant_parameter {
  game_misc_score_to_win_round = 0,
  game_misc_teams = 1,
  game_misc_round_reset_map = 2,
  game_misc_round_time_limit = 3,
  game_misc_sudden_death_time_limit = 4,
  game_misc_perfection_enabled = 5,
  game_misc_round_limit = 6,
  game_misc_early_win_count = 7,
  game_respawn_inherit_timer = 8,
  game_respawn_with_teammate = 9,
  game_respawn_at_location = 10,
  game_respawn_on_kill = 11,
  game_respawn_lives_per_round = 12,
  game_respawn_team_lives_per_round = 13,
  game_respawn_respawn_time = 14,
  game_respawn_suicide_penalty = 15,
  game_respawn_betrayal_penalty = 16,
  game_respawn_growth = 17,
  game_respawn_initial_loadout_selection_time = 18,
  game_respawn_traits_duration = 19,
  respawn_shld_dmg_resistance = 20,
  respawn_body_multiplier = 21,
  respawn_body_recharge_rate = 22,
  respawn_shld_multiplier = 23,
  respawn_shld_recharge_rate = 24,
  respawn_overshld_recharge_rate = 25,
  respawn_headshot_immunity = 26,
  respawn_assassination_immunity = 27,
  respawn_deathless = 28,
  respawn_vampirism = 29,
  respawn_dmg_modifier_percentage = 30,
  respawn_melee_dmg_modifier_percentage = 31,
  respawn_initial_primary_weapon = 32,
  respawn_initial_secondary_weapon = 33,
  respawn_initial_equipment = 34,
  respawn_initial_grenade_count = 35,
  respawn_recharging_grenades = 36,
  respawn_infinite_ammo = 37,
  respawn_infinite_equipment = 38,
  respawn_weapon_pickup = 39,
  respawn_equipment_usage = 40,
  respawn_equipment_drops = 41,
  respawn_walking_speed = 42,
  respawn_personal_gravity = 43,
  respawn_vehicle_use = 44,
  respawn_jump_modifier = 45,
  respawn_double_jump = 46,
  respawn_motion_tracker = 47,
  respawn_motion_tracker_range = 48,
  respawn_directional_damage = 49,
  respawn_waypoint = 50,
  respawn_active_camo = 51,
  respawn_visual = 52,
  respawn_forced_change_colors = 53,
  respawn_gamertag_visibility = 54,
  game_social_observers = 55,
  game_social_team_changing = 56,
  game_social_friendly_fire = 57,
  game_social_betrayal_booting = 58,
  game_social_enemy_voice = 59,
  game_social_open_channel_voice = 60,
  game_social_dead_player_voice = 61,
  game_map_grenades = 62,
  game_map_equipment = 63,
  game_map_turrets = 64,
  game_map_shortcuts = 65,
  game_map_powerups = 66,
  game_map_indestructible_vehicles = 67,
  player_shld_dmg_resistance = 68,
  player_body_multiplier = 69,
  player_body_recharge_rate = 70,
  player_shld_multiplier = 71,
  player_shld_recharge_rate = 72,
  player_overshld_recharge_rate = 73,
  player_headshot_immunity = 74,
  player_assassination_immunity = 75,
  player_deathless = 76,
  player_vampirism = 77,
  player_dmg_modifier_percentage = 78,
  player_melee_dmg_modifier_percentage = 79,
  player_initial_primary_weapon = 80,
  player_initial_secondary_weapon = 81,
  player_initial_equipment = 82,
  player_initial_grenade_count = 83,
  player_recharging_grenades = 84,
  player_infinite_ammo = 85,
  player_infinite_equipment = 86,
  player_weapon_pickup = 87,
  player_equipment_usage = 88,
  player_equipment_drops = 89,
  player_walking_speed = 90,
  player_personal_gravity = 91,
  player_vehicle_use = 92,
  player_jump_modifier = 93,
  player_double_jump = 94,
  player_motion_tracker = 95,
  player_motion_tracker_range = 96,
  player_directional_damage = 97,
  player_waypoint = 98,
  player_active_camo = 99,
  player_visual = 100,
  player_forced_change_colors = 101,
  player_gamertag_visibility = 102,
  game_map_weapon_set = 103,
  game_map_vehicle_set = 104,
  red_powerup_shld_dmg_resistance = 105,
  red_powerup_body_multiplier = 106,
  red_powerup_body_recharge_rate = 107,
  red_powerup_shld_multiplier = 108,
  red_powerup_shld_recharge_rate = 109,
  red_powerup_overshld_recharge_rate = 110,
  red_powerup_headshot_immunity = 111,
  red_powerup_assassination_immunity = 112,
  red_powerup_deathless = 113,
  red_powerup_vampirism = 114,
  red_powerup_dmg_modifier_percentage = 115,
  red_powerup_melee_dmg_modifier_percentage = 116,
  red_powerup_initial_primary_weapon = 117,
  red_powerup_initial_secondary_weapon = 118,
  red_powerup_initial_equipment = 119,
  red_powerup_initial_grenade_count = 120,
  red_powerup_recharging_grenades = 121,
  red_powerup_infinite_ammo = 122,
  red_powerup_infinite_equipment = 123,
  red_powerup_weapon_pickup = 124,
  red_powerup_equipment_usage = 125,
  red_powerup_equipment_drops = 126,
  red_powerup_walking_speed = 127,
  red_powerup_personal_gravity = 128,
  red_powerup_vehicle_use = 129,
  red_powerup_jump_modifier = 130,
  red_powerup_double_jump = 131,
  red_powerup_motion_tracker = 132,
  red_powerup_motion_tracker_range = 133,
  red_powerup_directional_damage = 134,
  red_powerup_waypoint = 135,
  red_powerup_active_camo = 136,
  red_powerup_visual = 137,
  red_powerup_forced_change_colors = 138,
  red_powerup_gamertag_visibility = 139,
  blue_powerup_shld_dmg_resistance = 140,
  blue_powerup_body_multiplier = 141,
  blue_powerup_body_recharge_rate = 142,
  blue_powerup_shld_multiplier = 143,
  blue_powerup_shld_recharge_rate = 144,
  blue_powerup_overshld_recharge_rate = 145,
  blue_powerup_headshot_immunity = 146,
  blue_powerup_assassination_immunity = 147,
  blue_powerup_deathless = 148,
  blue_powerup_vampirism = 149,
  blue_powerup_dmg_modifier_percentage = 150,
  blue_powerup_melee_dmg_modifier_percentage = 151,
  blue_powerup_initial_primary_weapon = 152,
  blue_powerup_initial_secondary_weapon = 153,
  blue_powerup_initial_equipment = 154,
  blue_powerup_initial_grenade_count = 155,
  blue_powerup_recharging_grenades = 156,
  blue_powerup_infinite_ammo = 157,
  blue_powerup_infinite_equipment = 158,
  blue_powerup_weapon_pickup = 159,
  blue_powerup_equipment_usage = 160,
  blue_powerup_equipment_drops = 161,
  blue_powerup_walking_speed = 162,
  blue_powerup_personal_gravity = 163,
  blue_powerup_vehicle_use = 164,
  blue_powerup_jump_modifier = 165,
  blue_powerup_double_jump = 166,
  blue_powerup_motion_tracker = 167,
  blue_powerup_motion_tracker_range = 168,
  blue_powerup_directional_damage = 169,
  blue_powerup_waypoint = 170,
  blue_powerup_active_camo = 171,
  blue_powerup_visual = 172,
  blue_powerup_forced_change_colors = 173,
  blue_powerup_gamertag_visibility = 174,
  yellow_powerup_shld_dmg_resistance = 175,
  yellow_powerup_body_multiplier = 176,
  yellow_powerup_body_recharge_rate = 177,
  yellow_powerup_shld_multiplier = 178,
  yellow_powerup_shld_recharge_rate = 179,
  yellow_powerup_overshld_recharge_rate = 180,
  yellow_powerup_headshot_immunity = 181,
  yellow_powerup_assassination_immunity = 182,
  yellow_powerup_deathless = 183,
  yellow_powerup_vampirism = 184,
  yellow_powerup_dmg_modifier_percentage = 185,
  yellow_powerup_melee_dmg_modifier_percentage = 186,
  yellow_powerup_initial_primary_weapon = 187,
  yellow_powerup_initial_secondary_weapon = 188,
  yellow_powerup_initial_equipment = 189,
  yellow_powerup_initial_grenade_count = 190,
  yellow_powerup_recharging_grenades = 191,
  yellow_powerup_infinite_ammo = 192,
  yellow_powerup_infinite_equipment = 193,
  yellow_powerup_weapon_pickup = 194,
  yellow_powerup_equipment_usage = 195,
  yellow_powerup_equipment_drops = 196,
  yellow_powerup_walking_speed = 197,
  yellow_powerup_personal_gravity = 198,
  yellow_powerup_vehicle_use = 199,
  yellow_powerup_jump_modifier = 200,
  yellow_powerup_double_jump = 201,
  yellow_powerup_motion_tracker = 202,
  yellow_powerup_motion_tracker_range = 203,
  yellow_powerup_directional_damage = 204,
  yellow_powerup_waypoint = 205,
  yellow_powerup_active_camo = 206,
  yellow_powerup_visual = 207,
  yellow_powerup_forced_change_colors = 208,
  yellow_powerup_gamertag_visibility = 209,
  game_map_red_powerup_duration = 210,
  game_map_blue_powerup_duration = 211,
  game_map_yellow_powerup_duration = 212,
  sandbox_open_voice_channel = 213,
  sandbox_enter_editor_mode = 214,
  sandbox_respawn_time = 215,
  sandbox_editor_shld_dmg_resistance = 216,
  sandbox_editor_body_multiplier = 217,
  sandbox_editor_body_recharge_rate = 218,
  sandbox_editor_shld_multiplier = 219,
  sandbox_editor_shld_recharge_rate = 220,
  sandbox_editor_overshld_recharge_rate = 221,
  sandbox_editor_headshot_immunity = 222,
  sandbox_editor_assassination_immunity = 223,
  sandbox_editor_deathless = 224,
  sandbox_editor_vampirism = 225,
  sandbox_editor_dmg_modifier_percentage = 226,
  sandbox_editor_melee_dmg_modifier_percentage = 227,
  sandbox_editor_initial_primary_weapon = 228,
  sandbox_editor_initial_secondary_weapon = 229,
  sandbox_editor_initial_equipment = 230,
  sandbox_editor_initial_grenade_count = 231,
  sandbox_editor_recharging_grenades = 232,
  sandbox_editor_infinite_ammo = 233,
  sandbox_editor_infinite_equipment = 234,
  sandbox_editor_weapon_pickup = 235,
  sandbox_editor_equipment_usage = 236,
  sandbox_editor_equipment_drops = 237,
  sandbox_editor_walking_speed = 238,
  sandbox_editor_personal_gravity = 239,
  sandbox_editor_vehicle_use = 240,
  sandbox_editor_jump_modifier = 241,
  sandbox_editor_double_jump = 242,
  sandbox_editor_motion_tracker = 243,
  sandbox_editor_motion_tracker_range = 244,
  sandbox_editor_directional_damage = 245,
  sandbox_editor_waypoint = 246,
  sandbox_editor_active_camo = 247,
  sandbox_editor_visual = 248,
  sandbox_editor_forced_change_colors = 249,
  sandbox_editor_gamertag_visibility = 250,
  megalo_custom_1_shld_dmg_resistance = 251,
  megalo_custom_1_body_multiplier = 252,
  megalo_custom_1_body_recharge_rate = 253,
  megalo_custom_1_shld_multiplier = 254,
  megalo_custom_1_shld_recharge_rate = 255,
  megalo_custom_1_overshld_recharge_rate = 256,
  megalo_custom_1_headshot_immunity = 257,
  megalo_custom_1_assassination_immunity = 258,
  megalo_custom_1_deathless = 259,
  megalo_custom_1_vampirism = 260,
  megalo_custom_1_dmg_modifier_percentage = 261,
  megalo_custom_1_melee_dmg_modifier_percentage = 262,
  megalo_custom_1_initial_primary_weapon = 263,
  megalo_custom_1_initial_secondary_weapon = 264,
  megalo_custom_1_initial_equipment = 265,
  megalo_custom_1_initial_grenade_count = 266,
  megalo_custom_1_recharging_grenades = 267,
  megalo_custom_1_infinite_ammo = 268,
  megalo_custom_1_infinite_equipment = 269,
  megalo_custom_1_weapon_pickup = 270,
  megalo_custom_1_equipment_usage = 271,
  megalo_custom_1_equipment_drops = 272,
  megalo_custom_1_walking_speed = 273,
  megalo_custom_1_personal_gravity = 274,
  megalo_custom_1_vehicle_use = 275,
  megalo_custom_1_jump_modifier = 276,
  megalo_custom_1_double_jump = 277,
  megalo_custom_1_motion_tracker = 278,
  megalo_custom_1_motion_tracker_range = 279,
  megalo_custom_1_directional_damage = 280,
  megalo_custom_1_waypoint = 281,
  megalo_custom_1_active_camo = 282,
  megalo_custom_1_visual = 283,
  megalo_custom_1_forced_change_colors = 284,
  megalo_custom_1_gamertag_visibility = 285,
  megalo_custom_2_shld_dmg_resistance = 286,
  megalo_custom_2_body_multiplier = 287,
  megalo_custom_2_body_recharge_rate = 288,
  megalo_custom_2_shld_multiplier = 289,
  megalo_custom_2_shld_recharge_rate = 290,
  megalo_custom_2_overshld_recharge_rate = 291,
  megalo_custom_2_headshot_immunity = 292,
  megalo_custom_2_assassination_immunity = 293,
  megalo_custom_2_deathless = 294,
  megalo_custom_2_vampirism = 295,
  megalo_custom_2_dmg_modifier_percentage = 296,
  megalo_custom_2_melee_dmg_modifier_percentage = 297,
  megalo_custom_2_initial_primary_weapon = 298,
  megalo_custom_2_initial_secondary_weapon = 299,
  megalo_custom_2_initial_equipment = 300,
  megalo_custom_2_initial_grenade_count = 301,
  megalo_custom_2_recharging_grenades = 302,
  megalo_custom_2_infinite_ammo = 303,
  megalo_custom_2_infinite_equipment = 304,
  megalo_custom_2_weapon_pickup = 305,
  megalo_custom_2_equipment_usage = 306,
  megalo_custom_2_equipment_drops = 307,
  megalo_custom_2_walking_speed = 308,
  megalo_custom_2_personal_gravity = 309,
  megalo_custom_2_vehicle_use = 310,
  megalo_custom_2_jump_modifier = 311,
  megalo_custom_2_double_jump = 312,
  megalo_custom_2_motion_tracker = 313,
  megalo_custom_2_motion_tracker_range = 314,
  megalo_custom_2_directional_damage = 315,
  megalo_custom_2_waypoint = 316,
  megalo_custom_2_active_camo = 317,
  megalo_custom_2_visual = 318,
  megalo_custom_2_forced_change_colors = 319,
  megalo_custom_2_gamertag_visibility = 320,
  megalo_custom_3_shld_dmg_resistance = 321,
  megalo_custom_3_body_multiplier = 322,
  megalo_custom_3_body_recharge_rate = 323,
  megalo_custom_3_shld_multiplier = 324,
  megalo_custom_3_shld_recharge_rate = 325,
  megalo_custom_3_overshld_recharge_rate = 326,
  megalo_custom_3_headshot_immunity = 327,
  megalo_custom_3_assassination_immunity = 328,
  megalo_custom_3_deathless = 329,
  megalo_custom_3_vampirism = 330,
  megalo_custom_3_dmg_modifier_percentage = 331,
  megalo_custom_3_melee_dmg_modifier_percentage = 332,
  megalo_custom_3_initial_primary_weapon = 333,
  megalo_custom_3_initial_secondary_weapon = 334,
  megalo_custom_3_initial_equipment = 335,
  megalo_custom_3_initial_grenade_count = 336,
  megalo_custom_3_recharging_grenades = 337,
  megalo_custom_3_infinite_ammo = 338,
  megalo_custom_3_infinite_equipment = 339,
  megalo_custom_3_weapon_pickup = 340,
  megalo_custom_3_equipment_usage = 341,
  megalo_custom_3_equipment_drops = 342,
  megalo_custom_3_walking_speed = 343,
  megalo_custom_3_personal_gravity = 344,
  megalo_custom_3_vehicle_use = 345,
  megalo_custom_3_jump_modifier = 346,
  megalo_custom_3_double_jump = 347,
  megalo_custom_3_motion_tracker = 348,
  megalo_custom_3_motion_tracker_range = 349,
  megalo_custom_3_directional_damage = 350,
  megalo_custom_3_waypoint = 351,
  megalo_custom_3_active_camo = 352,
  megalo_custom_3_visual = 353,
  megalo_custom_3_forced_change_colors = 354,
  megalo_custom_3_gamertag_visibility = 355,
  megalo_custom_4_shld_dmg_resistance = 356,
  megalo_custom_4_body_multiplier = 357,
  megalo_custom_4_body_recharge_rate = 358,
  megalo_custom_4_shld_multiplier = 359,
  megalo_custom_4_shld_recharge_rate = 360,
  megalo_custom_4_overshld_recharge_rate = 361,
  megalo_custom_4_headshot_immunity = 362,
  megalo_custom_4_assassination_immunity = 363,
  megalo_custom_4_deathless = 364,
  megalo_custom_4_vampirism = 365,
  megalo_custom_4_dmg_modifier_percentage = 366,
  megalo_custom_4_melee_dmg_modifier_percentage = 367,
  megalo_custom_4_initial_primary_weapon = 368,
  megalo_custom_4_initial_secondary_weapon = 369,
  megalo_custom_4_initial_equipment = 370,
  megalo_custom_4_initial_grenade_count = 371,
  megalo_custom_4_recharging_grenades = 372,
  megalo_custom_4_infinite_ammo = 373,
  megalo_custom_4_infinite_equipment = 374,
  megalo_custom_4_weapon_pickup = 375,
  megalo_custom_4_equipment_usage = 376,
  megalo_custom_4_equipment_drops = 377,
  megalo_custom_4_walking_speed = 378,
  megalo_custom_4_personal_gravity = 379,
  megalo_custom_4_vehicle_use = 380,
  megalo_custom_4_jump_modifier = 381,
  megalo_custom_4_double_jump = 382,
  megalo_custom_4_motion_tracker = 383,
  megalo_custom_4_motion_tracker_range = 384,
  megalo_custom_4_directional_damage = 385,
  megalo_custom_4_waypoint = 386,
  megalo_custom_4_active_camo = 387,
  megalo_custom_4_visual = 388,
  megalo_custom_4_forced_change_colors = 389,
  megalo_custom_4_gamertag_visibility = 390,
  template_shld_dmg_resistance = 391,
  template_body_multiplier = 392,
  template_body_recharge_rate = 393,
  template_shld_multiplier = 394,
  template_shld_recharge_rate = 395,
  template_overshld_recharge_rate = 396,
  template_headshot_immunity = 397,
  template_assassination_immunity = 398,
  template_deathless = 399,
  template_vampirism = 400,
  template_dmg_modifier_percentage = 401,
  template_melee_dmg_modifier_percentage = 402,
  template_initial_primary_weapon = 403,
  template_initial_secondary_weapon = 404,
  template_initial_equipment = 405,
  template_initial_grenade_count = 406,
  template_recharging_grenades = 407,
  template_infinite_ammo = 408,
  template_infinite_equipment = 409,
  template_weapon_pickup = 410,
  template_equipment_usage = 411,
  template_equipment_drops = 412,
  template_walking_speed = 413,
  template_personal_gravity = 414,
  template_vehicle_use = 415,
  template_jump_modifier = 416,
  template_double_jump = 417,
  template_motion_tracker = 418,
  template_motion_tracker_range = 419,
  template_directional_damage = 420,
  template_waypoint = 421,
  template_active_camo = 422,
  template_visual = 423,
  template_forced_change_colors = 424,
  template_gamertag_visibility = 425,
  template_vision = 426,
  template_hearing = 427,
  template_luck = 428,
  template_weapon = 429,
  template_grenades = 430,
  template_equipment_drop = 431,
  template_ai_assassination_immunity = 432,
  template_ai_headshot_immunity = 433,
  template_ai_damage_resistance = 434,
  template_ai_damage_modifier = 435,
  survival_enable_scenario_hazards = 436,
  survival_enable_weapon_drops = 437,
  survival_enable_ammo_crates = 438,
  survival_generator_defend_all = 439,
  survival_generator_random_spawn = 440,
  survival_game_difficulty = 441,
  survival_set_count = 442,
  survival_bonus_lives_awarded = 443,
  survival_bonus_target = 444,
  survival_spartan_lives_on_elite_death = 445,
  survival_extra_life_score_target = 446,
  survival_shared_team_life_count = 447,
  survival_elite_life_count = 448,
  survival_maximum_lives = 449,
  survival_generator_count = 450,
  game_elite_respawn_inherit_timer = 451,
  game_elite_respawn_with_teammate = 452,
  game_elite_respawn_at_location = 453,
  game_elite_respawn_on_kill = 454,
  game_elite_respawn_lives_per_round = 455,
  game_elite_respawn_team_lives_per_round = 456,
  game_elite_respawn_respawn_time = 457,
  game_elite_respawn_suicide_penalty = 458,
  game_elite_respawn_betrayal_penalty = 459,
  game_elite_respawn_growth = 460,
  game_elite_respawn_initial_loadout_selection_time = 461,
  game_elite_respawn_traits_duration = 462,
  elite_respawn_shld_dmg_resistance = 463,
  elite_respawn_body_multiplier = 464,
  elite_respawn_body_recharge_rate = 465,
  elite_respawn_shld_multiplier = 466,
  elite_respawn_shld_recharge_rate = 467,
  elite_respawn_overshld_recharge_rate = 468,
  elite_respawn_headshot_immunity = 469,
  elite_respawn_assassination_immunity = 470,
  elite_respawn_deathless = 471,
  elite_respawn_vampirism = 472,
  elite_respawn_dmg_modifier_percentage = 473,
  elite_respawn_melee_dmg_modifier_percentage = 474,
  elite_respawn_initial_primary_weapon = 475,
  elite_respawn_initial_secondary_weapon = 476,
  elite_respawn_initial_equipment = 477,
  elite_respawn_initial_grenade_count = 478,
  elite_respawn_recharging_grenades = 479,
  elite_respawn_infinite_ammo = 480,
  elite_respawn_infinite_equipment = 481,
  elite_respawn_weapon_pickup = 482,
  elite_respawn_equipment_usage = 483,
  elite_respawn_equipment_drops = 484,
  elite_respawn_walking_speed = 485,
  elite_respawn_personal_gravity = 486,
  elite_respawn_vehicle_use = 487,
  elite_respawn_jump_modifier = 488,
  elite_respawn_double_jump = 489,
  elite_respawn_motion_tracker = 490,
  elite_respawn_motion_tracker_range = 491,
  elite_respawn_directional_damage = 492,
  elite_respawn_waypoint = 493,
  elite_respawn_active_camo = 494,
  elite_respawn_visual = 495,
  elite_respawn_forced_change_colors = 496,
  elite_respawn_gamertag_visibility = 497,
  spartan_player_traits_shld_dmg_resistance = 498,
  spartan_player_traits_body_multiplier = 499,
  spartan_player_traits_body_recharge_rate = 500,
  spartan_player_traits_shld_multiplier = 501,
  spartan_player_traits_shld_recharge_rate = 502,
  spartan_player_traits_overshld_recharge_rate = 503,
  spartan_player_traits_headshot_immunity = 504,
  spartan_player_traits_assassination_immunity = 505,
  spartan_player_traits_deathless = 506,
  spartan_player_traits_vampirism = 507,
  spartan_player_traits_dmg_modifier_percentage = 508,
  spartan_player_traits_melee_dmg_modifier_percentage = 509,
  spartan_player_traits_initial_primary_weapon = 510,
  spartan_player_traits_initial_secondary_weapon = 511,
  spartan_player_traits_initial_equipment = 512,
  spartan_player_traits_initial_grenade_count = 513,
  spartan_player_traits_recharging_grenades = 514,
  spartan_player_traits_infinite_ammo = 515,
  spartan_player_traits_infinite_equipment = 516,
  spartan_player_traits_weapon_pickup = 517,
  spartan_player_traits_equipment_usage = 518,
  spartan_player_traits_equipment_drops = 519,
  spartan_player_traits_walking_speed = 520,
  spartan_player_traits_personal_gravity = 521,
  spartan_player_traits_vehicle_use = 522,
  spartan_player_traits_jump_modifier = 523,
  spartan_player_traits_double_jump = 524,
  spartan_player_traits_motion_tracker = 525,
  spartan_player_traits_motion_tracker_range = 526,
  spartan_player_traits_directional_damage = 527,
  spartan_player_traits_waypoint = 528,
  spartan_player_traits_active_camo = 529,
  spartan_player_traits_visual = 530,
  spartan_player_traits_forced_change_colors = 531,
  spartan_player_traits_gamertag_visibility = 532,
  elite_player_traits_shld_dmg_resistance = 533,
  elite_player_traits_body_multiplier = 534,
  elite_player_traits_body_recharge_rate = 535,
  elite_player_traits_shld_multiplier = 536,
  elite_player_traits_shld_recharge_rate = 537,
  elite_player_traits_overshld_recharge_rate = 538,
  elite_player_traits_headshot_immunity = 539,
  elite_player_traits_assassination_immunity = 540,
  elite_player_traits_deathless = 541,
  elite_player_traits_vampirism = 542,
  elite_player_traits_dmg_modifier_percentage = 543,
  elite_player_traits_melee_dmg_modifier_percentage = 544,
  elite_player_traits_initial_primary_weapon = 545,
  elite_player_traits_initial_secondary_weapon = 546,
  elite_player_traits_initial_equipment = 547,
  elite_player_traits_initial_grenade_count = 548,
  elite_player_traits_recharging_grenades = 549,
  elite_player_traits_infinite_ammo = 550,
  elite_player_traits_infinite_equipment = 551,
  elite_player_traits_weapon_pickup = 552,
  elite_player_traits_equipment_usage = 553,
  elite_player_traits_equipment_drops = 554,
  elite_player_traits_walking_speed = 555,
  elite_player_traits_personal_gravity = 556,
  elite_player_traits_vehicle_use = 557,
  elite_player_traits_jump_modifier = 558,
  elite_player_traits_double_jump = 559,
  elite_player_traits_motion_tracker = 560,
  elite_player_traits_motion_tracker_range = 561,
  elite_player_traits_directional_damage = 562,
  elite_player_traits_waypoint = 563,
  elite_player_traits_active_camo = 564,
  elite_player_traits_visual = 565,
  elite_player_traits_forced_change_colors = 566,
  elite_player_traits_gamertag_visibility = 567,
  survival_ai_traits_vision = 568,
  survival_ai_traits_hearing = 569,
  survival_ai_traits_luck = 570,
  survival_ai_traits_weapon = 571,
  survival_ai_traits_grenades = 572,
  survival_ai_traits_equipment_drop = 573,
  survival_ai_traits_ai_assassination_immunity = 574,
  survival_ai_traits_ai_headshot_immunity = 575,
  survival_ai_traits_ai_damage_resistance = 576,
  survival_ai_traits_ai_damage_modifier = 577,
  survival_round_0_skull0 = 578,
  survival_round_0_skull1 = 579,
  survival_round_0_skull2 = 580,
  survival_round_0_skull3 = 581,
  survival_round_0_skull4 = 582,
  survival_round_0_skull5 = 583,
  survival_round_0_skull6 = 584,
  survival_round_0_skull7 = 585,
  survival_round_0_skull8 = 586,
  survival_round_0_skull9 = 587,
  survival_round_0_skull10 = 588,
  survival_round_0_skull11 = 589,
  survival_round_0_skull12 = 590,
  survival_round_0_skull13 = 591,
  survival_round_0_skull14 = 592,
  survival_round_0_skull15 = 593,
  survival_round_0_skull16 = 594,
  survival_round_0_skull17 = 595,
  survival_round_0_initial_wave_delivered_via_dropship = 596,
  survival_round_0_initial_wave_wave_squad_advance_type = 597,
  survival_round_0_initial_wave_squad_type0 = 598,
  survival_round_0_initial_wave_squad_type1 = 599,
  survival_round_0_initial_wave_squad_type2 = 600,
  survival_round_0_initial_wave_squad_type3 = 601,
  survival_round_0_initial_wave_squad_type4 = 602,
  survival_round_0_initial_wave_squad_type5 = 603,
  survival_round_0_initial_wave_squad_type6 = 604,
  survival_round_0_initial_wave_squad_type7 = 605,
  survival_round_0_initial_wave_squad_type8 = 606,
  survival_round_0_initial_wave_squad_type9 = 607,
  survival_round_0_initial_wave_squad_type10 = 608,
  survival_round_0_initial_wave_squad_type11 = 609,
  survival_round_0_primary_wave_delivered_via_dropship = 610,
  survival_round_0_primary_wave_wave_squad_advance_type = 611,
  survival_round_0_primary_wave_squad_type0 = 612,
  survival_round_0_primary_wave_squad_type1 = 613,
  survival_round_0_primary_wave_squad_type2 = 614,
  survival_round_0_primary_wave_squad_type3 = 615,
  survival_round_0_primary_wave_squad_type4 = 616,
  survival_round_0_primary_wave_squad_type5 = 617,
  survival_round_0_primary_wave_squad_type6 = 618,
  survival_round_0_primary_wave_squad_type7 = 619,
  survival_round_0_primary_wave_squad_type8 = 620,
  survival_round_0_primary_wave_squad_type9 = 621,
  survival_round_0_primary_wave_squad_type10 = 622,
  survival_round_0_primary_wave_squad_type11 = 623,
  survival_round_0_boss_wave_delivered_via_dropship = 624,
  survival_round_0_boss_wave_wave_squad_advance_type = 625,
  survival_round_0_boss_wave_squad_type0 = 626,
  survival_round_0_boss_wave_squad_type1 = 627,
  survival_round_0_boss_wave_squad_type2 = 628,
  survival_round_0_boss_wave_squad_type3 = 629,
  survival_round_0_boss_wave_squad_type4 = 630,
  survival_round_0_boss_wave_squad_type5 = 631,
  survival_round_0_boss_wave_squad_type6 = 632,
  survival_round_0_boss_wave_squad_type7 = 633,
  survival_round_0_boss_wave_squad_type8 = 634,
  survival_round_0_boss_wave_squad_type9 = 635,
  survival_round_0_boss_wave_squad_type10 = 636,
  survival_round_0_boss_wave_squad_type11 = 637,
  survival_round_1_skull0 = 638,
  survival_round_1_skull1 = 639,
  survival_round_1_skull2 = 640,
  survival_round_1_skull3 = 641,
  survival_round_1_skull4 = 642,
  survival_round_1_skull5 = 643,
  survival_round_1_skull6 = 644,
  survival_round_1_skull7 = 645,
  survival_round_1_skull8 = 646,
  survival_round_1_skull9 = 647,
  survival_round_1_skull10 = 648,
  survival_round_1_skull11 = 649,
  survival_round_1_skull12 = 650,
  survival_round_1_skull13 = 651,
  survival_round_1_skull14 = 652,
  survival_round_1_skull15 = 653,
  survival_round_1_skull16 = 654,
  survival_round_1_skull17 = 655,
  survival_round_1_initial_wave_delivered_via_dropship = 656,
  survival_round_1_initial_wave_wave_squad_advance_type = 657,
  survival_round_1_initial_wave_squad_type0 = 658,
  survival_round_1_initial_wave_squad_type1 = 659,
  survival_round_1_initial_wave_squad_type2 = 660,
  survival_round_1_initial_wave_squad_type3 = 661,
  survival_round_1_initial_wave_squad_type4 = 662,
  survival_round_1_initial_wave_squad_type5 = 663,
  survival_round_1_initial_wave_squad_type6 = 664,
  survival_round_1_initial_wave_squad_type7 = 665,
  survival_round_1_initial_wave_squad_type8 = 666,
  survival_round_1_initial_wave_squad_type9 = 667,
  survival_round_1_initial_wave_squad_type10 = 668,
  survival_round_1_initial_wave_squad_type11 = 669,
  survival_round_1_primary_wave_delivered_via_dropship = 670,
  survival_round_1_primary_wave_wave_squad_advance_type = 671,
  survival_round_1_primary_wave_squad_type0 = 672,
  survival_round_1_primary_wave_squad_type1 = 673,
  survival_round_1_primary_wave_squad_type2 = 674,
  survival_round_1_primary_wave_squad_type3 = 675,
  survival_round_1_primary_wave_squad_type4 = 676,
  survival_round_1_primary_wave_squad_type5 = 677,
  survival_round_1_primary_wave_squad_type6 = 678,
  survival_round_1_primary_wave_squad_type7 = 679,
  survival_round_1_primary_wave_squad_type8 = 680,
  survival_round_1_primary_wave_squad_type9 = 681,
  survival_round_1_primary_wave_squad_type10 = 682,
  survival_round_1_primary_wave_squad_type11 = 683,
  survival_round_1_boss_wave_delivered_via_dropship = 684,
  survival_round_1_boss_wave_wave_squad_advance_type = 685,
  survival_round_1_boss_wave_squad_type0 = 686,
  survival_round_1_boss_wave_squad_type1 = 687,
  survival_round_1_boss_wave_squad_type2 = 688,
  survival_round_1_boss_wave_squad_type3 = 689,
  survival_round_1_boss_wave_squad_type4 = 690,
  survival_round_1_boss_wave_squad_type5 = 691,
  survival_round_1_boss_wave_squad_type6 = 692,
  survival_round_1_boss_wave_squad_type7 = 693,
  survival_round_1_boss_wave_squad_type8 = 694,
  survival_round_1_boss_wave_squad_type9 = 695,
  survival_round_1_boss_wave_squad_type10 = 696,
  survival_round_1_boss_wave_squad_type11 = 697,
  survival_round_2_skull0 = 698,
  survival_round_2_skull1 = 699,
  survival_round_2_skull2 = 700,
  survival_round_2_skull3 = 701,
  survival_round_2_skull4 = 702,
  survival_round_2_skull5 = 703,
  survival_round_2_skull6 = 704,
  survival_round_2_skull7 = 705,
  survival_round_2_skull8 = 706,
  survival_round_2_skull9 = 707,
  survival_round_2_skull10 = 708,
  survival_round_2_skull11 = 709,
  survival_round_2_skull12 = 710,
  survival_round_2_skull13 = 711,
  survival_round_2_skull14 = 712,
  survival_round_2_skull15 = 713,
  survival_round_2_skull16 = 714,
  survival_round_2_skull17 = 715,
  survival_round_2_initial_wave_delivered_via_dropship = 716,
  survival_round_2_initial_wave_wave_squad_advance_type = 717,
  survival_round_2_initial_wave_squad_type0 = 718,
  survival_round_2_initial_wave_squad_type1 = 719,
  survival_round_2_initial_wave_squad_type2 = 720,
  survival_round_2_initial_wave_squad_type3 = 721,
  survival_round_2_initial_wave_squad_type4 = 722,
  survival_round_2_initial_wave_squad_type5 = 723,
  survival_round_2_initial_wave_squad_type6 = 724,
  survival_round_2_initial_wave_squad_type7 = 725,
  survival_round_2_initial_wave_squad_type8 = 726,
  survival_round_2_initial_wave_squad_type9 = 727,
  survival_round_2_initial_wave_squad_type10 = 728,
  survival_round_2_initial_wave_squad_type11 = 729,
  survival_round_2_primary_wave_delivered_via_dropship = 730,
  survival_round_2_primary_wave_wave_squad_advance_type = 731,
  survival_round_2_primary_wave_squad_type0 = 732,
  survival_round_2_primary_wave_squad_type1 = 733,
  survival_round_2_primary_wave_squad_type2 = 734,
  survival_round_2_primary_wave_squad_type3 = 735,
  survival_round_2_primary_wave_squad_type4 = 736,
  survival_round_2_primary_wave_squad_type5 = 737,
  survival_round_2_primary_wave_squad_type6 = 738,
  survival_round_2_primary_wave_squad_type7 = 739,
  survival_round_2_primary_wave_squad_type8 = 740,
  survival_round_2_primary_wave_squad_type9 = 741,
  survival_round_2_primary_wave_squad_type10 = 742,
  survival_round_2_primary_wave_squad_type11 = 743,
  survival_round_2_boss_wave_delivered_via_dropship = 744,
  survival_round_2_boss_wave_wave_squad_advance_type = 745,
  survival_round_2_boss_wave_squad_type0 = 746,
  survival_round_2_boss_wave_squad_type1 = 747,
  survival_round_2_boss_wave_squad_type2 = 748,
  survival_round_2_boss_wave_squad_type3 = 749,
  survival_round_2_boss_wave_squad_type4 = 750,
  survival_round_2_boss_wave_squad_type5 = 751,
  survival_round_2_boss_wave_squad_type6 = 752,
  survival_round_2_boss_wave_squad_type7 = 753,
  survival_round_2_boss_wave_squad_type8 = 754,
  survival_round_2_boss_wave_squad_type9 = 755,
  survival_round_2_boss_wave_squad_type10 = 756,
  survival_round_2_boss_wave_squad_type11 = 757,
  survival_bonus_wave_duration = 758,
  survival_bonus_wave_skull0 = 759,
  survival_bonus_wave_skull1 = 760,
  survival_bonus_wave_skull2 = 761,
  survival_bonus_wave_skull3 = 762,
  survival_bonus_wave_skull4 = 763,
  survival_bonus_wave_skull5 = 764,
  survival_bonus_wave_skull6 = 765,
  survival_bonus_wave_skull7 = 766,
  survival_bonus_wave_skull8 = 767,
  survival_bonus_wave_skull9 = 768,
  survival_bonus_wave_skull10 = 769,
  survival_bonus_wave_skull11 = 770,
  survival_bonus_wave_skull12 = 771,
  survival_bonus_wave_skull13 = 772,
  survival_bonus_wave_skull14 = 773,
  survival_bonus_wave_skull15 = 774,
  survival_bonus_wave_skull16 = 775,
  survival_bonus_wave_skull17 = 776,
  survival_bonus_wave_delivered_via_dropship = 777,
  survival_bonus_wave_wave_squad_advance_type = 778,
  survival_bonus_wave_squad_type0 = 779,
  survival_bonus_wave_squad_type1 = 780,
  survival_bonus_wave_squad_type2 = 781,
  survival_bonus_wave_squad_type3 = 782,
  survival_bonus_wave_squad_type4 = 783,
  survival_bonus_wave_squad_type5 = 784,
  survival_bonus_wave_squad_type6 = 785,
  survival_bonus_wave_squad_type7 = 786,
  survival_bonus_wave_squad_type8 = 787,
  survival_bonus_wave_squad_type9 = 788,
  survival_bonus_wave_squad_type10 = 789,
  survival_bonus_wave_squad_type11 = 790,
  red_skull_spartan_player_traits_shld_dmg_resistance = 791,
  red_skull_spartan_player_traits_body_multiplier = 792,
  red_skull_spartan_player_traits_body_recharge_rate = 793,
  red_skull_spartan_player_traits_shld_multiplier = 794,
  red_skull_spartan_player_traits_shld_recharge_rate = 795,
  red_skull_spartan_player_traits_overshld_recharge_rate = 796,
  red_skull_spartan_player_traits_headshot_immunity = 797,
  red_skull_spartan_player_traits_assassination_immunity = 798,
  red_skull_spartan_player_traits_deathless = 799,
  red_skull_spartan_player_traits_vampirism = 800,
  red_skull_spartan_player_traits_dmg_modifier_percentage = 801,
  red_skull_spartan_player_traits_melee_dmg_modifier_percentage = 802,
  red_skull_spartan_player_traits_initial_primary_weapon = 803,
  red_skull_spartan_player_traits_initial_secondary_weapon = 804,
  red_skull_spartan_player_traits_initial_equipment = 805,
  red_skull_spartan_player_traits_initial_grenade_count = 806,
  red_skull_spartan_player_traits_recharging_grenades = 807,
  red_skull_spartan_player_traits_infinite_ammo = 808,
  red_skull_spartan_player_traits_infinite_equipment = 809,
  red_skull_spartan_player_traits_weapon_pickup = 810,
  red_skull_spartan_player_traits_equipment_usage = 811,
  red_skull_spartan_player_traits_equipment_drops = 812,
  red_skull_spartan_player_traits_walking_speed = 813,
  red_skull_spartan_player_traits_personal_gravity = 814,
  red_skull_spartan_player_traits_vehicle_use = 815,
  red_skull_spartan_player_traits_jump_modifier = 816,
  red_skull_spartan_player_traits_double_jump = 817,
  red_skull_spartan_player_traits_motion_tracker = 818,
  red_skull_spartan_player_traits_motion_tracker_range = 819,
  red_skull_spartan_player_traits_directional_damage = 820,
  red_skull_spartan_player_traits_waypoint = 821,
  red_skull_spartan_player_traits_active_camo = 822,
  red_skull_spartan_player_traits_visual = 823,
  red_skull_spartan_player_traits_forced_change_colors = 824,
  red_skull_spartan_player_traits_gamertag_visibility = 825,
  red_skull_elite_player_traits_shld_dmg_resistance = 826,
  red_skull_elite_player_traits_body_multiplier = 827,
  red_skull_elite_player_traits_body_recharge_rate = 828,
  red_skull_elite_player_traits_shld_multiplier = 829,
  red_skull_elite_player_traits_shld_recharge_rate = 830,
  red_skull_elite_player_traits_overshld_recharge_rate = 831,
  red_skull_elite_player_traits_headshot_immunity = 832,
  red_skull_elite_player_traits_assassination_immunity = 833,
  red_skull_elite_player_traits_deathless = 834,
  red_skull_elite_player_traits_vampirism = 835,
  red_skull_elite_player_traits_dmg_modifier_percentage = 836,
  red_skull_elite_player_traits_melee_dmg_modifier_percentage = 837,
  red_skull_elite_player_traits_initial_primary_weapon = 838,
  red_skull_elite_player_traits_initial_secondary_weapon = 839,
  red_skull_elite_player_traits_initial_equipment = 840,
  red_skull_elite_player_traits_initial_grenade_count = 841,
  red_skull_elite_player_traits_recharging_grenades = 842,
  red_skull_elite_player_traits_infinite_ammo = 843,
  red_skull_elite_player_traits_infinite_equipment = 844,
  red_skull_elite_player_traits_weapon_pickup = 845,
  red_skull_elite_player_traits_equipment_usage = 846,
  red_skull_elite_player_traits_equipment_drops = 847,
  red_skull_elite_player_traits_walking_speed = 848,
  red_skull_elite_player_traits_personal_gravity = 849,
  red_skull_elite_player_traits_vehicle_use = 850,
  red_skull_elite_player_traits_jump_modifier = 851,
  red_skull_elite_player_traits_double_jump = 852,
  red_skull_elite_player_traits_motion_tracker = 853,
  red_skull_elite_player_traits_motion_tracker_range = 854,
  red_skull_elite_player_traits_directional_damage = 855,
  red_skull_elite_player_traits_waypoint = 856,
  red_skull_elite_player_traits_active_camo = 857,
  red_skull_elite_player_traits_visual = 858,
  red_skull_elite_player_traits_forced_change_colors = 859,
  red_skull_elite_player_traits_gamertag_visibility = 860,
  red_skull_ai_traits_vision = 861,
  red_skull_ai_traits_hearing = 862,
  red_skull_ai_traits_luck = 863,
  red_skull_ai_traits_weapon = 864,
  red_skull_ai_traits_grenades = 865,
  red_skull_ai_traits_equipment_drop = 866,
  red_skull_ai_traits_ai_assassination_immunity = 867,
  red_skull_ai_traits_ai_headshot_immunity = 868,
  red_skull_ai_traits_ai_damage_resistance = 869,
  red_skull_ai_traits_ai_damage_modifier = 870,
  yellow_skull_spartan_player_traits_shld_dmg_resistance = 871,
  yellow_skull_spartan_player_traits_body_multiplier = 872,
  yellow_skull_spartan_player_traits_body_recharge_rate = 873,
  yellow_skull_spartan_player_traits_shld_multiplier = 874,
  yellow_skull_spartan_player_traits_shld_recharge_rate = 875,
  yellow_skull_spartan_player_traits_overshld_recharge_rate = 876,
  yellow_skull_spartan_player_traits_headshot_immunity = 877,
  yellow_skull_spartan_player_traits_assassination_immunity = 878,
  yellow_skull_spartan_player_traits_deathless = 879,
  yellow_skull_spartan_player_traits_vampirism = 880,
  yellow_skull_spartan_player_traits_dmg_modifier_percentage = 881,
  yellow_skull_spartan_player_traits_melee_dmg_modifier_percentage = 882,
  yellow_skull_spartan_player_traits_initial_primary_weapon = 883,
  yellow_skull_spartan_player_traits_initial_secondary_weapon = 884,
  yellow_skull_spartan_player_traits_initial_equipment = 885,
  yellow_skull_spartan_player_traits_initial_grenade_count = 886,
  yellow_skull_spartan_player_traits_recharging_grenades = 887,
  yellow_skull_spartan_player_traits_infinite_ammo = 888,
  yellow_skull_spartan_player_traits_infinite_equipment = 889,
  yellow_skull_spartan_player_traits_weapon_pickup = 890,
  yellow_skull_spartan_player_traits_equipment_usage = 891,
  yellow_skull_spartan_player_traits_equipment_drops = 892,
  yellow_skull_spartan_player_traits_walking_speed = 893,
  yellow_skull_spartan_player_traits_personal_gravity = 894,
  yellow_skull_spartan_player_traits_vehicle_use = 895,
  yellow_skull_spartan_player_traits_jump_modifier = 896,
  yellow_skull_spartan_player_traits_double_jump = 897,
  yellow_skull_spartan_player_traits_motion_tracker = 898,
  yellow_skull_spartan_player_traits_motion_tracker_range = 899,
  yellow_skull_spartan_player_traits_directional_damage = 900,
  yellow_skull_spartan_player_traits_waypoint = 901,
  yellow_skull_spartan_player_traits_active_camo = 902,
  yellow_skull_spartan_player_traits_visual = 903,
  yellow_skull_spartan_player_traits_forced_change_colors = 904,
  yellow_skull_spartan_player_traits_gamertag_visibility = 905,
  yellow_skull_elite_player_traits_shld_dmg_resistance = 906,
  yellow_skull_elite_player_traits_body_multiplier = 907,
  yellow_skull_elite_player_traits_body_recharge_rate = 908,
  yellow_skull_elite_player_traits_shld_multiplier = 909,
  yellow_skull_elite_player_traits_shld_recharge_rate = 910,
  yellow_skull_elite_player_traits_overshld_recharge_rate = 911,
  yellow_skull_elite_player_traits_headshot_immunity = 912,
  yellow_skull_elite_player_traits_assassination_immunity = 913,
  yellow_skull_elite_player_traits_deathless = 914,
  yellow_skull_elite_player_traits_vampirism = 915,
  yellow_skull_elite_player_traits_dmg_modifier_percentage = 916,
  yellow_skull_elite_player_traits_melee_dmg_modifier_percentage = 917,
  yellow_skull_elite_player_traits_initial_primary_weapon = 918,
  yellow_skull_elite_player_traits_initial_secondary_weapon = 919,
  yellow_skull_elite_player_traits_initial_equipment = 920,
  yellow_skull_elite_player_traits_initial_grenade_count = 921,
  yellow_skull_elite_player_traits_recharging_grenades = 922,
  yellow_skull_elite_player_traits_infinite_ammo = 923,
  yellow_skull_elite_player_traits_infinite_equipment = 924,
  yellow_skull_elite_player_traits_weapon_pickup = 925,
  yellow_skull_elite_player_traits_equipment_usage = 926,
  yellow_skull_elite_player_traits_equipment_drops = 927,
  yellow_skull_elite_player_traits_walking_speed = 928,
  yellow_skull_elite_player_traits_personal_gravity = 929,
  yellow_skull_elite_player_traits_vehicle_use = 930,
  yellow_skull_elite_player_traits_jump_modifier = 931,
  yellow_skull_elite_player_traits_double_jump = 932,
  yellow_skull_elite_player_traits_motion_tracker = 933,
  yellow_skull_elite_player_traits_motion_tracker_range = 934,
  yellow_skull_elite_player_traits_directional_damage = 935,
  yellow_skull_elite_player_traits_waypoint = 936,
  yellow_skull_elite_player_traits_active_camo = 937,
  yellow_skull_elite_player_traits_visual = 938,
  yellow_skull_elite_player_traits_forced_change_colors = 939,
  yellow_skull_elite_player_traits_gamertag_visibility = 940,
  yellow_skull_ai_traits_vision = 941,
  yellow_skull_ai_traits_hearing = 942,
  yellow_skull_ai_traits_luck = 943,
  yellow_skull_ai_traits_weapon = 944,
  yellow_skull_ai_traits_grenades = 945,
  yellow_skull_ai_traits_equipment_drop = 946,
  yellow_skull_ai_traits_ai_assassination_immunity = 947,
  yellow_skull_ai_traits_ai_headshot_immunity = 948,
  yellow_skull_ai_traits_ai_damage_resistance = 949,
  yellow_skull_ai_traits_ai_damage_modifier = 950,
  blue_skull_spartan_player_traits_shld_dmg_resistance = 951,
  blue_skull_spartan_player_traits_body_multiplier = 952,
  blue_skull_spartan_player_traits_body_recharge_rate = 953,
  blue_skull_spartan_player_traits_shld_multiplier = 954,
  blue_skull_spartan_player_traits_shld_recharge_rate = 955,
  blue_skull_spartan_player_traits_overshld_recharge_rate = 956,
  blue_skull_spartan_player_traits_headshot_immunity = 957,
  blue_skull_spartan_player_traits_assassination_immunity = 958,
  blue_skull_spartan_player_traits_deathless = 959,
  blue_skull_spartan_player_traits_vampirism = 960,
  blue_skull_spartan_player_traits_dmg_modifier_percentage = 961,
  blue_skull_spartan_player_traits_melee_dmg_modifier_percentage = 962,
  blue_skull_spartan_player_traits_initial_primary_weapon = 963,
  blue_skull_spartan_player_traits_initial_secondary_weapon = 964,
  blue_skull_spartan_player_traits_initial_equipment = 965,
  blue_skull_spartan_player_traits_initial_grenade_count = 966,
  blue_skull_spartan_player_traits_recharging_grenades = 967,
  blue_skull_spartan_player_traits_infinite_ammo = 968,
  blue_skull_spartan_player_traits_infinite_equipment = 969,
  blue_skull_spartan_player_traits_weapon_pickup = 970,
  blue_skull_spartan_player_traits_equipment_usage = 971,
  blue_skull_spartan_player_traits_equipment_drops = 972,
  blue_skull_spartan_player_traits_walking_speed = 973,
  blue_skull_spartan_player_traits_personal_gravity = 974,
  blue_skull_spartan_player_traits_vehicle_use = 975,
  blue_skull_spartan_player_traits_jump_modifier = 976,
  blue_skull_spartan_player_traits_double_jump = 977,
  blue_skull_spartan_player_traits_motion_tracker = 978,
  blue_skull_spartan_player_traits_motion_tracker_range = 979,
  blue_skull_spartan_player_traits_directional_damage = 980,
  blue_skull_spartan_player_traits_waypoint = 981,
  blue_skull_spartan_player_traits_active_camo = 982,
  blue_skull_spartan_player_traits_visual = 983,
  blue_skull_spartan_player_traits_forced_change_colors = 984,
  blue_skull_spartan_player_traits_gamertag_visibility = 985,
  blue_skull_elite_player_traits_shld_dmg_resistance = 986,
  blue_skull_elite_player_traits_body_multiplier = 987,
  blue_skull_elite_player_traits_body_recharge_rate = 988,
  blue_skull_elite_player_traits_shld_multiplier = 989,
  blue_skull_elite_player_traits_shld_recharge_rate = 990,
  blue_skull_elite_player_traits_overshld_recharge_rate = 991,
  blue_skull_elite_player_traits_headshot_immunity = 992,
  blue_skull_elite_player_traits_assassination_immunity = 993,
  blue_skull_elite_player_traits_deathless = 994,
  blue_skull_elite_player_traits_vampirism = 995,
  blue_skull_elite_player_traits_dmg_modifier_percentage = 996,
  blue_skull_elite_player_traits_melee_dmg_modifier_percentage = 997,
  blue_skull_elite_player_traits_initial_primary_weapon = 998,
  blue_skull_elite_player_traits_initial_secondary_weapon = 999,
  blue_skull_elite_player_traits_initial_equipment = 1000,
  blue_skull_elite_player_traits_initial_grenade_count = 1001,
  blue_skull_elite_player_traits_recharging_grenades = 1002,
  blue_skull_elite_player_traits_infinite_ammo = 1003,
  blue_skull_elite_player_traits_infinite_equipment = 1004,
  blue_skull_elite_player_traits_weapon_pickup = 1005,
  blue_skull_elite_player_traits_equipment_usage = 1006,
  blue_skull_elite_player_traits_equipment_drops = 1007,
  blue_skull_elite_player_traits_walking_speed = 1008,
  blue_skull_elite_player_traits_personal_gravity = 1009,
  blue_skull_elite_player_traits_vehicle_use = 1010,
  blue_skull_elite_player_traits_jump_modifier = 1011,
  blue_skull_elite_player_traits_double_jump = 1012,
  blue_skull_elite_player_traits_motion_tracker = 1013,
  blue_skull_elite_player_traits_motion_tracker_range = 1014,
  blue_skull_elite_player_traits_directional_damage = 1015,
  blue_skull_elite_player_traits_waypoint = 1016,
  blue_skull_elite_player_traits_active_camo = 1017,
  blue_skull_elite_player_traits_visual = 1018,
  blue_skull_elite_player_traits_forced_change_colors = 1019,
  blue_skull_elite_player_traits_gamertag_visibility = 1020,
  blue_skull_ai_traits_vision = 1021,
  blue_skull_ai_traits_hearing = 1022,
  blue_skull_ai_traits_luck = 1023,
  blue_skull_ai_traits_weapon = 1024,
  blue_skull_ai_traits_grenades = 1025,
  blue_skull_ai_traits_equipment_drop = 1026,
  blue_skull_ai_traits_ai_assassination_immunity = 1027,
  blue_skull_ai_traits_ai_headshot_immunity = 1028,
  blue_skull_ai_traits_ai_damage_resistance = 1029,
  blue_skull_ai_traits_ai_damage_modifier = 1030,
  survival_round_template_skull0 = 1031,
  survival_round_template_skull1 = 1032,
  survival_round_template_skull2 = 1033,
  survival_round_template_skull3 = 1034,
  survival_round_template_skull4 = 1035,
  survival_round_template_skull5 = 1036,
  survival_round_template_skull6 = 1037,
  survival_round_template_skull7 = 1038,
  survival_round_template_skull8 = 1039,
  survival_round_template_skull9 = 1040,
  survival_round_template_skull10 = 1041,
  survival_round_template_skull11 = 1042,
  survival_round_template_skull12 = 1043,
  survival_round_template_skull13 = 1044,
  survival_round_template_skull14 = 1045,
  survival_round_template_skull15 = 1046,
  survival_round_template_skull16 = 1047,
  survival_round_template_skull17 = 1048,
  survival_round_template_initial_wave_delivered_via_dropship = 1049,
  survival_round_template_initial_wave_wave_squad_advance_type = 1050,
  survival_round_template_initial_wave_squad_type0 = 1051,
  survival_round_template_initial_wave_squad_type1 = 1052,
  survival_round_template_initial_wave_squad_type2 = 1053,
  survival_round_template_initial_wave_squad_type3 = 1054,
  survival_round_template_initial_wave_squad_type4 = 1055,
  survival_round_template_initial_wave_squad_type5 = 1056,
  survival_round_template_initial_wave_squad_type6 = 1057,
  survival_round_template_initial_wave_squad_type7 = 1058,
  survival_round_template_initial_wave_squad_type8 = 1059,
  survival_round_template_initial_wave_squad_type9 = 1060,
  survival_round_template_initial_wave_squad_type10 = 1061,
  survival_round_template_initial_wave_squad_type11 = 1062,
  survival_round_template_primary_wave_delivered_via_dropship = 1063,
  survival_round_template_primary_wave_wave_squad_advance_type = 1064,
  survival_round_template_primary_wave_squad_type0 = 1065,
  survival_round_template_primary_wave_squad_type1 = 1066,
  survival_round_template_primary_wave_squad_type2 = 1067,
  survival_round_template_primary_wave_squad_type3 = 1068,
  survival_round_template_primary_wave_squad_type4 = 1069,
  survival_round_template_primary_wave_squad_type5 = 1070,
  survival_round_template_primary_wave_squad_type6 = 1071,
  survival_round_template_primary_wave_squad_type7 = 1072,
  survival_round_template_primary_wave_squad_type8 = 1073,
  survival_round_template_primary_wave_squad_type9 = 1074,
  survival_round_template_primary_wave_squad_type10 = 1075,
  survival_round_template_primary_wave_squad_type11 = 1076,
  survival_round_template_boss_wave_delivered_via_dropship = 1077,
  survival_round_template_boss_wave_wave_squad_advance_type = 1078,
  survival_round_template_boss_wave_squad_type0 = 1079,
  survival_round_template_boss_wave_squad_type1 = 1080,
  survival_round_template_boss_wave_squad_type2 = 1081,
  survival_round_template_boss_wave_squad_type3 = 1082,
  survival_round_template_boss_wave_squad_type4 = 1083,
  survival_round_template_boss_wave_squad_type5 = 1084,
  survival_round_template_boss_wave_squad_type6 = 1085,
  survival_round_template_boss_wave_squad_type7 = 1086,
  survival_round_template_boss_wave_squad_type8 = 1087,
  survival_round_template_boss_wave_squad_type9 = 1088,
  survival_round_template_boss_wave_squad_type10 = 1089,
  survival_round_template_boss_wave_squad_type11 = 1090,
  spartan_loadouts_enabled = 1091,
  spartan_loadouts_tier1_loadout0_enabled = 1092,
  spartan_loadouts_tier1_loadout0_name = 1093,
  spartan_loadouts_tier1_loadout0_primary = 1094,
  spartan_loadouts_tier1_loadout0_secondary = 1095,
  spartan_loadouts_tier1_loadout0_equipment = 1096,
  spartan_loadouts_tier1_loadout0_grenades = 1097,
  spartan_loadouts_tier1_loadout1_enabled = 1098,
  spartan_loadouts_tier1_loadout1_name = 1099,
  spartan_loadouts_tier1_loadout1_primary = 1100,
  spartan_loadouts_tier1_loadout1_secondary = 1101,
  spartan_loadouts_tier1_loadout1_equipment = 1102,
  spartan_loadouts_tier1_loadout1_grenades = 1103,
  spartan_loadouts_tier1_loadout2_enabled = 1104,
  spartan_loadouts_tier1_loadout2_name = 1105,
  spartan_loadouts_tier1_loadout2_primary = 1106,
  spartan_loadouts_tier1_loadout2_secondary = 1107,
  spartan_loadouts_tier1_loadout2_equipment = 1108,
  spartan_loadouts_tier1_loadout2_grenades = 1109,
  spartan_loadouts_tier1_loadout3_enabled = 1110,
  spartan_loadouts_tier1_loadout3_name = 1111,
  spartan_loadouts_tier1_loadout3_primary = 1112,
  spartan_loadouts_tier1_loadout3_secondary = 1113,
  spartan_loadouts_tier1_loadout3_equipment = 1114,
  spartan_loadouts_tier1_loadout3_grenades = 1115,
  spartan_loadouts_tier1_loadout4_enabled = 1116,
  spartan_loadouts_tier1_loadout4_name = 1117,
  spartan_loadouts_tier1_loadout4_primary = 1118,
  spartan_loadouts_tier1_loadout4_secondary = 1119,
  spartan_loadouts_tier1_loadout4_equipment = 1120,
  spartan_loadouts_tier1_loadout4_grenades = 1121,
  spartan_loadouts_tier2_loadout0_enabled = 1122,
  spartan_loadouts_tier2_loadout0_name = 1123,
  spartan_loadouts_tier2_loadout0_primary = 1124,
  spartan_loadouts_tier2_loadout0_secondary = 1125,
  spartan_loadouts_tier2_loadout0_equipment = 1126,
  spartan_loadouts_tier2_loadout0_grenades = 1127,
  spartan_loadouts_tier2_loadout1_enabled = 1128,
  spartan_loadouts_tier2_loadout1_name = 1129,
  spartan_loadouts_tier2_loadout1_primary = 1130,
  spartan_loadouts_tier2_loadout1_secondary = 1131,
  spartan_loadouts_tier2_loadout1_equipment = 1132,
  spartan_loadouts_tier2_loadout1_grenades = 1133,
  spartan_loadouts_tier2_loadout2_enabled = 1134,
  spartan_loadouts_tier2_loadout2_name = 1135,
  spartan_loadouts_tier2_loadout2_primary = 1136,
  spartan_loadouts_tier2_loadout2_secondary = 1137,
  spartan_loadouts_tier2_loadout2_equipment = 1138,
  spartan_loadouts_tier2_loadout2_grenades = 1139,
  spartan_loadouts_tier2_loadout3_enabled = 1140,
  spartan_loadouts_tier2_loadout3_name = 1141,
  spartan_loadouts_tier2_loadout3_primary = 1142,
  spartan_loadouts_tier2_loadout3_secondary = 1143,
  spartan_loadouts_tier2_loadout3_equipment = 1144,
  spartan_loadouts_tier2_loadout3_grenades = 1145,
  spartan_loadouts_tier2_loadout4_enabled = 1146,
  spartan_loadouts_tier2_loadout4_name = 1147,
  spartan_loadouts_tier2_loadout4_primary = 1148,
  spartan_loadouts_tier2_loadout4_secondary = 1149,
  spartan_loadouts_tier2_loadout4_equipment = 1150,
  spartan_loadouts_tier2_loadout4_grenades = 1151,
  spartan_loadouts_tier3_loadout0_enabled = 1152,
  spartan_loadouts_tier3_loadout0_name = 1153,
  spartan_loadouts_tier3_loadout0_primary = 1154,
  spartan_loadouts_tier3_loadout0_secondary = 1155,
  spartan_loadouts_tier3_loadout0_equipment = 1156,
  spartan_loadouts_tier3_loadout0_grenades = 1157,
  spartan_loadouts_tier3_loadout1_enabled = 1158,
  spartan_loadouts_tier3_loadout1_name = 1159,
  spartan_loadouts_tier3_loadout1_primary = 1160,
  spartan_loadouts_tier3_loadout1_secondary = 1161,
  spartan_loadouts_tier3_loadout1_equipment = 1162,
  spartan_loadouts_tier3_loadout1_grenades = 1163,
  spartan_loadouts_tier3_loadout2_enabled = 1164,
  spartan_loadouts_tier3_loadout2_name = 1165,
  spartan_loadouts_tier3_loadout2_primary = 1166,
  spartan_loadouts_tier3_loadout2_secondary = 1167,
  spartan_loadouts_tier3_loadout2_equipment = 1168,
  spartan_loadouts_tier3_loadout2_grenades = 1169,
  spartan_loadouts_tier3_loadout3_enabled = 1170,
  spartan_loadouts_tier3_loadout3_name = 1171,
  spartan_loadouts_tier3_loadout3_primary = 1172,
  spartan_loadouts_tier3_loadout3_secondary = 1173,
  spartan_loadouts_tier3_loadout3_equipment = 1174,
  spartan_loadouts_tier3_loadout3_grenades = 1175,
  spartan_loadouts_tier3_loadout4_enabled = 1176,
  spartan_loadouts_tier3_loadout4_name = 1177,
  spartan_loadouts_tier3_loadout4_primary = 1178,
  spartan_loadouts_tier3_loadout4_secondary = 1179,
  spartan_loadouts_tier3_loadout4_equipment = 1180,
  spartan_loadouts_tier3_loadout4_grenades = 1181,
  elite_loadouts_enabled = 1182,
  elite_loadouts_tier1_loadout0_enabled = 1183,
  elite_loadouts_tier1_loadout0_name = 1184,
  elite_loadouts_tier1_loadout0_primary = 1185,
  elite_loadouts_tier1_loadout0_secondary = 1186,
  elite_loadouts_tier1_loadout0_equipment = 1187,
  elite_loadouts_tier1_loadout0_grenades = 1188,
  elite_loadouts_tier1_loadout1_enabled = 1189,
  elite_loadouts_tier1_loadout1_name = 1190,
  elite_loadouts_tier1_loadout1_primary = 1191,
  elite_loadouts_tier1_loadout1_secondary = 1192,
  elite_loadouts_tier1_loadout1_equipment = 1193,
  elite_loadouts_tier1_loadout1_grenades = 1194,
  elite_loadouts_tier1_loadout2_enabled = 1195,
  elite_loadouts_tier1_loadout2_name = 1196,
  elite_loadouts_tier1_loadout2_primary = 1197,
  elite_loadouts_tier1_loadout2_secondary = 1198,
  elite_loadouts_tier1_loadout2_equipment = 1199,
  elite_loadouts_tier1_loadout2_grenades = 1200,
  elite_loadouts_tier1_loadout3_enabled = 1201,
  elite_loadouts_tier1_loadout3_name = 1202,
  elite_loadouts_tier1_loadout3_primary = 1203,
  elite_loadouts_tier1_loadout3_secondary = 1204,
  elite_loadouts_tier1_loadout3_equipment = 1205,
  elite_loadouts_tier1_loadout3_grenades = 1206,
  elite_loadouts_tier1_loadout4_enabled = 1207,
  elite_loadouts_tier1_loadout4_name = 1208,
  elite_loadouts_tier1_loadout4_primary = 1209,
  elite_loadouts_tier1_loadout4_secondary = 1210,
  elite_loadouts_tier1_loadout4_equipment = 1211,
  elite_loadouts_tier1_loadout4_grenades = 1212,
  elite_loadouts_tier2_loadout0_enabled = 1213,
  elite_loadouts_tier2_loadout0_name = 1214,
  elite_loadouts_tier2_loadout0_primary = 1215,
  elite_loadouts_tier2_loadout0_secondary = 1216,
  elite_loadouts_tier2_loadout0_equipment = 1217,
  elite_loadouts_tier2_loadout0_grenades = 1218,
  elite_loadouts_tier2_loadout1_enabled = 1219,
  elite_loadouts_tier2_loadout1_name = 1220,
  elite_loadouts_tier2_loadout1_primary = 1221,
  elite_loadouts_tier2_loadout1_secondary = 1222,
  elite_loadouts_tier2_loadout1_equipment = 1223,
  elite_loadouts_tier2_loadout1_grenades = 1224,
  elite_loadouts_tier2_loadout2_enabled = 1225,
  elite_loadouts_tier2_loadout2_name = 1226,
  elite_loadouts_tier2_loadout2_primary = 1227,
  elite_loadouts_tier2_loadout2_secondary = 1228,
  elite_loadouts_tier2_loadout2_equipment = 1229,
  elite_loadouts_tier2_loadout2_grenades = 1230,
  elite_loadouts_tier2_loadout3_enabled = 1231,
  elite_loadouts_tier2_loadout3_name = 1232,
  elite_loadouts_tier2_loadout3_primary = 1233,
  elite_loadouts_tier2_loadout3_secondary = 1234,
  elite_loadouts_tier2_loadout3_equipment = 1235,
  elite_loadouts_tier2_loadout3_grenades = 1236,
  elite_loadouts_tier2_loadout4_enabled = 1237,
  elite_loadouts_tier2_loadout4_name = 1238,
  elite_loadouts_tier2_loadout4_primary = 1239,
  elite_loadouts_tier2_loadout4_secondary = 1240,
  elite_loadouts_tier2_loadout4_equipment = 1241,
  elite_loadouts_tier2_loadout4_grenades = 1242,
  elite_loadouts_tier3_loadout0_enabled = 1243,
  elite_loadouts_tier3_loadout0_name = 1244,
  elite_loadouts_tier3_loadout0_primary = 1245,
  elite_loadouts_tier3_loadout0_secondary = 1246,
  elite_loadouts_tier3_loadout0_equipment = 1247,
  elite_loadouts_tier3_loadout0_grenades = 1248,
  elite_loadouts_tier3_loadout1_enabled = 1249,
  elite_loadouts_tier3_loadout1_name = 1250,
  elite_loadouts_tier3_loadout1_primary = 1251,
  elite_loadouts_tier3_loadout1_secondary = 1252,
  elite_loadouts_tier3_loadout1_equipment = 1253,
  elite_loadouts_tier3_loadout1_grenades = 1254,
  elite_loadouts_tier3_loadout2_enabled = 1255,
  elite_loadouts_tier3_loadout2_name = 1256,
  elite_loadouts_tier3_loadout2_primary = 1257,
  elite_loadouts_tier3_loadout2_secondary = 1258,
  elite_loadouts_tier3_loadout2_equipment = 1259,
  elite_loadouts_tier3_loadout2_grenades = 1260,
  elite_loadouts_tier3_loadout3_enabled = 1261,
  elite_loadouts_tier3_loadout3_name = 1262,
  elite_loadouts_tier3_loadout3_primary = 1263,
  elite_loadouts_tier3_loadout3_secondary = 1264,
  elite_loadouts_tier3_loadout3_equipment = 1265,
  elite_loadouts_tier3_loadout3_grenades = 1266,
  elite_loadouts_tier3_loadout4_enabled = 1267,
  elite_loadouts_tier3_loadout4_name = 1268,
  elite_loadouts_tier3_loadout4_primary = 1269,
  elite_loadouts_tier3_loadout4_secondary = 1270,
  elite_loadouts_tier3_loadout4_equipment = 1271,
  elite_loadouts_tier3_loadout4_grenades = 1272,
  k_number_of_rtx_editable_game_variant_parameters = 1273,
  survival_turn_count = 1274,
}

export const k_number_of_rtx_editable_game_variant_parameters =
  e_game_variant_parameter.k_number_of_rtx_editable_game_variant_parameters;

@c.class()
export class c_game_engine_sandbox_variant {
  @c.field(c_game_engine_custom_variant)
  m_custom_variant = new c_game_engine_custom_variant();
  @c.field(
    c.u8().transform(
      (raw: number) => e_sandbox_variant_flags.from_raw(raw),
      (flags: e_sandbox_variant_flags) => flags.to_raw()
    )
  )
  m_variant_flags = new e_sandbox_variant_flags();
  @c.field(c.i8())
  m_edit_mode: e_sandbox_edit_mode_settings =
    e_sandbox_edit_mode_settings.all_players;
  @c.field(c.i16())
  m_respawn_time = 0;
  @c.field(c_player_traits)
  m_editor_traits = new c_player_traits();
  decode(bitstream: c_bitstream_reader): void {
    this.m_custom_variant.decode(bitstream);
    this.m_variant_flags = e_sandbox_variant_flags.from_raw(
      bitstream.read_integer("variant-flags", 2)
    );
    this.m_edit_mode = bitstream.read_enum(
      "edit-mode",
      2,
      e_sandbox_edit_mode_settings
    );
    this.m_respawn_time = bitstream.read_integer("respawn-time", 6);
    this.m_editor_traits.decode(bitstream);
  }
  encode(bitstream: c_bitstream_writer): void {
    this.m_custom_variant.encode(bitstream);
    bitstream.write_integer(this.m_variant_flags.to_raw(), 2);
    bitstream.write_enum(this.m_edit_mode, 2, e_sandbox_edit_mode_settings);
    bitstream.write_integer(this.m_respawn_time, 6);
    this.m_editor_traits.encode(bitstream);
  }
}

/** Matches engine `e_game_engine_type` (`k_game_engine_type_names`). */
export enum e_game_engine_type {
  none = 0,
  sandbox = 1,
  megalogamengine = 2,
  campaign = 3,
  survival = 4,
}

/**
 * Halo Reach game variant gametype bitstream body (after the `mpvr` hash header).
 * Mirrors `c_game_variant` in blf_lib — decode-only.
 */
export class c_game_variant {
  m_game_engine: e_game_engine_type = e_game_engine_type.megalogamengine;
  m_campaign_variant?: c_game_engine_base_variant;
  m_custom_variant?: c_game_engine_custom_variant;
  m_survival_variant?: c_game_engine_survival_variant;
  m_sandbox_variant?: c_game_engine_sandbox_variant;
  decode(bitstream: c_bitstream_reader): void {
    this.m_game_engine = bitstream.read_enum(
      "game-engine",
      4,
      e_game_engine_type
    );
    switch (this.m_game_engine) {
      case e_game_engine_type.sandbox: {
        const sandbox = new c_game_engine_sandbox_variant();
        sandbox.decode(bitstream);
        this.m_sandbox_variant = sandbox;
        break;
      }
      case e_game_engine_type.megalogamengine: {
        const custom = new c_game_engine_custom_variant();
        custom.decode(bitstream);
        this.m_custom_variant = custom;
        break;
      }
      case e_game_engine_type.campaign: {
        const campaign = new c_game_engine_base_variant();
        campaign.decode(bitstream);
        this.m_campaign_variant = campaign;
        break;
      }
      case e_game_engine_type.survival: {
        const survival = new c_game_engine_survival_variant();
        survival.decode(bitstream);
        this.m_survival_variant = survival;
        break;
      }
      default:
        throw new BlfError(`Unrecognized game engine ${this.m_game_engine}`);
    }
  }
  encode(bitstream: c_bitstream_writer): void {
    bitstream.write_enum(this.m_game_engine, 4, e_game_engine_type);
    switch (this.m_game_engine) {
      case e_game_engine_type.sandbox:
        if (!this.m_sandbox_variant) {
          throw new BlfError("m_sandbox_variant does not exist");
        }
        this.m_sandbox_variant.encode(bitstream);
        break;
      case e_game_engine_type.megalogamengine:
        if (!this.m_custom_variant) {
          throw new BlfError("m_custom_variant does not exist");
        }
        this.m_custom_variant.encode(bitstream);
        break;
      case e_game_engine_type.campaign:
        if (!this.m_campaign_variant) {
          throw new BlfError("m_campaign_variant does not exist");
        }
        this.m_campaign_variant.encode(bitstream);
        break;
      case e_game_engine_type.survival:
        if (!this.m_survival_variant) {
          throw new BlfError("m_survival_variant does not exist");
        }
        this.m_survival_variant.encode(bitstream);
        break;
      default:
        throw new BlfError(`Unrecognized game engine ${this.m_game_engine}`);
    }
  }
  get_metadata(): s_content_item_metadata {
    switch (this.m_game_engine) {
      case e_game_engine_type.sandbox:
        if (!this.m_sandbox_variant) {
          throw new BlfError("m_sandbox_variant does not exist");
        }
        return this.m_sandbox_variant.m_custom_variant.m_base_variant
          .m_metadata;
      case e_game_engine_type.megalogamengine:
        if (!this.m_custom_variant) {
          throw new BlfError("m_custom_variant does not exist");
        }
        return this.m_custom_variant.m_base_variant.m_metadata;
      case e_game_engine_type.campaign:
        if (!this.m_campaign_variant) {
          throw new BlfError("m_campaign_variant does not exist");
        }
        return this.m_campaign_variant.m_metadata;
      case e_game_engine_type.survival:
        if (!this.m_survival_variant) {
          throw new BlfError("m_survival_variant does not exist");
        }
        return this.m_survival_variant.m_base_variant.m_metadata;
      default:
        throw new BlfError(`Unrecognized game engine ${this.m_game_engine}`);
    }
  }
}

const k_game_variant_storage_size = 0xf800;

export class CGameVariantField extends CFieldType<c_game_variant> {
  getSize(): number {
    return 4 + k_game_variant_storage_size;
  }

  read(bytes: Uint8Array, offset: number, endian: c.Endian): c_game_variant {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const variant = new c_game_variant();
    variant.m_game_engine = view.getInt32(
      offset,
      endian === "little"
    ) as e_game_engine_type;
    const storage = bytes.subarray(
      offset + 4,
      offset + 4 + k_game_variant_storage_size
    );
    switch (variant.m_game_engine) {
      case e_game_engine_type.sandbox:
        variant.m_sandbox_variant = c.read(
          c_game_engine_sandbox_variant,
          storage,
          endian
        );
        break;
      case e_game_engine_type.megalogamengine:
        variant.m_custom_variant = c.read(
          c_game_engine_custom_variant,
          storage,
          endian
        );
        break;
      case e_game_engine_type.campaign:
        variant.m_campaign_variant = c.read(
          c_game_engine_base_variant,
          storage,
          endian
        );
        break;
      case e_game_engine_type.survival:
        variant.m_survival_variant = c.read(
          c_game_engine_survival_variant,
          storage,
          endian
        );
        break;
      default:
        break;
    }
    return variant;
  }

  write(
    bytes: Uint8Array,
    offset: number,
    value: c_game_variant,
    endian: c.Endian
  ): void {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    view.setInt32(offset, value.m_game_engine, endian === "little");
    const engine_variant = {
      [e_game_engine_type.none]: undefined,
      [e_game_engine_type.sandbox]: value.m_sandbox_variant,
      [e_game_engine_type.megalogamengine]: value.m_custom_variant,
      [e_game_engine_type.campaign]: value.m_campaign_variant,
      [e_game_engine_type.survival]: value.m_survival_variant,
    }[value.m_game_engine];
    if (engine_variant) {
      bytes.set(c.write(engine_variant, endian), offset + 4);
    }
  }
}

export const game_variant_field = () => new CGameVariantField();
