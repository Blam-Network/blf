import type {
  c_bitstream_reader,
  c_bitstream_writer,
} from "../../../../../bitstream/index.js";
import { BlfError } from "../../../../../error.js";
import { class_union } from "../../memory/class_union.js";
import {
  c_custom_timer_reference,
  c_custom_variable_reference,
  c_object_reference,
  c_player_reference,
  c_team_reference,
  custom_timer_reference_field,
  custom_variable_reference_field,
  object_reference_field,
  player_reference_field,
  team_reference_field,
} from "./megalogamengine_references.js";

function requireField<T>(value: T | undefined, message: string): T {
  if (value === undefined) {
    throw new BlfError(message);
  }
  return value;
}

/** Matches `e_variable_type` in blf_lib `megalogamengine_variant_variable.rs`. */
export enum e_variable_type {
  custom_variable = 0,
  player = 1,
  object = 2,
  team = 3,
  custom_timer = 4,
}

export class s_variant_variable {
  m_type: e_variable_type = e_variable_type.custom_variable;
  m_player?: c_player_reference;
  m_object?: c_object_reference;
  m_team?: c_team_reference;
  m_custom_timer?: c_custom_timer_reference;
  m_custom_variable?: c_custom_variable_reference;
  decode(bitstream: c_bitstream_reader): void {
    this.m_type = bitstream.read_enum("type", 3, e_variable_type);
    switch (this.m_type) {
      case e_variable_type.custom_variable: {
        const custom_variable = new c_custom_variable_reference();
        custom_variable.decode(bitstream);
        this.m_custom_variable = custom_variable;
        break;
      }
      case e_variable_type.player: {
        const player = new c_player_reference();
        player.decode(bitstream);
        this.m_player = player;
        break;
      }
      case e_variable_type.object: {
        const object = new c_object_reference();
        object.decode(bitstream);
        this.m_object = object;
        break;
      }
      case e_variable_type.team: {
        const team = new c_team_reference();
        team.decode(bitstream);
        this.m_team = team;
        break;
      }
      case e_variable_type.custom_timer: {
        const custom_timer = new c_custom_timer_reference();
        custom_timer.decode(bitstream);
        this.m_custom_timer = custom_timer;
        break;
      }
      default:
        break;
    }
  }
  encode(bitstream: c_bitstream_writer): void {
    bitstream.write_enum(this.m_type, 3, e_variable_type);
    switch (this.m_type) {
      case e_variable_type.custom_variable:
        requireField(
          this.m_custom_variable,
          "m_custom_variable does not exist."
        ).encode(bitstream);
        break;
      case e_variable_type.player:
        requireField(this.m_player, "m_player does not exist.").encode(
          bitstream
        );
        break;
      case e_variable_type.object:
        requireField(this.m_object, "m_object does not exist.").encode(
          bitstream
        );
        break;
      case e_variable_type.team:
        requireField(this.m_team, "m_team does not exist.").encode(bitstream);
        break;
      case e_variable_type.custom_timer:
        requireField(
          this.m_custom_timer,
          "m_custom_timer does not exist."
        ).encode(bitstream);
        break;
      default:
        throw new BlfError(`Invalid s_variant_variable: type ${this.m_type}`);
    }
  }
}

export function variant_variable_field() {
  return class_union(
    () => new s_variant_variable(),
    4,
    { property: "m_type", offset: 3, type: "u8" },
    () => ({
      [e_variable_type.custom_variable]: [
        {
          property: "m_custom_variable",
          field: custom_variable_reference_field(),
          offset: 0,
        },
      ],
      [e_variable_type.player]: [
        { property: "m_player", field: player_reference_field(), offset: 0 },
      ],
      [e_variable_type.object]: [
        { property: "m_object", field: object_reference_field(), offset: 0 },
      ],
      [e_variable_type.team]: [
        { property: "m_team", field: team_reference_field(), offset: 0 },
      ],
      [e_variable_type.custom_timer]: [
        {
          property: "m_custom_timer",
          field: custom_timer_reference_field(),
          offset: 0,
        },
      ],
    })
  );
}
