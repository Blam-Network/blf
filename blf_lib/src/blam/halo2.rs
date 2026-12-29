//! Halo 2 (Xbox) predates BLF: its title storage files are raw game structures behind an
//! `s_network_storage_file_header`, so everything for it lives here and nothing under `blf`.

pub mod v02_09_27_09809;

pub const k_title_halo2: &str = "Halo 2";
