/* Review artifacts only; not part of the published lab. */
import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const output=join(root,'test-output');
mkdirSync(output,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
  for (const [name,file,width,theme] of [
    ['overview-desktop','index.html',1440,'light'],
    ['overview-mobile','index.html',390,'light'],
    ['overview-narrow','index.html',320,'light'],
    ['overview-dark','index.html',1440,'dark'],
    ['overview-english-desktop','en.html',1440,'light'],
    ['overview-english-mobile','en.html',320,'light'],
  ]) {
    const page=await browser.newPage({viewport:{width,height:1000},colorScheme:theme,reducedMotion:'reduce'});
    await page.goto(pathToFileURL(join(root,file)).href);
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:join(output,name+'.png'),fullPage:true});
    if (file==='index.html'||file==='en.html') {
      await page.locator('.ee-language-menu summary').click();
      await page.screenshot({path:join(output,name+'-header.png'),fullPage:false});
    }
    await page.close();
  }
} finally { await browser.close(); }
