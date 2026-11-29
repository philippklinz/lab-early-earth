/* Responsive overview checks only. The five experiment pages keep their existing UI. */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const browser=await chromium.launch({headless:true});
let checked=0;
try {
  for (const theme of ['light','dark']) for (const file of ['index.html','en.html']) {
    const page=await browser.newPage({colorScheme:theme,reducedMotion:'reduce'});
    await page.goto(pathToFileURL(join(root,file)).href);
    await page.evaluate(()=>document.fonts.ready);
    for (const width of [320,360,375,390,480,650,768,900,1024,1180,1440,1600]) {
      await page.setViewportSize({width,height:900});
      const layout=await page.evaluate(()=>{
        const rect=e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom};};
        return {
          width:document.documentElement.clientWidth,
          scroll:document.documentElement.scrollWidth,
          brand:rect(document.querySelector('.ee-brand')),
          tools:rect(document.querySelector('.ee-header-tools')),
          gutters:[...document.querySelectorAll('.ee-wrap')].map(e=>{
            const s=getComputedStyle(e); return [parseFloat(s.paddingLeft),parseFloat(s.paddingRight)];
          }),
          clipped:[...document.querySelectorAll('.ee-card-art svg text')].filter(e=>{
            const b=e.getBBox(),v=e.ownerSVGElement.viewBox.baseVal;
            return b.x<0||b.y<0||b.x+b.width>v.width+1||b.y+b.height>v.height+1;
          }).map(e=>e.textContent)
        };
      });
      assert.equal(layout.width,width,`${file}/${theme}/${width}: viewport`);
      assert.ok(layout.scroll<=width+1,`${file}/${theme}/${width}: overflow ${layout.scroll}`);
      assert.ok(layout.gutters.every(g=>g.every(v=>v>=17)),`${file}/${width}: page gutters`);
      assert.ok(layout.brand.right<=layout.tools.left+1,`${file}/${width}: header controls overlap brand: ${JSON.stringify(layout)}`);
      assert.ok(layout.brand.bottom>=layout.tools.top&&layout.tools.bottom>=layout.brand.top,`${file}/${width}: header stays on one row`);
      assert.deepEqual(layout.clipped,[],`${file}/${width}: SVG text clipping`);
      checked++;
    }
    await page.close();
  }
  console.log(`PASS: ${checked} overview/language/theme/viewport checks; header, gutters and illustration labels fit.`);
} finally { await browser.close(); }
