import {chromium} from 'playwright';
import {readFile,writeFile} from 'node:fs/promises';
// Compile the vector portrait to the format used by the offline game and head scanner.
const base='src/art/wear/studio/chefb-frog';
const svg=await readFile(base+'.svg','utf8');
const browser=await chromium.launch();
try {
  const page=await browser.newPage();
  const webp=await page.evaluate(async source=>{
    const img=new Image();
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
    await img.decode();
    const canvas=document.createElement('canvas');
    canvas.width=img.width;
    canvas.height=img.height;
    canvas.getContext('2d').drawImage(img,0,0);
    return canvas.toDataURL('image/webp',1);
  },svg);
  await writeFile(base+'.webp',Buffer.from(webp.split(',')[1],'base64'));
} finally { await browser.close(); }
