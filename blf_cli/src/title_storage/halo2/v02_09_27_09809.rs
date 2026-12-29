//! Halo 2 (Xbox) title storage. Unlike the later games these are not BLF files: each is a raw
//! game structure behind a network storage file header, and all but the network configuration
//! are zlib compressed. The game asks Xbox Live storage for them by name, from a folder named
//! after its build number ("9809"), or "test" for pre-release builds.

use std::collections::BTreeMap;
use std::error::Error;
use std::fs;
use std::fs::exists;
use std::io::Cursor;
use std::time::SystemTime;
use binrw::{BinRead, BinWrite};
use colored::Colorize;
use serde::{Deserialize, Serialize};
use blf_lib::blam::halo2::v02_09_27_09809::cache::cache_file_verification::{k_maximum_online_scenario_signatures, s_online_scenario_signatures};
use blf_lib::blam::halo2::v02_09_27_09809::cseries::language::{get_language_string, k_language_suffixes, s_language_table};
use blf_lib::blam::halo2::v02_09_27_09809::game::multiplayer_game_hopper::{c_hopper_configuration, e_hopper_type, k_maximum_hoppers, k_multiplayer_game_config_size, k_multiplayer_hopper_file_download_buffer_max_size, k_multiplayer_hopper_file_version, s_multiplayer_game_config};
use blf_lib::blam::halo2::v02_09_27_09809::networking::logic::storage::network_storage_item::{create_compressed_network_storage_buffer_file, create_network_storage_buffer_file, read_compressed_network_storage_buffer_file, validate_buffer_contents};
use blf_lib::blam::halo2::v02_09_27_09809::networking::network_configuration::{k_network_configuration_file_size, k_network_configuration_file_version, s_network_configuration};
use blf_lib::blam::halo2::v02_09_27_09809::networking::online::online_message_of_the_day::{k_maximum_match_faq_messages, k_message_of_the_day_file_version, k_message_of_the_day_length, k_message_of_the_day_size, k_motd_download_buffer_max_size, s_message_of_the_day};
use blf_lib::blam::halo2::v02_09_27_09809::saved_games::game_variant::s_game_variant;
use blf_lib::blam::halo2::v02_09_27_09809::saved_games::playlist::{k_maximum_playlist_entries, s_game_variant_playlist, s_game_variant_playlist_entry, s_playlist_map_name};
use blf_lib::io::{read_file_to_string, read_json_file, write_json_file};
use blf_lib::result::{BLFLibError, BLFLibResult};
use blf_lib::types::string::StaticWcharString;
use crate::console::console_task;
use crate::io::{create_parent_folders, get_directories_in_folder, get_files_in_folder, read_text_file_lines, write_text_file, write_text_file_lines};
use crate::title_storage::{remove_invalid_characters, TitleConverter};
use crate::{build_path, title_converter, やった};

title_converter! (
    #[Title("Halo 2")]
    #[Build("02.09.27.09809")]
    pub struct v02_09_27_09809 {}
);

/// The version `online_signatures.dat` must carry.
const k_online_signatures_file_version: u32 = 1;
/// `k_online_signatures_buffer_max_size`: the largest `online_signatures.dat` the game will download.
const k_online_signatures_buffer_max_size: usize = 0x20000;
const k_online_scenario_signatures_size: usize = 0x15E4;

const k_english: &str = "en";

mod title_storage_output {
    use crate::build_path;

    // The names the game asks Xbox Live storage for.
    pub const network_configuration_file_name: &str = "network_configuration.dat";
    pub const hopper_file_name: &str = "multiplayer_hopper.dat";
    pub const motd_file_name: &str = "message_of_the_day.dat";
    pub const online_signatures_file_name: &str = "online_signatures.dat";

    pub fn file_path(folder: &String, file_name: &str) -> String {
        build_path!(folder, file_name)
    }
}

mod title_storage_config {
    use crate::build_path;

    pub const network_configuration_file_name: &str = "network_configuration.json";
    pub const online_signatures_file_name: &str = "online_signatures.json";
    pub const hoppers_folder_name: &str = "hoppers";
    pub const game_variants_folder_name: &str = "game_variants";
    pub const motd_folder_name: &str = "motd";
    pub const matchmaking_tips_folder_name: &str = "matchmaking_tips";

    pub fn network_configuration_file_path(config_folder: &String) -> String {
        build_path!(config_folder, network_configuration_file_name)
    }

    pub fn online_signatures_file_path(config_folder: &String) -> String {
        build_path!(config_folder, online_signatures_file_name)
    }

    pub fn hoppers_folder_path(config_folder: &String) -> String {
        build_path!(config_folder, hoppers_folder_name)
    }

    /// One file per hopper slot, named for the slot: the slot is the hopper's identifier.
    pub fn hopper_file_path(config_folder: &String, hopper_index: usize) -> String {
        build_path!(config_folder, hoppers_folder_name, format!("{hopper_index:0>2}.json"))
    }

    pub fn game_variant_file_path(config_folder: &String, game_variant_name: &str) -> String {
        build_path!(config_folder, game_variants_folder_name, format!("{game_variant_name}.json"))
    }

    pub fn motd_file_path(config_folder: &String, language_code: &str) -> String {
        build_path!(config_folder, motd_folder_name, format!("{language_code}.txt"))
    }

    pub fn matchmaking_tips_file_path(config_folder: &String, language_code: &str) -> String {
        build_path!(config_folder, matchmaking_tips_folder_name, format!("{language_code}.txt"))
    }
}

fn is_default<T: Default + PartialEq>(value: &T) -> bool {
    *value == T::default()
}

#[derive(Serialize, Deserialize)]
struct playlist_entry_config {
    #[serde(default, skip_serializing_if = "is_default")]
    unknown0: i32,
    map_id: i32,
    #[serde(default, skip_serializing_if = "is_default")]
    map_names: s_language_table<s_playlist_map_name>,
    /// How likely the game is to be picked, relative to the hopper's other entries.
    preference: i32,
    /// The name of a file in the game_variants folder, without its extension.
    game_variant: String,
}

#[derive(Serialize, Deserialize, Default)]
struct playlist_config {
    #[serde(default, skip_serializing_if = "is_default")]
    unknown0: i32,
    #[serde(default, skip_serializing_if = "is_default")]
    name: String,
    entries: Vec<playlist_entry_config>,
}

#[derive(Serialize, Deserialize)]
struct hopper_config {
    configuration: c_hopper_configuration,
    playlist: playlist_config,
}

fn read_structure<T: for<'a> BinRead<Args<'a> = ()>>(bytes: &[u8]) -> BLFLibResult<T> {
    Ok(T::read_le(&mut Cursor::new(bytes))?)
}

fn write_structure<T: for<'a> BinWrite<Args<'a> = ()>>(value: &T, expected_size: usize) -> BLFLibResult<Vec<u8>> {
    let mut writer = Cursor::new(Vec::with_capacity(expected_size));
    value.write_le(&mut writer)?;
    let bytes = writer.into_inner();
    if bytes.len() != expected_size {
        return Err(BLFLibError::from(format!("wrote {} bytes where the game expects {}", bytes.len(), expected_size)));
    }
    Ok(bytes)
}

fn write_output_file(path: String, bytes: &[u8]) -> BLFLibResult {
    create_parent_folders(&path)?;
    fs::write(path, bytes)?;
    Ok(())
}

/// Languages left empty read as English in game, so fill them in when building...
fn fill_from_english<T: Default + PartialEq + Clone>(table: &mut s_language_table<T>) {
    let default = T::default();
    let english = table.get(k_english).cloned().unwrap_or_default();
    for value in table.values.iter_mut() {
        if *value == default {
            *value = english.clone();
        }
    }
}

/// ...and leave them out of the config again when they only repeat it.
fn clear_copies_of_english<T: Default + PartialEq + Clone>(table: &mut s_language_table<T>) {
    let english = table.get(k_english).cloned().unwrap_or_default();
    for (index, value) in table.values.iter_mut().enumerate() {
        if k_language_suffixes[index] != k_english && *value == english {
            *value = T::default();
        }
    }
}

fn message_from_string(message: &str, what: &str) -> BLFLibResult<StaticWcharString<k_message_of_the_day_length>> {
    let length = message.encode_utf16().count();
    if length >= k_message_of_the_day_length {
        return Err(BLFLibError::from(format!(
            "{what} is too long ({length} > {} characters)", k_message_of_the_day_length - 1
        )));
    }
    StaticWcharString::from_string(message)
}

impl TitleConverter for v02_09_27_09809 {
    fn build_blfs(&mut self, config_path: &String, blfs_path: &String) {
        let start_time = SystemTime::now();

        println!("{}", format!("Writing Title Storage files to {blfs_path}").bold());

        let build_directories = get_directories_in_folder(config_path).unwrap_or_else(|err| {
            println!("{}", err);
            panic!()
        });

        for build_directory in build_directories {
            let result = || -> Result<(), Box<dyn Error>> {
                let build_config_path = build_path!(config_path, &build_directory);
                let build_output_path = build_path!(blfs_path, &build_directory);

                println!("{} {}...", "Converting".bold(), build_directory.bold().bright_white());
                Self::build_network_configuration(&build_config_path, &build_output_path)?;
                Self::build_hoppers(&build_config_path, &build_output_path)?;
                Self::build_message_of_the_day(&build_config_path, &build_output_path)?;
                Self::build_online_signatures(&build_config_path, &build_output_path)?;
                Ok(())
            }();

            if result.is_err() {
                println!("{}", "Failed to build title storage".bright_white().on_red());
                println!("{}", result.err().unwrap().to_string().on_red());
            }
        }

        let seconds = start_time.elapsed().unwrap().as_secs_f32();
        println!("Finished conversion in {seconds:.2} seconds.");
    }

    fn build_config(&mut self, blfs_path: &String, config_path: &String) {
        println!("{} {}", "Writing Title Storage config to ".bold(), config_path.bold());

        let build_directories = get_directories_in_folder(blfs_path).unwrap_or_else(|err| {
            println!("{}", err);
            panic!();
        });

        for build_directory in build_directories {
            let result = || -> Result<(), Box<dyn Error>> {
                let build_config_path = build_path!(config_path, &build_directory);
                let build_files_path = build_path!(blfs_path, &build_directory);

                println!("{} {}...", "Converting".bold(), build_directory.bold().bright_white());
                Self::build_config_network_configuration(&build_files_path, &build_config_path)?;
                Self::build_config_hoppers(&build_files_path, &build_config_path)?;
                Self::build_config_message_of_the_day(&build_files_path, &build_config_path)?;
                Self::build_config_online_signatures(&build_files_path, &build_config_path)?;
                Ok(())
            }();

            if result.is_err() {
                println!("{}", "Failed to build title storage config".bright_white().on_red());
                println!("{}", result.err().unwrap().to_string().on_red());
            }
        }
    }
}

impl v02_09_27_09809 {
    fn build_network_configuration(config_folder: &String, output_folder: &String) -> BLFLibResult {
        let mut task = console_task::start("Building Network Configuration");

        let network_configuration: s_network_configuration = read_json_file(
            title_storage_config::network_configuration_file_path(config_folder)
        )?;

        // Not compressed: the game downloads it straight over its in-memory configuration.
        let file = create_network_storage_buffer_file(
            k_network_configuration_file_version,
            &write_structure(&network_configuration, k_network_configuration_file_size - 0x10)?,
        );

        write_output_file(
            title_storage_output::file_path(output_folder, title_storage_output::network_configuration_file_name),
            &file,
        )?;

        やった!(task)
    }

    fn build_config_network_configuration(files_folder: &String, config_folder: &String) -> BLFLibResult {
        let mut task = console_task::start("Converting Network Configuration");

        let file_path = title_storage_output::file_path(files_folder, title_storage_output::network_configuration_file_name);
        if !exists(&file_path)? {
            task.add_warning("No network configuration is present.");
            やった!(task);
        }

        let file = fs::read(&file_path)?;
        if file.len() != k_network_configuration_file_size {
            return Err(BLFLibError::from(format!(
                "{} is {} bytes, the game expects {}",
                title_storage_output::network_configuration_file_name, file.len(), k_network_configuration_file_size
            )));
        }

        let network_configuration: s_network_configuration = read_structure(
            validate_buffer_contents(&file, k_network_configuration_file_version)?
        )?;

        write_json_file(&network_configuration, title_storage_config::network_configuration_file_path(config_folder))?;

        やった!(task)
    }

    fn build_hoppers(config_folder: &String, output_folder: &String) -> BLFLibResult {
        let mut task = console_task::start("Building Hoppers");

        let mut game_config = s_multiplayer_game_config::default();
        let mut game_variants = BTreeMap::<String, s_game_variant>::new();
        let mut leaderboard_identifiers = BTreeMap::<u32, usize>::new();
        let mut hopper_count = 0;

        let hoppers_folder = title_storage_config::hoppers_folder_path(config_folder);
        if exists(&hoppers_folder)? {
            for file_name in get_files_in_folder(&hoppers_folder)? {
                let is_hopper_slot = file_name.strip_suffix(".json")
                    .and_then(|name| name.parse::<usize>().ok())
                    .is_some_and(|index| index < k_maximum_hoppers);
                if !is_hopper_slot {
                    task.add_warning(format!(
                        "Ignoring hoppers/{file_name}: hoppers are named for their slot, 00.json to {:0>2}.json.", k_maximum_hoppers - 1
                    ));
                }
            }
        }

        for hopper_index in 0..k_maximum_hoppers {
            let hopper_file_path = title_storage_config::hopper_file_path(config_folder, hopper_index);
            if !exists(&hopper_file_path)? {
                continue;
            }

            let mut hopper: hopper_config = read_json_file(&hopper_file_path)?;

            fill_from_english(&mut hopper.configuration.m_name);
            fill_from_english(&mut hopper.configuration.m_description);

            if hopper.configuration.m_hopper_type == e_hopper_type::none {
                task.add_warning(format!("Hopper {hopper_index:0>2} has no type and will not appear in game."));
            }
            else if !hopper.configuration.is_valid() {
                task.add_error(format!(
                    "Hopper {hopper_index:0>2} \"{}\" has settings the game rejects and will not appear in game.",
                    hopper.configuration.m_name.get(k_english).map(|name| name.get_string().unwrap_or_default()).unwrap_or_default()
                ));
            }
            else if let Some(other_hopper) = leaderboard_identifiers.insert(hopper.configuration.m_leaderboard_identifier, hopper_index) {
                task.add_warning(format!(
                    "Hoppers {other_hopper:0>2} and {hopper_index:0>2} share leaderboard {}.", hopper.configuration.m_leaderboard_identifier
                ));
            }

            if hopper.playlist.entries.is_empty() {
                task.add_warning(format!("Hopper {hopper_index:0>2} has no games to play."));
            }
            if hopper.playlist.entries.len() > k_maximum_playlist_entries {
                return Err(BLFLibError::from(format!(
                    "Hopper {hopper_index:0>2} has {} games, the most a hopper holds is {}.",
                    hopper.playlist.entries.len(), k_maximum_playlist_entries
                )));
            }

            let mut playlist = s_game_variant_playlist {
                unknown0: hopper.playlist.unknown0,
                name: StaticWcharString::from_string(&hopper.playlist.name)?,
                entry: Vec::with_capacity(hopper.playlist.entries.len()),
            };

            for entry in hopper.playlist.entries {
                if !game_variants.contains_key(&entry.game_variant) {
                    let game_variant: s_game_variant = read_json_file(
                        title_storage_config::game_variant_file_path(config_folder, &entry.game_variant)
                    )?;
                    game_variant.validate()?;
                    game_variants.insert(entry.game_variant.clone(), game_variant);
                }

                if entry.preference <= 0 {
                    task.add_warning(format!(
                        "Hopper {hopper_index:0>2}: {} on map {} has preference {} and may never be picked.",
                        entry.game_variant, entry.map_id, entry.preference
                    ));
                }

                playlist.entry.push(s_game_variant_playlist_entry {
                    unknown0: entry.unknown0,
                    map_id: entry.map_id,
                    map_names: entry.map_names,
                    preference: entry.preference,
                    variant: game_variants[&entry.game_variant].clone(),
                });
            }

            game_config.hopper_configurations.get_mut()[hopper_index] = hopper.configuration;
            game_config.playlists.get_mut()[hopper_index] = playlist;
            hopper_count += 1;
        }

        if hopper_count == 0 {
            task.add_error("No hoppers were found.");
        }

        let file = create_compressed_network_storage_buffer_file(
            k_multiplayer_hopper_file_version,
            &write_structure(&game_config, k_multiplayer_game_config_size)?,
            k_multiplayer_hopper_file_download_buffer_max_size,
        )?;

        write_output_file(title_storage_output::file_path(output_folder, title_storage_output::hopper_file_name), &file)?;

        task.add_message(format!("Built {hopper_count} hoppers with {} game variants.", game_variants.len()));

        やった!(task)
    }

    fn build_config_hoppers(files_folder: &String, config_folder: &String) -> BLFLibResult {
        let mut task = console_task::start("Converting Hoppers");

        let file_path = title_storage_output::file_path(files_folder, title_storage_output::hopper_file_name);
        if !exists(&file_path)? {
            task.add_warning("No hoppers are present.");
            やった!(task);
        }

        let game_config: s_multiplayer_game_config = read_structure(&read_compressed_network_storage_buffer_file(
            &fs::read(&file_path)?,
            k_multiplayer_hopper_file_version,
            k_multiplayer_game_config_size,
        )?)?;

        // Playlists repeat their game variants in full, so write each distinct one once.
        let mut game_variants = BTreeMap::<String, s_game_variant>::new();
        let mut game_variant_file_name = |game_variant: &s_game_variant| -> String {
            let base_name = remove_invalid_characters(&game_variant.name.get_string().to_lowercase());
            let base_name = if base_name.is_empty() { String::from("unnamed") } else { base_name };

            let mut name = base_name.clone();
            let mut suffix = 2;
            loop {
                match game_variants.get(&name) {
                    None => {
                        game_variants.insert(name.clone(), game_variant.clone());
                        return name;
                    }
                    Some(existing) if existing == game_variant => return name,
                    Some(_) => {
                        name = format!("{base_name}_{suffix}");
                        suffix += 1;
                    }
                }
            }
        };

        for hopper_index in 0..k_maximum_hoppers {
            let mut configuration = game_config.hopper_configurations[hopper_index].clone();
            let playlist = &game_config.playlists[hopper_index];

            if configuration == c_hopper_configuration::default() && *playlist == s_game_variant_playlist::default() {
                continue;
            }

            clear_copies_of_english(&mut configuration.m_name);
            clear_copies_of_english(&mut configuration.m_description);

            let hopper = hopper_config {
                configuration,
                playlist: playlist_config {
                    unknown0: playlist.unknown0,
                    name: playlist.name.get_string(),
                    entries: playlist.entry.iter().map(|entry| playlist_entry_config {
                        unknown0: entry.unknown0,
                        map_id: entry.map_id,
                        map_names: entry.map_names.clone(),
                        preference: entry.preference,
                        game_variant: game_variant_file_name(&entry.variant),
                    }).collect(),
                },
            };

            write_json_file(&hopper, title_storage_config::hopper_file_path(config_folder, hopper_index))?;
        }

        for (name, game_variant) in &game_variants {
            write_json_file(game_variant, title_storage_config::game_variant_file_path(config_folder, name))?;
        }

        やった!(task)
    }

    fn build_message_of_the_day(config_folder: &String, output_folder: &String) -> BLFLibResult {
        let mut task = console_task::start("Building Message of the Day");

        let mut message_of_the_day = s_message_of_the_day::default();

        for language_code in k_language_suffixes {
            let motd_path = title_storage_config::motd_file_path(config_folder, language_code);
            if exists(&motd_path)? {
                let motd = read_file_to_string(&motd_path)?;
                *message_of_the_day.motd.get_mut(language_code).unwrap() = message_from_string(
                    motd.trim_end_matches(['\r', '\n']),
                    &format!("The {} MOTD", get_language_string(language_code)),
                )?;
            }
            else if language_code == k_english {
                task.add_warning("No English MOTD is present.");
            }

            let tips_path = title_storage_config::matchmaking_tips_file_path(config_folder, language_code);
            if exists(&tips_path)? {
                let tips: Vec<String> = read_text_file_lines(tips_path)?.into_iter().filter(|tip| !tip.is_empty()).collect();
                if tips.len() > k_maximum_match_faq_messages {
                    return Err(BLFLibError::from(format!(
                        "There are {} {} matchmaking tips, the most that fit is {}.",
                        tips.len(), get_language_string(language_code), k_maximum_match_faq_messages
                    )));
                }

                let messages = &mut message_of_the_day.faq.get_mut(language_code).unwrap().messages;
                for (index, tip) in tips.iter().enumerate() {
                    messages.push(message_from_string(
                        tip, &format!("{} matchmaking tip {}", get_language_string(language_code), index + 1)
                    )?);
                }
            }
            else if language_code == k_english {
                task.add_warning("No English matchmaking tips are present.");
            }
        }

        fill_from_english(&mut message_of_the_day.motd);
        fill_from_english(&mut message_of_the_day.faq);

        // The game picks one tip at random out of however many there are, so never hand it none.
        for faq in message_of_the_day.faq.values.iter_mut() {
            if faq.messages.is_empty() {
                faq.messages.push(StaticWcharString::default());
            }
        }

        let file = create_compressed_network_storage_buffer_file(
            k_message_of_the_day_file_version,
            &write_structure(&message_of_the_day, k_message_of_the_day_size)?,
            k_motd_download_buffer_max_size,
        )?;

        write_output_file(title_storage_output::file_path(output_folder, title_storage_output::motd_file_name), &file)?;

        やった!(task)
    }

    fn build_config_message_of_the_day(files_folder: &String, config_folder: &String) -> BLFLibResult {
        let mut task = console_task::start("Converting Message of the Day");

        let file_path = title_storage_output::file_path(files_folder, title_storage_output::motd_file_name);
        if !exists(&file_path)? {
            task.add_warning("No message of the day is present.");
            やった!(task);
        }

        let mut message_of_the_day: s_message_of_the_day = read_structure(&read_compressed_network_storage_buffer_file(
            &fs::read(&file_path)?,
            k_message_of_the_day_file_version,
            k_message_of_the_day_size,
        )?)?;

        for faq in message_of_the_day.faq.values.iter_mut() {
            faq.messages.retain(|message| !message.is_empty());
        }
        clear_copies_of_english(&mut message_of_the_day.motd);
        clear_copies_of_english(&mut message_of_the_day.faq);

        for (language_code, motd) in message_of_the_day.motd.iter() {
            if !motd.is_empty() {
                write_text_file(title_storage_config::motd_file_path(config_folder, language_code), &motd.get_string())?;
            }
        }

        for (language_code, faq) in message_of_the_day.faq.iter() {
            if !faq.messages.is_empty() {
                write_text_file_lines(
                    title_storage_config::matchmaking_tips_file_path(config_folder, language_code),
                    &faq.messages.iter().map(|message| message.get_string()).collect(),
                )?;
            }
        }

        やった!(task)
    }

    fn build_online_signatures(config_folder: &String, output_folder: &String) -> BLFLibResult {
        let mut task = console_task::start("Building Online Signatures");

        let config_path = title_storage_config::online_signatures_file_path(config_folder);
        let signatures: s_online_scenario_signatures = if exists(&config_path)? {
            read_json_file(&config_path)?
        } else {
            s_online_scenario_signatures::default()
        };

        if signatures.scenarios.is_empty() {
            // The game treats a file with no signatures as a failed download, and it will not
            // matchmake until this file has downloaded.
            task.add_error("No online signatures are present: the game needs at least one before it will matchmake.");
        }
        if signatures.scenarios.len() > k_maximum_online_scenario_signatures {
            return Err(BLFLibError::from(format!(
                "There are {} online signatures, the most that fit is {}.",
                signatures.scenarios.len(), k_maximum_online_scenario_signatures
            )));
        }

        let file = create_compressed_network_storage_buffer_file(
            k_online_signatures_file_version,
            &write_structure(&signatures, k_online_scenario_signatures_size)?,
            k_online_signatures_buffer_max_size,
        )?;

        write_output_file(title_storage_output::file_path(output_folder, title_storage_output::online_signatures_file_name), &file)?;

        やった!(task)
    }

    fn build_config_online_signatures(files_folder: &String, config_folder: &String) -> BLFLibResult {
        let mut task = console_task::start("Converting Online Signatures");

        let file_path = title_storage_output::file_path(files_folder, title_storage_output::online_signatures_file_name);
        if !exists(&file_path)? {
            task.add_warning("No online signatures are present.");
            やった!(task);
        }

        let signatures: s_online_scenario_signatures = read_structure(&read_compressed_network_storage_buffer_file(
            &fs::read(&file_path)?,
            k_online_signatures_file_version,
            k_online_scenario_signatures_size,
        )?)?;

        write_json_file(&signatures, title_storage_config::online_signatures_file_path(config_folder))?;

        やった!(task)
    }
}
