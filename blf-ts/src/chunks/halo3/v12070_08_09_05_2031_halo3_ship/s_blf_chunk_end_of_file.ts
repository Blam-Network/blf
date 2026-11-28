import { c } from "@craftycodie/cstruct";
import { blf, CStructBLFChunk } from "../../../blf_chunk.js";

/** BLF end-of-file chunk (`_eof` 1.1). `file_size` is bytes written before this chunk. */
@blf.chunk("_eof", 1.1)
export class s_blf_chunk_end_of_file extends CStructBLFChunk(
  c.struct({
    file_size: c.u32(),
    authentication_type: c.u8(),
  })
) {}
