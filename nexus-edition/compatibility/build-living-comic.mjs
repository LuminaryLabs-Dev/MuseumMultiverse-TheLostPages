// Generate an explicitly authorized development preview at /apps/lost-pages/.
// Never changes the existing AR, print, launcher, book, or separate /lostpages game.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const [output, sourceCommit, approval]=process.argv.slice(2);
assert.ok(output && /^[a-f0-9]{40}$/.test(sourceCommit??'') && approval==='--authorized-preview','Usage: node compatibility/build-living-comic.mjs NEW_DIRECTORY SOURCE_COMMIT --authorized-preview');
const dest=path.resolve(output),dist=path.join(root,'dist/lostpages'),base='apps/lost-pages',runtime=base+'/living-comic';
assert.ok(dest!==root && !dest.startsWith(root+path.sep) && !root.startsWith(dest+path.sep),'Use an isolated new staging directory');
assert.ok(!(await fs.lstat(dest).catch(()=>null)),'Staging destination must not already exist');
const manifest=JSON.parse(await fs.readFile(path.join(dist,'candidate-manifest.json'),'utf8'));
assert.equal(manifest.comicRevision,'R06');assert.equal(manifest.comicPages,8);assert.equal(manifest.enginePin,'55b7f33f6d008b2e3b120e370f09b96ed73105e9');
const lock=JSON.parse(await fs.readFile(path.join(root,'comic-asset-lock.json'),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
const gitSha=b=>createHash('sha1').update(`blob ${b.length}\0`).update(b).digest('hex');
const safe=p=>p.split('/').every(x=>x&&x!=='.'&&x!=='..')&&!p.includes('\\');
let inventory=new Map();for(const f of manifest.files){assert.ok(safe(f.path)&&!inventory.has(f.path),'Invalid manifest path');const p=path.join(dist,f.path);let info=await fs.lstat(p);assert.ok(info.isFile()&&!info.isSymbolicLink());const b=await fs.readFile(p);assert.equal(b.length,f.bytes);assert.equal(sha(b),f.sha256);inventory.set(f.path,b)}
assert.equal(inventory.size,manifest.files.length);
let files=new Map();const add=(p,b)=>{assert.ok(safe(p)&&!files.has(p));files.set(p,Buffer.isBuffer(b)?b:Buffer.from(b))};
const bookFiles=['book.css','comic_contract.json','comic_state.mjs','host.mjs','scene.mjs','models/manifest.json'];
const media=Object.entries(lock.files).filter(([p])=>p.startsWith('book/models/'));assert.equal(media.length,24);
for(const [p,x] of media){assert.match(p,/^book\/models\/(LP0[1-8]\.(glb|mp4)|page0[1-8]\.jpg)$/);const b=inventory.get(p);assert.ok(b);assert.equal(b.length,x.bytes);assert.equal(sha(b),x.sha256);add(`${runtime}/${p}`,b)}
for(const p of inventory.keys())if(p.startsWith('vendor/')||p==='game/gltf.mjs'){assert.match(p,/\.(?:js|mjs|json)$/);add(`${runtime}/${p}`,inventory.get(p))}
for(const p of bookFiles){const b=inventory.get('book/'+p);assert.ok(b);let c=b.toString('utf8');
 if(p==='comic_contract.json'){let o=JSON.parse(c);assert.equal(o.pages.length,8);assert.equal(o.pages[0].gameHref,'../?page=page01');o.pages[0].gameHref='/lostpages/?page=page01';for(const v of o.pages.slice(1))assert.equal(v.gameHref,`https://luminarylabs.dev/apps/lost-pages/ar/${v.id}/`);c=JSON.stringify(o,null,2)+'\n';}
 if(p==='host.mjs'){
  const swaps=[["const $=id=>","const resource=name=>new URL(name,import.meta.url).href;\nconst $=id=>"],["poster.src='models/'+p.fallback","poster.src=resource('models/'+p.fallback)"],["fetch('models/'+contract.pages[i].file)","fetch(resource('models/'+contract.pages[i].file))"],["v.src='models/'+contract.pages[i].video","v.src=resource('models/'+contract.pages[i].video)"],["fetch('comic_contract.json')","fetch(resource('comic_contract.json'))"]];for(const [a,b] of swaps){assert.equal(c.split(a).length,2,'Expected single host adapter site: '+a);c=c.replace(a,b)}
 }
 add(`${runtime}/book/${p}`,c);
}
const route=`// Preserve published QR/game query routes; use #pageNN or ?view=comic&page=pageNN for the reader.\nexport function legacyLaunch(search){const p=new URLSearchParams(search);return p.get('view')!=='comic'&&(p.has('page')||p.get('hub')==='1'||p.get('play')==='1'||p.get('mock')==='1');}\n`;
const entry=`import {legacyLaunch} from './route.mjs';\nif(legacyLaunch(location.search)){\n document.title='Museum Multiverse: Lost Pages';\n document.getElementById('living-comic-style')?.remove();\n const app=document.createElement('div');app.id='app';document.body.replaceChildren(app);\n const css=document.createElement('link');css.rel='stylesheet';css.href='/apps/lost-pages/assets/index-BHhHc5P4.css';document.head.append(css);\n try{await import('/apps/lost-pages/assets/index-CVZtSEzq.js')}catch(e){app.textContent='The original exhibit could not load. ';const a=document.createElement('a');a.href='/apps/lost-pages/launcher/';a.textContent='Open the original launcher';app.append(a)}\n}else{await import('./book/host.mjs')}\n`;
add(`${runtime}/route.mjs`,route);add(`${runtime}/entry.mjs`,entry);
let html=inventory.get('book/index.html').toString('utf8');
for(const [a,b] of [[`href="book.css"`,`id="living-comic-style" href="/${runtime}/book/book.css"`],[`src="host.mjs"`,`src="/${runtime}/entry.mjs"`],[`AN ANIMATED EXHIBITION · 08 CHAPTERS`,`AN ANIMATED EXHIBITION · 08 CHAPTERS · PREVIEW`]]){assert.equal(html.split(a).length,2,'Unexpected index source');html=html.replace(a,b)}
html=html.replaceAll('href="../"','href="/lostpages/"');assert.ok(!html.includes('href="../"'));
html=html.replace('<div class="mast-rule"></div>','<p class="preview-note"><a class="other-exhibit" href="/apps/lost-pages/launcher/">Original exhibit launcher</a> · <a class="other-exhibit" href="/lostpages/">Play the Nexus game</a></p><div class="mast-rule"></div>');
html=html.replace('</title>','</title><meta name="description" content="Eight animated recessed miniature worlds from Museum Multiverse. Development preview."><link rel="canonical" href="https://luminarylabs.dev/apps/lost-pages/">');
add(`${base}/index.html`,html);
let out={kind:'living-comic-r06-development-preview',sourceCommit,sourceCandidateManifestSha256:sha(await fs.readFile(path.join(dist,'candidate-manifest.json'))),base:'/apps/lost-pages/',target:'https://luminarylabs.dev/apps/lost-pages/',comicPages:8,gameRelease:'not-completed',approval:'operator-requested public development preview; independent third-party rights and device acceptance not verified',legacy:{entry:'default reader; prior page/hub/play/mock query launches use original runtime',book:'/apps/lost-pages/book/',ar:'/apps/lost-pages/ar/<slug>/',game:'/lostpages/'},files:[...files].sort(([a],[b])=>a.localeCompare(b)).map(([p,b])=>({path:p,bytes:b.length,sha256:sha(b),gitBlob:gitSha(b)}))};
add(`${runtime}/release-manifest.json`,JSON.stringify(out,null,2)+'\n');
for(const [p,b] of files){let f=path.join(dest,p);await fs.mkdir(path.dirname(f),{recursive:true});await fs.writeFile(f,b,{flag:'wx'})}
console.log(JSON.stringify({result:'generated preview only; no repository write',files:files.size,bytes:[...files.values()].reduce((s,b)=>s+b.length,0),target:out.target},null,2));
