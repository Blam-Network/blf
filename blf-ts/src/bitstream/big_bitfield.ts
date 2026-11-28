import type { BitfieldFields, BitfieldOf } from "./bitfield.js";
import type { c_bitstream_reader } from "./reader.js";
import type { c_bitstream_writer } from "./writer.js";

function lastWordMask(bitCount: number): number {
  const remainder = bitCount % 32;
  if (remainder === 0) {
    return 0xffffffff;
  }
  return (1 << remainder) - 1;
}

/** Pack bool flags into dword storage (`c_big_flags` / `get_bits_direct`). */
export function bigFlagsToWords(flags: readonly boolean[]): number[] {
  const bitCount = flags.length;
  const wordCount = Math.ceil(bitCount / 32);
  const words = Array.from({ length: wordCount }, () => 0);
  for (let word = 0; word < wordCount; word++) {
    let raw = 0;
    const base = word * 32;
    const bitsInWord = Math.min(32, bitCount - base);
    for (let bit = 0; bit < bitsInWord; bit++) {
      if (flags[base + bit]) {
        raw |= 1 << bit;
      }
    }
    if (word === wordCount - 1) {
      raw &= lastWordMask(bitCount);
    }
    words[word] = raw >>> 0;
  }
  return words;
}

/** Unpack dword storage into bool flags (`c_big_flags`). */
export function bigFlagsFromWords(
  words: readonly number[],
  bitCount: number
): boolean[] {
  const wordCount = Math.ceil(bitCount / 32);
  const flags = Array.from({ length: bitCount }, () => false);
  for (let word = 0; word < wordCount; word++) {
    let raw = (words[word] ?? 0) >>> 0;
    if (word === wordCount - 1) {
      raw &= lastWordMask(bitCount);
    }
    const base = word * 32;
    const bitsInWord = Math.min(32, bitCount - base);
    for (let bit = 0; bit < bitsInWord; bit++) {
      flags[base + bit] = ((raw >> bit) & 1) === 1;
    }
  }
  return flags;
}

export function bigBitfieldFromWords<const F extends BitfieldFields>(
  words: number[],
  fields: F
): BitfieldOf<F> {
  const result = {} as BitfieldOf<F>;
  for (let index = 0; index < fields.length; index++) {
    const key = fields[index] as F[number];
    const word = Math.floor(index / 32);
    const bit = index % 32;
    result[key] = !!(((words[word] ?? 0) >> bit) & 1);
  }
  return result;
}

export function bigBitfieldToWords<const F extends BitfieldFields>(
  value: BitfieldOf<F>,
  fields: F
): number[] {
  const wordCount = Math.ceil(fields.length / 32);
  const words = Array.from({ length: wordCount }, () => 0);
  for (let index = 0; index < fields.length; index++) {
    if (value[fields[index] as F[number]]) {
      words[Math.floor(index / 32)] |= 1 << (index % 32);
    }
  }
  if (wordCount > 0) {
    words[wordCount - 1] &= lastWordMask(fields.length);
  }
  return words;
}

export function decodeBigBitfield<const F extends BitfieldFields>(
  bitstream: c_bitstream_reader,
  name: string,
  fields: F
): BitfieldOf<F> {
  const wordCount = Math.ceil(fields.length / 32);
  const words: number[] = [];
  for (let i = 0; i < wordCount; i++) {
    words.push(bitstream.read_integer(name, 32));
  }
  if (wordCount > 0) {
    words[wordCount - 1] &= lastWordMask(fields.length);
  }
  return bigBitfieldFromWords(words, fields);
}

export function encodeBigBitfield<const F extends BitfieldFields>(
  bitstream: c_bitstream_writer,
  value: BitfieldOf<F>,
  fields: F,
  name: string
): void {
  for (const word of bigBitfieldToWords(value, fields)) {
    bitstream.write_integer(word, 32);
    const _ = name;
  }
}

export function defaultBigBitfield<const F extends BitfieldFields>(
  fields: F
): BitfieldOf<F> {
  const result = {} as BitfieldOf<F>;
  for (const field of fields) {
    result[field as F[number]] = false;
  }
  return result;
}
