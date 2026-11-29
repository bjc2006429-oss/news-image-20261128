// Entry program for the news-image-20261128 submission.
// Copies the pre-built entry.png (1024x1024, under 1 MiB) into the output
// directory the grader provides. Node 22, standard library only, no network.
// Refuses to run when the image is missing, too big, not a PNG, or larger
// than the 1024x1024 limit, so a bad build fails loudly instead of
// submitting a broken entry.
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1024 * 1024;
const MAX_SIDE = 1024;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

if (!existsSync(source)) {
  throw new Error(`entry.png not found next to main.ts (${source})`);
}

const size = statSync(source).size;
if (size > MAX_BYTES) {
  throw new Error(`entry.png is ${size} bytes, over the 1 MiB limit`);
}

const bytes = readFileSync(source);
if (!bytes.subarray(0, 8).equals(PNG_MAGIC)) {
  throw new Error("entry.png does not start with the PNG magic bytes");
}

// Width and height live in the IHDR chunk: 4-byte magic, 4-byte length,
// 4-byte "IHDR", then width and height as big-endian 32-bit integers.
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_SIDE || height > MAX_SIDE) {
  throw new Error(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);

// Read the copy back and compare it byte-for-byte with the source, so a
// truncated or corrupted write fails loudly instead of submitting a
// damaged image.
const written = readFileSync(target);
if (!written.equals(bytes)) {
  throw new Error(`entry.png copy mismatch: wrote ${written.length} bytes, expected ${size}`);
}
console.log(`wrote ${target} (${width}x${height}, ${written.length} bytes, copy verified)`);
