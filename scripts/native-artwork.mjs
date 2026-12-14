// Package the owner's approved platform variants from the branding sheet.
// This is a beta asset source. A full-size replacement can be dropped into
// assets/native/{android,ios}.png before the next build.
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { readdir, readFile, writeFile } from 'node:fs/promises';
const master = 'assets/approved-branding.webp';
const navy = '#021128';
const regions = {
  ios: { left: 13, top: 495, width: 126, height: 122 },
  android: { left: 163, top: 495, width: 129, height: 122 }
};
export async function icon(platform) {
  const source = 'assets/native/' + platform + '.png';
  if (existsSync(source)) return sharp(source).flatten({ background:navy }).resize(1024,1024).png().toBuffer();
  const area = regions[platform];
  const raw = await sharp(master).extract(area).removeAlpha().raw().toBuffer({resolveWithObject:true});
  // The reference tile has pre-rounded corners. Extend the edge colour
  // outside the artwork so each OS can apply its own icon mask.
  const { width, height, channels } = raw.info;
  const pixel = (x,y) => (y * width + x) * channels;
  for (let y=0;y<height;y++) {
    const depth = Math.min(y, height-y-1);
    const inset = Math.max(0, 16-depth);
    for(let x=0;x<inset;x++) {
      for(const col of [x,width-x-1]) {
        const src=pixel(x===col ? inset : width-inset-1,y);
        raw.data.copy(raw.data,pixel(col,y),src,src+channels);
      }
    }
  }
  const tile = await sharp(raw.data,{raw:raw.info}).resize({width:920}).png().toBuffer({resolveWithObject:true});
  const top = Math.floor((1024-tile.info.height)/2);
  return sharp(tile.data).extend({left:52,right:52,top,bottom:1024-tile.info.height-top,extendWith:'copy'}).png().toBuffer();
}

async function launch(size,mark) {
  const side = Math.round(size*0.245);
  const badge = await sharp(mark).resize(side,side).png().toBuffer();
  return sharp({create:{width:size,height:size,channels:3,background:navy}})
    .composite([{input:badge,gravity:'centre'}]).removeAlpha().png().toBuffer();
}
export async function configureArtwork(platform) {
  const mark=await icon(platform);
  const ios='ios/App/App/Assets.xcassets';
  const res='android/app/src/main/res';
  const dir=platform==='ios'?'ios/App/App/public':'android/app/src/main/assets/public';
  for(const n of [192,512]) await sharp(mark).resize(n,n).png().toFile(dir+'/icons/icon-'+n+'.png');
  if(platform==='ios'){
    await writeFile(ios+'/AppIcon.appiconset/AppIcon-512@2x.png',mark);
    const splash=await launch(2732,mark);
    for(const file of await readdir(ios+'/Splash.imageset')){
      if(file.endsWith('.png'))await writeFile(ios+'/Splash.imageset/'+file,splash);
    }
  }else{
    const densities={mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4};
    for(const [density,scale] of Object.entries(densities)){
      const dest=res+'/mipmap-'+density;
      const legacy=await sharp(mark).resize(48*scale).png().toBuffer();
      const pad=24*scale;
      const adaptive=await sharp(mark).resize(60*scale).extend({top:pad,left:pad,right:pad,bottom:pad,background:'#fff'}).png().toBuffer();
      await writeFile(dest+'/ic_launcher.png',legacy);
      await writeFile(dest+'/ic_launcher_round.png',legacy);
      await writeFile(dest+'/ic_launcher_foreground.png',adaptive);
    }
    const splash=await launch(1200,mark);
    for(const file of await readdir(res)) {
      const dest=res+'/'+file+'/splash.png';
      if(file.startsWith('drawable') && existsSync(dest))await writeFile(dest,splash);
    }
    const styles = res+'/values/styles.xml';
    const xml=await readFile(styles,'utf8');
    if(!xml.includes('windowSplashScreenBackground'))await writeFile(styles,xml.replace(
      '<item name="android:background">@drawable/splash</item>',
      '<item name="android:background">'+navy+'</item>\n        <item name="windowSplashScreenBackground">'+navy+'</item>\n        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher</item>'
    ));
  }
}
