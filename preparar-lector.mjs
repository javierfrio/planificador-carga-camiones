import { copyFile, mkdir } from 'node:fs/promises';

const vendor = new URL('./dist/vendor/', import.meta.url);
await mkdir(vendor, { recursive: true });

const packages = {
  'tesseract.js/dist': ['tesseract.min.js', 'worker.min.js'],
  'tesseract.js-core': ['tesseract-core-lstm.wasm', 'tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm', 'tesseract-core-simd-lstm.wasm.js'],
  '@tesseract.js-data/eng/4.0.0_best_int': ['eng.traineddata.gz']
};

for (const [directory, files] of Object.entries(packages)) {
  for (const file of files) {
    await copyFile(new URL(`./node_modules/${directory}/${file}`, import.meta.url), new URL(file, vendor));
  }
}
