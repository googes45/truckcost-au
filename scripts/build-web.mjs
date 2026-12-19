import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();
const webDir = resolve(root, 'www');
const files = [
  'app.html',
  'assets/languages.js',
  'assets/languages.css',
  'assets/locales',
  'assets/road-palettes.css',
  'assets/app-colours.css',
  'assets/app-colours.js',
  'cloud-auth.js',
  'fleet.js',
  'privacy.html',
  'terms.html',
  'delete-account.html',
  'icons',
];

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });
for (const file of files) {
  await cp(resolve(root, file), resolve(webDir, file === 'app.html' ? 'index.html' : file), { recursive: true });
}
console.log('Prepared Capacitor web assets in ./www');
