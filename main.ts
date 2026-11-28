import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyRequiredTree(source: string, destination: string, label: string): void {
  if (!existsSync(source)) throw new Error(`Required ${label} directory is missing: ${source}`);
  mkdirSync(destination, { recursive: true });
  cpSync(source, destination, { recursive: true, force: true, errorOnExist: false });
}

try {
  const appSource = join(root, 'app');
  const shotsSource = join(root, 'screenshots');
  const appOutput = join(output, 'app');
  const shotsOutput = join(output, 'screenshots');

  if (!existsSync(join(appSource, 'index.html'))) throw new Error('app/index.html is required.');
  if (!existsSync(shotsSource)) throw new Error('screenshots/ is required. Capture the real application before building output.');
  rmSync(appOutput, { recursive: true, force: true });
  rmSync(shotsOutput, { recursive: true, force: true });
  rmSync(join(output, 'dossier.json'), { force: true });
  copyRequiredTree(appSource, appOutput, 'application');
  copyRequiredTree(shotsSource, shotsOutput, 'screenshots');

  const dossier = buildDossier(output, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  writeFileSync(join(output, 'dossier.json'), dossier, { encoding: 'utf8' });
  process.stdout.write(`HomeLedger OS written to ${output}\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`HomeLedger OS build failed: ${message}\n`);
  process.exitCode = 1;
}
