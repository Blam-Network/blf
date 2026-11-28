import { c } from "@craftycodie/cstruct";
import {
  k_maximum_players,
  s_game_results_player_vs_player_statistics,
} from "../../../blam/haloreach/v12065_11_08_24_1738_tu1actual/game/game_results.js";
import { blf, CStructBLFChunk } from "../../../blf_chunk.js";

@blf.chunk("mps2", 4.1)
export class s_blf_chunk_game_results_player_vs_player_statistics extends CStructBLFChunk(
  c.struct({
    players: s_game_results_player_vs_player_statistics
      .array(k_maximum_players)
      .padBefore(4),
  })
) {}
