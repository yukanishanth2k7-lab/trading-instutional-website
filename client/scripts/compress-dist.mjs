import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientRoot = path.resolve(__dirname, '..');

const COMPRESSIBLE_EXTS = new Set(['.html', '.js', '.mjs', '.css', '.svg', '.json', '.xml', '.txt']);
const MIN_BYTES = 512;

function parseOutDir(argv) {
  for (const arg of argv) {
    if (arg.startsWith('--out-dir=')) {
      return path.resolve(clientRoot, arg.slice('--out-dir='.length));
    }
  }
  return path.join(clientRoot, 'dist');
}

function walkFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else out.push(full);
  }
  return out;
}

const outDir = parseOutDir(process.argv.slice(2));
if (!fs.existsSync(outDir)) {
  console.error(`[COMPRESS ERROR] Directory not found: ${outDir}`);
  process.exit(1);
}

let count = 0;
let rawTotal = 0;
let brTotal = 0;
let gzTotal = 0;

for (const file of walkFiles(outDir)) {
  const ext = path.extname(file).toLowerCase();
  if (!COMPRESSIBLE_EXTS.has(ext)) continue;

  const raw = fs.readFileSync(file);
  if (raw.length < MIN_BYTES) continue;

  const br = zlib.brotliCompressSync(raw, {
    params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
  });
  const gz = zlib.gzipSync(raw, { level: 9 });

  if (br.length < raw.length) fs.writeFileSync(`${file}.br`, br);
  if (gz.length < raw.length) fs.writeFileSync(`${file}.gz`, gz);

  count++;
  rawTotal += raw.length;
  brTotal += Math.min(raw.length, br.length);
  gzTotal += Math.min(raw.length, gz.length);
}

console.log(
  `[COMPRESS OK] Pre-compressed ${count} files in ${outDir}: raw ${(rawTotal / 1024).toFixed(1)} KB -> gzip ${(gzTotal / 1024).toFixed(1)} KB / brotli ${(brTotal / 1024).toFixed(1)} KB`
);
