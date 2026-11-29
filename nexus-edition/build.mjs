// Reproducible internal static candidate assembly. Not Nexus n:build or an approved public release.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createHash} from 'node:crypto';import {PAGES} from './lostpages/game/layout.mjs';
const root=path.dirname(fileURLToPath(import.meta.url)),dest=path.join(root,'dist','lostpages');
const withComic=process.argv.includes('--comic');
if(process.argv.slice(2).some(x=>x!=='--comic'))throw Error('Unknown build argument');
const bookFiles=['index.html','book.css','comic_contract.json','comic_state.mjs','host.mjs','scene.mjs','models/manifest.json'];
let comicMedia=[];
if(withComic){
 const lock=JSON.parse(await fs.readFile(path.join(root,'comic-asset-lock.json'),'utf8'));
 comicMedia=Object.entries(lock.files).filter(([p])=>p.startsWith('book/models/'));
 if(comicMedia.length!==24)throw Error('Unexpected comic media inventory');
 for(const [name,expected] of Object.entries(lock.files)){
  if(!/^(assets\/(JR|Museum_P25)\.glb|book\/models\/(LP0[1-8]\.(glb|mp4)|page0[1-8]\.jpg))$/.test(name))throw Error('Unexpected asset lock path: '+name);
  const f=path.join(root,'lostpages',name),info=await fs.lstat(f).catch(()=>null);
  if(!info?.isFile()||info.isSymbolicLink())throw Error('Missing locked comic asset: '+name);
  const data=await fs.readFile(f);if(data.length!==expected.bytes||createHash('sha256').update(data).digest('hex')!==expected.sha256)throw Error('Comic asset digest mismatch: '+name);
 }
 for(const name of bookFiles){const i=await fs.lstat(path.join(root,'lostpages','book',name));if(!i.isFile()||i.isSymbolicLink())throw Error('Invalid comic source: '+name)}
}
const assetLock=JSON.parse(await fs.readFile(path.join(root,'asset-lock.json'),'utf8'));
for(const [name,expected] of Object.entries(assetLock.files)){const file=path.join(root,'lostpages','assets',name);let info=await fs.lstat(file).catch(()=>null);if(!info?.isFile()||info.isSymbolicLink())throw Error('Missing approved local asset: '+name);const data=await fs.readFile(file);if(data.length!==expected.bytes||createHash('sha256').update(data).digest('hex')!==expected.sha256)throw Error('Asset digest mismatch: '+name);}
const assetNames=(await fs.readdir(path.join(root,'lostpages','assets'))).sort();if(JSON.stringify(assetNames)!==JSON.stringify(Object.keys(assetLock.files).sort()))throw Error('Unexpected asset files');
await fs.rm(path.join(root,'dist'),{recursive:true,force:true});await fs.mkdir(dest,{recursive:true});
for(const name of ['index.html','style.css','assets','game','vendor'])await fs.cp(path.join(root,'lostpages',name),path.join(dest,name),{recursive:true});
if(withComic){
 for(const name of [...bookFiles,...comicMedia.map(([name])=>name.slice('book/'.length))]){
  const target=path.join(dest,'book',name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.copyFile(path.join(root,'lostpages','book',name),target);
 }
 const index=path.join(dest,'index.html'),html=await fs.readFile(index,'utf8'),marker='<div class="fine">';
 if(html.split(marker).length!==2)throw Error('Museum entry changed; re-review comic link');
 await fs.writeFile(index,html.replace(marker,'<p><a href="book/" style="color:#e9ce93">Read the animated webcomic</a></p>'+marker));
}
for(const p of PAGES){const dir=path.join(dest,'ar',p.slug);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'index.html'),`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Lost Pages</title></head><body><a href="../../?page=${p.page}">Continue to The Lost Pages</a><script>const u=new URL('../../',location.href);u.search=location.search;u.searchParams.set('page','${p.page}');u.hash=location.hash;location.replace(u);</script></body></html>\n`);}
async function files(dir){let a=[];for(const ent of await fs.readdir(dir,{withFileTypes:true})){const p=path.join(dir,ent.name);if(ent.isDirectory())a.push(...await files(p));else if(ent.isFile())a.push(p);else throw Error('Unexpected special file');}return a;}
let list=[];for(const f of (await files(dest)).sort()){let b=await fs.readFile(f);list.push({path:path.relative(dest,f),bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')})}await fs.writeFile(path.join(dest,'candidate-manifest.json'),JSON.stringify({scope:withComic?'internal R06 Living Comic and first playable; not public-release artifact':'internal first-playable R06 candidate, not public-release artifact',...(withComic?{comicRevision:'R06',comicPages:8,comicAssets:'locked internal media',comicStatus:'instructional previews; browser and device gates open'}:{}),releaseGate:'blocked-browser-device-rights',revision:'R06',base:'/lostpages/',target:'https://luminarylabs.dev/lostpages/',enginePin:'55b7f33f6d008b2e3b120e370f09b96ed73105e9',pagesImplemented:['page01'],legacyRouteAliases:8,files:list},null,2)+'\n');console.log('Built',list.length,'files;',list.reduce((s,x)=>s+x.bytes,0),'bytes');
