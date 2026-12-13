import { cp, readFile, writeFile } from 'node:fs/promises';
const asset = file => new URL('../www/' + file, import.meta.url);
const copy = (path,name) => cp(new URL(path, import.meta.url),asset(name));
await copy('../node_modules/@supabase/supabase-js/dist/umd/supabase.js','supabase.js');
await copy('./mobile.css','mobile.css');
const file = asset('index.html');
let html = await readFile(file,'utf8');
const cdn = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
if (!html.includes(cdn)) throw Error('Review the authentication dependency before packaging');
html = html.replace('<head>', '<head>\n<script src="./native-bridge.js"></script>')
  .replace(cdn,'./supabase.js')
  .replace('</head>','<link rel="stylesheet" href="./mobile.css"></head>')
  .replace('<link rel="manifest" href="manifest.webmanifest">','');
// A failed native boot must not expose the old browser fallback, which can
// overwrite an existing signed-in workspace with demo records.
const start = html.indexOf('<div id="login"');
const end = html.indexOf('<div id="app"',start);
if (start < 0 || end <= start || /<script[^>]+src="https?:/i.test(html)) throw Error('Invalid mobile shell');
html = html.slice(0,start) + '<div id="login" class="login"><div class="loginbox"><div class="logo">TruckingCostr <span>AU</span></div><p role="status">Opening your workspace…</p><a href="?device=local">Open local workspace</a></div></div>\n' + html.slice(end);
await writeFile(file,html);
console.log('Packaged local sign-in, device workspaces and native bridge');
