import { mkdir, copyFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('../', import.meta.url));
const source = join(projectRoot, 'node_modules', '@ffmpeg', 'core', 'dist', 'esm');
const destination = join(projectRoot, 'public', 'ffmpeg');
await mkdir(destination, { recursive: true });

for (const filename of ['ffmpeg-core.js', 'ffmpeg-core.wasm']) {
  try {
    await copyFile(join(source, filename), join(destination, filename));
  } catch (error) {
    console.error(`Unable to copy ${filename} from @ffmpeg/core. Run npm install and retry.`);
    throw error;
  }
}
console.log('FFmpeg WebAssembly assets copied to public/ffmpeg.');
