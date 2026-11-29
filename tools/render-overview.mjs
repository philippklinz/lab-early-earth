/* Optional editorial utility. Published HTML works without Node or a build step. */
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';

const root=fileURLToPath(new URL('../',import.meta.url));
const read=path=>readFileSync(join(root,path),'utf8');
const template=read('templates/overview.html');
const icon=read('assets/early-earth-mark.svg').trim();
const favicon=icon.replace('class="ee-brand-mark" ', '').replace('stroke="currentColor"', 'stroke="#e0f2f2"').replace('aria-hidden="true" focusable="false"', '').replace('  <circle', '  <path d="M0 0H44V44H0Z" fill="#0b1d23" stroke="none"/>\n  <circle')+'\n';
const packs=readdirSync(join(root,'locales')).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(read('locales/'+f)));
const required=Object.keys(packs.find(p=>p.language==='de').messages).sort();
const file=language=>language==='de'?'index.html':language+'.html';
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let stale=false;

for (const pack of packs) {
  if (!/^[a-z]{2}(?:-[A-Z]{2})?$/.test(pack.language)) throw new Error('Invalid language tag');
  if (JSON.stringify(Object.keys(pack.messages).sort())!==JSON.stringify(required)) throw new Error('Translation keys differ: '+pack.language);
  const messages=Object.fromEntries(Object.entries(pack.messages).map(([key,value])=>{
    if (typeof value!=='string'||(!value && key!=='catalog.languageNotice')) throw new Error('Missing text: '+pack.language+'/'+key);
    return [key,escape(value)];
  }));
  const vars={
    ...messages,
    language:pack.language,
    languageName:escape(pack.languageName),
    editionUrl:file(pack.language),
    brandIcon:icon,
    portalUrl:'https://philipp-klinz.net/learning-labs/'+(pack.language==='en'?'en.html':''),
    alternateLinks:packs.map(p=>`<link rel="alternate" hreflang="${p.language}" href="${file(p.language)}">`).join('\n'),
    languageLinks:packs.map(p=>`<a lang="${p.language}" hreflang="${p.language}" href="${file(p.language)}"${p.language===pack.language?' aria-current="page"':''}>${escape(p.languageName)}</a>`).join('\n'),
    languageNotice:pack.messages['catalog.languageNotice']?`<p class="ee-language-notice">${messages['catalog.languageNotice']}</p>`:''
  };
  const output=template.replace(/\{\{([\w.]+)\}\}/g,(_,key)=>{
    if (!(key in vars)) throw new Error('Unknown template field: '+key);
    return vars[key];
  }).replace(/^[\t ]+$/gm,'');
  const destination=file(pack.language);
  if (process.argv.includes('--check')) {
    let current=''; try { current=read(destination); } catch {}
    if (current!==output) { console.error('Out of date: '+destination); stale=true; }
  } else {
    writeFileSync(join(root,destination),output);
    console.log('Rendered '+destination);
  }
}
if (stale) process.exitCode=1;
else if (process.argv.includes('--check')) console.log('PASS: overview editions match their template and translations.');

if (process.argv.includes('--check')) { if(read('assets/early-earth-favicon.svg')!==favicon) throw new Error('Favicon differs from the brand mark'); }
else writeFileSync(join(root,'assets/early-earth-favicon.svg'),favicon);
