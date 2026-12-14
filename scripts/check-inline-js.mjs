import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
for (const file of ['index.html', 'app.html', 'landing.html']) {
  const html = await readFile(new URL('../' + file, import.meta.url), 'utf8');
  for (const [index, [, attributes, source]] of [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].entries()) {
    if (/\bsrc\s*=/.test(attributes)) continue;
    if (/application\/ld\+json/.test(attributes)) JSON.parse(source);
    else new vm.Script(source, { filename: `${file}:inline-script-${index + 1}` });
  }
}
for (const file of ['cloud-auth.js', 'home-route.js', 'home.js', 'sw.js', 'assets/app-colours.js', 'assets/languages.js']) {
  new vm.Script(await readFile(new URL('../' + file, import.meta.url), 'utf8'), { filename: file });
}
console.log('Syntax OK: homepage, app, legacy route, authentication and service worker');
