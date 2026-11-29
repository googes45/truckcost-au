import { createHash } from 'node:crypto';
import { access, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PROJECT = fileURLToPath(new URL('../', import.meta.url));
const SOURCE_HASH = 'd6475ed0761a0cf3dd282dbaa7d8b1abd53e1bd33ed3ff553795764cade9d31e';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const DENSITIES = [['mdpi',48,108],['hdpi',72,162],['xhdpi',96,216],['xxhdpi',144,324],['xxxhdpi',192,432]];

export async function applyNativeBranding(platform, project=PROJECT) {
  if (!['android','ios','both'].includes(platform)) throw new Error('Unexpected native platform: '+platform);
  if (sha256(await readFile(resolve(project,'icons/icon-512.png'))) !== SOURCE_HASH)
    throw new Error('Launcher branding source changed; review and regenerate the native launcher assets');
  const dir=resolve(project,'scripts/native-branding');
  const checksums=new Map((await readFile(resolve(dir,'SHA256SUMS'),'utf8')).trim().split('\n').map(line=>{
    const [hash,file]=line.trim().split(/\s+/);
    return [file,hash];
  }));
  const updates=[];
  async function queue(asset, size, target) {
    const bytes=await readFile(resolve(dir,asset));
    const pngHeader=Buffer.from([137,80,78,71,13,10,26,10]);
    if (sha256(bytes)!==checksums.get(asset) || !bytes.subarray(0,8).equals(pngHeader) ||
        bytes.readUInt32BE(16)!==size || bytes.readUInt32BE(20)!==size || bytes[25]!==2)
      throw new Error('Unexpected launcher asset: '+asset);
    await access(target);
    updates.push({target,bytes});
  }
  if (platform==='android'||platform==='both') {
    const res=resolve(project,'android/app/src/main/res');
    for (const [density,legacy,adaptive] of DENSITIES) {
      const mip=resolve(res,'mipmap-'+density);
      for (const variant of ['ic_launcher','ic_launcher_round'])
        await queue('android-'+density+'.png',legacy,resolve(mip,variant+'.png'));
      await queue('android-'+density+'-adaptive.png',adaptive,resolve(mip,'ic_launcher_foreground.png'));
    }
  }
  if (platform==='ios'||platform==='both') {
    const icons=resolve(project,'ios/App/App/Assets.xcassets/AppIcon.appiconset');
    const slot=JSON.parse(await readFile(resolve(icons,'Contents.json'),'utf8')).images?.find(
      image=>image.platform==='ios' && image.idiom==='universal' && image.size==='1024x1024'
    );
    if (!slot||slot.filename!=='AppIcon-512@2x.png') throw new Error('Unexpected Capacitor iOS launcher slot');
    await queue('ios-appicon-1024.png',1024,resolve(icons,slot.filename));
  }
  for (const {target,bytes} of updates) await writeFile(target,bytes);
  console.log('Applied verified launcher branding to '+updates.length+' '+platform+' resources');
}
