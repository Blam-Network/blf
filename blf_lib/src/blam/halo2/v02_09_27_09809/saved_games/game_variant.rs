use binrw::{binrw, BinRead, BinWrite};
use serde::{Deserialize, Serialize};
use blf_lib::bitfield;
use blf_lib::types::array::StaticArray;
use blf_lib::types::string::StaticWcharString;
use blf_lib_derivable::result::{BLFLibError, BLFLibResult};
use blf_lib_derive::TestSize;

pub const k_game_variant_name_length: usize = 32;

fn is_default<T: Default + PartialEq>(value: &T) -> bool {
    *value == T::default()
}

/// An enum the game stores as a plain integer of the given width. Named in JSON.
macro_rules! game_variant_enum {
    ($name:ident : $repr:ident { $first:ident = $first_value:literal $(, $variant:ident = $value:literal)* $(,)? }) => {
        #[derive(Default, PartialEq, Eq, Debug, Clone, Copy, Serialize, Deserialize, BinRead, BinWrite)]
        #[brw(repr = $repr)]
        pub enum $name {
            #[default]
            $first = $first_value,
            $($variant = $value),*
        }
    };
}

game_variant_enum!(e_game_engine_type: i32 {
    none = 0, ctf = 1, slayer = 2, oddball = 3, king = 4, race = 5,
    headhunter = 6, juggernaut = 7, territories = 8, assault = 9, unused = 10,
});

game_variant_enum!(e_game_variant_round_setting: i32 {
    one_round = 0, two_rounds = 1, four_rounds = 2, six_rounds = 3, best_of_3 = 4, best_of_5 = 5, best_of_7 = 6,
});

game_variant_enum!(e_game_variant_shield_setting: i32 { normal_shields = 0, no_shields = 1, overshields = 2 });
game_variant_enum!(e_game_variant_team_score_setting: i32 { sum = 0, minimum = 1, maximum = 2 });
game_variant_enum!(e_game_variant_team_respawn_setting: i32 { inheritance = 0, cycling = 1, none = 2 });

// of vehicles and weapons
game_variant_enum!(e_game_variant_respawn_setting: i8 { map_default = 0, no_respawn = 1, half = 2, double = 3 });

game_variant_enum!(e_game_variant_light_land_vehicle: i8 {
    map_default = 0, warthog = 1, gauss_warthog = 2, ghost = 3, unused4 = 4, spectre = 5, random = 6, none = 7,
});

game_variant_enum!(e_game_variant_heavy_land_vehicle: i8 { map_default = 0, scorpion = 1, wraith = 2, random = 3, none = 4 });
game_variant_enum!(e_game_variant_flying_vehicle: i8 { map_default = 0, on = 1, unused2 = 2, random = 3, none = 4 });

game_variant_enum!(e_game_variant_turret_vehicle: i8 {
    map_default = 0, machine_gun = 1, unused2 = 2, unused3 = 3, needler_turret = 4, random = 5, none = 6,
});

game_variant_enum!(e_game_variant_weapon_set: i8 {
    map_default = 0, none = 1, rockets = 2, shotguns = 3, swords = 4, brute_shots = 5, halo_classic = 6,
    new_classic = 7, heavy_weapons = 8, all_duals = 9, no_duals = 10, rifles = 11, sniping = 12, no_sniping = 13,
    pistols = 14, plasma = 15, human = 16, covenant = 17, unused18 = 18, random_set = 19,
});

game_variant_enum!(e_game_variant_starting_weapon: i8 {
    map_default = 0, none = 1, random = 2, battle_rifle = 3, magnum = 4, smg = 5, plasma_pistol = 6,
    plasma_rifle = 7, rocket_launcher = 8, shotgun = 9, sniper_rifle = 10, brute_shot = 11, needler = 12,
    carbine = 13, beam_rifle = 14, unused15 = 15, unused16 = 16, plasma_sword = 17, brute_plasma_rifle = 18,
    sentinel_beam = 19, unused20 = 20,
});

// flags in ctf, bombs in assault
game_variant_enum!(e_ctf_variant_game_type: i32 { all_flags = 0, single_flag = 1, neutral_flag = 2 });
// s_ctf_variant.flag_hit_damage is a long, s_oddball_variant.ball_hit_damage a short
game_variant_enum!(e_ctf_flag_hit_damage: i32 { massive = 0, normal = 1 });
game_variant_enum!(e_oddball_ball_hit_damage: i16 { massive = 0, normal = 1 });
game_variant_enum!(e_ctf_speed_with_flag: i32 { slow = 0, normal = 1, fast = 2 });
game_variant_enum!(e_ctf_waypoint_to_own_flag: i32 { when_dropped = 0, always = 1, when_away = 2, off = 3 });
game_variant_enum!(e_oddball_speed_with_ball: i16 { slow = 0, normal = 1, fast = 2 });
game_variant_enum!(e_oddball_waypoint_to_ball: i16 { always = 0, when_dropped = 1, team_control = 2, off = 3 });
game_variant_enum!(e_juggernaut_movement_speed: i16 { slow = 0, normal = 1, fast = 2 });

bitfield! {
    #[derive(Serialize, Deserialize)]
    pub struct c_game_variant_flags: u16 {
        built_in,
    }
}

bitfield! {
    #[derive(Serialize, Deserialize)]
    pub struct c_game_engine_flags: u32 {
        teams_enabled,
        motion_sensor,
        invisibility,
        rounds_reset_map,
        tie_resolution,
        observers,
        team_changing,
        friendly_fire,
        overshields_on_map,
        active_camo_on_map,
        grenades_on_map,
        starting_grenades,
        players_extra_damage,
        players_damage_resistant,
        force_even_teams,
    }
}

bitfield! {
    #[derive(Serialize, Deserialize)]
    pub struct c_slayer_variant_flags: u32 {
        bonus_points,
        suicide_point_loss,
        death_point_loss,
    }
}

// also the flags of assault
bitfield! {
    #[derive(Serialize, Deserialize)]
    pub struct c_ctf_variant_flags: u32 {
        unused,
        sudden_death,
        flag_may_be_returned,
        flag_at_home_to_score,
        driving_gunning_with_flag,
        sticky_arming,
        carrier_damage_resistant,
        carrier_invisible,
    }
}

bitfield! {
    #[derive(Serialize, Deserialize)]
    pub struct c_oddball_variant_flags: u32 {
        driving_gunning_with_ball,
        carrier_invisible,
        carrier_damage_resistant,
    }
}

bitfield! {
    #[derive(Serialize, Deserialize)]
    pub struct c_king_variant_flags: u32 {
        uncontested_hill,
        team_time_multiplier,
        extra_damage_on_hill,
        damage_resistant_on_hill,
        invisible_on_hill,
    }
}

bitfield! {
    #[derive(Serialize, Deserialize)]
    pub struct c_juggernaut_variant_flags: u32 {
        motion_sensor,
        overshields,
        active_camo,
        betrayal_point_loss,
        extra_damage,
        infinite_ammo,
        damage_resistant,
    }
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_slayer_variant {
    pub flags: c_slayer_variant_flags,
}

/// Also used by assault, whose bomb is the flag.
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_ctf_variant {
    pub flags: c_ctf_variant_flags,
    pub flag_reset_time: i32,
    pub speed_with_flag: e_ctf_speed_with_flag,
    pub flag_hit_damage: e_ctf_flag_hit_damage,
    pub waypoint_to_own_flag: e_ctf_waypoint_to_own_flag,
    pub game_type: e_ctf_variant_game_type,
    pub bomb_arming_time: i16,
    pub bomb_fuse_time: i16,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_oddball_variant {
    pub flags: c_oddball_variant_flags,
    pub ball_count: i16,
    pub ball_hit_damage: e_oddball_ball_hit_damage,
    pub speed_with_ball: e_oddball_speed_with_ball,
    pub waypoint_to_ball: e_oddball_waypoint_to_ball,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_king_variant {
    pub flags: c_king_variant_flags,
    pub hill_move_time: i16,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_juggernaut_variant {
    pub flags: c_juggernaut_variant_flags,
    pub juggernaut_movement_speed: e_juggernaut_movement_speed,
}

#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
pub struct s_territories_variant {
    pub territory_count: i16,
    pub territory_contest_time: i16,
    pub territory_capture_time: i16,
}

pub const k_game_engine_variant_size: usize = 0x40;

/// The union at the end of `s_game_variant`; `game_engine_index` says which member is in use.
#[derive(PartialEq, Debug, Clone, Serialize, Deserialize, BinRead, BinWrite)]
#[brw(little)]
#[br(import(game_engine_index: e_game_engine_type))]
pub enum s_game_engine_variant {
    #[br(pre_assert(game_engine_index == e_game_engine_type::slayer))]
    slayer(#[brw(pad_size_to = k_game_engine_variant_size)] s_slayer_variant),
    #[br(pre_assert(game_engine_index == e_game_engine_type::ctf))]
    ctf(#[brw(pad_size_to = k_game_engine_variant_size)] s_ctf_variant),
    #[br(pre_assert(game_engine_index == e_game_engine_type::assault))]
    assault(#[brw(pad_size_to = k_game_engine_variant_size)] s_ctf_variant),
    #[br(pre_assert(game_engine_index == e_game_engine_type::oddball))]
    oddball(#[brw(pad_size_to = k_game_engine_variant_size)] s_oddball_variant),
    #[br(pre_assert(game_engine_index == e_game_engine_type::king))]
    king(#[brw(pad_size_to = k_game_engine_variant_size)] s_king_variant),
    #[br(pre_assert(game_engine_index == e_game_engine_type::juggernaut))]
    juggernaut(#[brw(pad_size_to = k_game_engine_variant_size)] s_juggernaut_variant),
    #[br(pre_assert(game_engine_index == e_game_engine_type::territories))]
    territories(#[brw(pad_size_to = k_game_engine_variant_size)] s_territories_variant),
    /// Engines with no settings of their own.
    unused(StaticArray<i32, 16>),
}

impl Default for s_game_engine_variant {
    fn default() -> Self {
        s_game_engine_variant::unused(StaticArray::default())
    }
}

impl s_game_engine_variant {
    pub fn game_engine_index(&self) -> Option<e_game_engine_type> {
        match self {
            s_game_engine_variant::slayer(_) => Some(e_game_engine_type::slayer),
            s_game_engine_variant::ctf(_) => Some(e_game_engine_type::ctf),
            s_game_engine_variant::assault(_) => Some(e_game_engine_type::assault),
            s_game_engine_variant::oddball(_) => Some(e_game_engine_type::oddball),
            s_game_engine_variant::king(_) => Some(e_game_engine_type::king),
            s_game_engine_variant::juggernaut(_) => Some(e_game_engine_type::juggernaut),
            s_game_engine_variant::territories(_) => Some(e_game_engine_type::territories),
            s_game_engine_variant::unused(_) => None,
        }
    }
}

#[binrw]
#[brw(little)]
#[derive(Default, PartialEq, Debug, Clone, Serialize, Deserialize, TestSize)]
#[Size(0x130)]
pub struct s_game_variant {
    pub flags: c_game_variant_flags,
    #[serde(default, skip_serializing_if = "is_default")]
    pub unused2: u8,
    pub description_index: i8,
    pub name: StaticWcharString<k_game_variant_name_length>,
    pub game_engine_index: e_game_engine_type,
    pub game_engine_flags: c_game_engine_flags,

    pub round_setting: e_game_variant_round_setting,
    pub score_to_win_round: i32,
    pub round_time_limit: i32,
    pub join_in_progress: i32,
    #[serde(default, skip_serializing_if = "is_default")]
    pub unused5C: StaticArray<i32, 6>,

    pub maximum_players: i32,
    pub maximum_living_players: i32,
    pub lives_per_round: i32,
    pub respawn_time: i32,
    pub suicide_penalty: i32,
    pub shield_setting: e_game_variant_shield_setting,
    #[serde(default, skip_serializing_if = "is_default")]
    pub unused8C: StaticArray<i32, 6>,

    pub team_score_setting: e_game_variant_team_score_setting,
    pub team_respawn_setting: e_game_variant_team_respawn_setting,
    pub betrayal_penalty: i32,
    #[serde(default, skip_serializing_if = "is_default")]
    pub unusedB0: i32,
    pub maximum_allowable_teams: i32,
    #[serde(default, skip_serializing_if = "is_default")]
    pub unusedB8: StaticArray<i32, 5>,

    pub vehicle_respawn_setting: e_game_variant_respawn_setting,
    pub primary_light_land_vehicle: e_game_variant_light_land_vehicle,
    pub secondary_light_land_vehicle: e_game_variant_light_land_vehicle,
    pub primary_heavy_land_vehicle: e_game_variant_heavy_land_vehicle,
    pub primary_flying_vehicle: e_game_variant_flying_vehicle,
    pub secondary_heavy_land_vehicle: e_game_variant_heavy_land_vehicle,
    pub primary_turret_vehicle: e_game_variant_turret_vehicle,
    pub secondary_turret_vehicle: e_game_variant_turret_vehicle,

    pub weapon_set: e_game_variant_weapon_set,
    pub weapon_respawn_setting: e_game_variant_respawn_setting,
    pub starting_equipment_primary: e_game_variant_starting_weapon,
    pub starting_equipment_secondary: e_game_variant_starting_weapon,
    #[serde(default, skip_serializing_if = "is_default")]
    pub unusedD8: StaticArray<i32, 6>,

    #[br(args(game_engine_index))]
    pub game_engine_variant: s_game_engine_variant,
}

impl s_game_variant {
    /// The engine settings must be the ones `game_engine_index` selects, or the game would read
    /// them as another engine's.
    pub fn validate(&self) -> BLFLibResult {
        match self.game_engine_variant.game_engine_index() {
            Some(engine) if engine != self.game_engine_index => Err(BLFLibError::from(format!(
                "Game variant \"{}\" is {:?} but has {:?} settings.",
                self.name.get_string(), self.game_engine_index, engine
            ))),
            None if matches!(self.game_engine_index,
                e_game_engine_type::slayer | e_game_engine_type::ctf | e_game_engine_type::assault |
                e_game_engine_type::oddball | e_game_engine_type::king | e_game_engine_type::juggernaut |
                e_game_engine_type::territories) => Err(BLFLibError::from(format!(
                "Game variant \"{}\" is {:?} but has no {:?} settings.",
                self.name.get_string(), self.game_engine_index, self.game_engine_index
            ))),
            _ => Ok(()),
        }
    }
}
