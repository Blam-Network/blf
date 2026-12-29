//! Halo 3's September 2006 playtest. Its game results are BLF files, but its title storage is
//! still the kind Halo 2 has: raw game structures behind an `s_network_storage_file_header`.
//! The download code is there but nothing starts it, so the game always runs on its built-in defaults.
//! There is no hopper file: this build's two hoppers are compiled in.

pub mod networking;

pub const k_build_string: &str = "05241.06.09.21.1534.first_playtest";
pub const k_build_number: u32 = 5241;
