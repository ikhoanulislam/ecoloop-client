import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
const source = 'E:/EcoLoop/assets/signature';
const targets = {hero:'hero/hero.webp',plastic:'categories/plastic.webp',paper:'categories/paper.webp',glass:'categories/glass.webp',metal:'categories/metal.webp',team:'about/team.webp',awareness:'recycling/awareness.webp',forest:'signature/forest.webp',collection:'signature/collection.webp',tracking:'signature/tracking.webp',payment:'signature/payment.webp',facility:'signature/facility.webp',ai:'signature/ai.webp',request:'signature/request.webp',approval:'signature/approval.webp'};
for (const [name,target] of Object.entries(targets)) {
 let input;
 for(const ext of ['jpg','jpeg','png','webp']) {const p=path.join(source,`${name}.${ext}`);try{await fs.access(p);input=p;break;}catch{}}
 if(!input){console.log(`SKIP ${name}: no source photo`);continue;}
 const out=path.join('public/images',target);
 try {const data=await sharp(input).rotate().resize(name==='hero'||name==='forest'?1920:1000,name==='hero'||name==='forest'?1080:750,{fit:'cover',position:'attention',withoutEnlargement:true}).webp({quality:86}).toBuffer();await fs.mkdir(path.dirname(out),{recursive:true});await fs.writeFile(out,data);console.log(`PASS ${out}`);}catch(e){console.error(`FAIL ${name}: ${e.message}`);process.exitCode=1;}
}
