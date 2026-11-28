/**
 * Deterministic, high-contrast (on H&E tissue) colors for cell types.
 *
 * Colors are not stored anywhere: each cell type's color is derived from its name, hashed with a
 * fixed seed, so the same type gets the same color on every load, in every session and browser.
 */

const CELL_TYPE_PALETTE: readonly string[] = [
  '#FFD60A', // yellow
  '#00E5FF', // cyan
  '#A6F000', // lime
  '#FFFFFF', // white
  '#FF8A00', // orange
  '#00C26E', // green
  '#2E6BFF', // blue
  '#FF3030', // red
  '#101010', // black
  '#A3A3A3', // grey
];

export const FALLBACK_CELL_TYPE_COLOR = '#A3A3A3';

/** Change this to reshuffle every cell type's color at once. */
const CELL_TYPE_COLOR_SEED = 0x5eed;

/** 32-bit FNV-1a hash of `text`, starting from `seed`. */
function hashString(text: string, seed: number): number {
  let hash = (0x811c9dc5 ^ seed) >>> 0;
  for (let index = 0; index < text.length; index++) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash;
}

/** The palette slot a cell type prefers, from its (trimmed, case-insensitive) name. */
function preferredSlot(name: string): number {
  return hashString(name.trim().toLowerCase(), CELL_TYPE_COLOR_SEED) % CELL_TYPE_PALETTE.length;
}

/**
 * Returns a map of cellTypeId → color for the given cell types.
 *
 * Each type takes the palette slot its name hashes to; if an older type (lower id) already holds it,
 * it takes the next free slot. So while there are no more types than colors, every type has its own
 * color, and adding a new type never changes the color of an existing one. Past the palette size,
 * types share colors by their hashed slot.
 */
export function cellTypeColorMap(cellTypes: readonly { id: number; name: string }[]): Map<number, string> {
  const colors = new Map<number, string>();
  const taken = new Set<number>();
  const byAge = [...cellTypes].sort((a, b) => a.id - b.id);
  for (const type of byAge) {
    let slot = preferredSlot(type.name);
    if (taken.size < CELL_TYPE_PALETTE.length) {
      while (taken.has(slot)) slot = (slot + 1) % CELL_TYPE_PALETTE.length;
      taken.add(slot);
    }
    colors.set(type.id, CELL_TYPE_PALETTE[slot]);
  }
  return colors;
}
