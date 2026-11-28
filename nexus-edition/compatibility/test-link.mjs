import assert from 'node:assert/strict';import {SLUGS,legacyDestination} from './legacy-link.mjs';
let count=0;function check(value,expected){const r=legacyDestination(value);assert.equal(r.href,expected);assert.equal(r.ok,true);count++;}
check('https://luminarylabs.dev/lostpages/','/apps/lost-pages/');
for(const [i,s] of SLUGS.entries()){const target=`/apps/lost-pages/ar/${s}/`;check(`https://luminarylabs.dev/lostpages/?page=page0${i+1}`,target);check(`https://luminarylabs.dev/lostpages/?page=${s}`,target);check(`https://luminarylabs.dev/lostpages/ar/${s}/`,target);}
check('https://luminarylabs.dev/lostpages/?page=page01&debug=1#x','/apps/lost-pages/ar/sleeping-gallery/?debug=1#x');
for(const val of ['page99','https://evil.example/','../../x','']){assert.equal(legacyDestination('https://luminarylabs.dev/lostpages/?page='+encodeURIComponent(val)).ok,false);count++;}
console.log(`${count} compatibility route checks passed`);
