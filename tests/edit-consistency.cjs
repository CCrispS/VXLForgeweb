// Regression coverage for asynchronous saves, palette history and accumulated edit movement.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const M=require('../ui/transform-math.js');
const root=path.resolve(process.env.VXL_ROOT||path.join(__dirname,'..'));
const output=process.env.VXL_TEST_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'vxl-consistency-'));
fs.mkdirSync(output,{recursive:true});
const results=[],errors=[];
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
function block(cells){const b=Buffer.alloc(4+5*cells.length);b.writeUInt32LE(cells.length);cells.forEach((c,i)=>c.forEach((n,j)=>b[4+5*i+j]=n));return b.toString('base64');}
const content=d=>({objects:d.objects,palette:d.palette,editor:d.editor});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.VXL_TEST_FILE?pathToFileURL(root).href:'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{})});
 let ctx,page,baseline;
 async function fresh(){
  if(ctx)await ctx.close();ctx=await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
  await ctx.route(/^https?:\/\//,r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(origin+'/ui/model.html');await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));
 }
 const exported=()=>page.evaluate(()=>VF.exportVex());
 async function open(doc,name='fixture.vex'){
  await page.locator('#vexFile').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});
  await page.waitForFunction(n=>document.querySelector('#docName').textContent===n,name);
 }
 function fixture(){
  const d=structuredClone(baseline),o=structuredClone(d.objects[0]);o.id='test';o.bounds={min:[0,0,0],max:[16,16,16]};o.origin=[8,8,8];
  o.sections=[{...o.sections[0],bounds:o.bounds,size:[16,16,16],voxelCount:1,voxels:block([[3,3,3,54,4]])}];
  d.objects=[o];d.integrity={objectCount:1,sectionCount:1,voxelCount:1};d.editor={cursor:[0,0,0],pivot:'origin',space:'world',cursorSnap:'voxel'};return d;
 }
 async function move(x){await page.locator('#moveX').fill(String(x));await page.locator('#moveForm button').click();}
 const guarded=()=>page.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented;});
 const waitSave=()=>page.waitForFunction(()=>!document.querySelector('#saveBtn').disabled);
 async function deferredSave(existing=false){
  await page.evaluate(({doc,existing})=>{
   window.writes=[];window.picks=0;window.aborted=0;
   window.saveHandle={name:'saved.vex',getFile:async()=>new File([JSON.stringify(doc)],'saved.vex'),createWritable:async()=>({
    write:async text=>window.writes.push(JSON.parse(text)),
    close:async()=>{window.closeStarted=true;await new Promise((resolve,reject)=>{window.finishClose=resolve;window.failClose=reject;});},
    abort:async()=>{window.aborted++;}
   })};
   window.showSaveFilePicker=async()=>{window.picks++;return window.saveHandle;};
   if(existing)window.showOpenFilePicker=async()=>[window.saveHandle];
  },{doc:fixture(),existing});
  if(existing){await page.locator('#openBtn').click();await page.waitForFunction(()=>document.querySelector('#docName').textContent==='saved.vex');}
 }
 async function finishSave(){await page.evaluate(()=>window.finishClose());await waitSave();}
 async function palette(bytes,name='black.pal'){await page.locator('#palFile').setInputFiles({name,mimeType:'application/octet-stream',buffer:bytes});await page.waitForFunction(n=>VF.paletteName===n,name);}
 async function consistentColors(){assert.equal(await page.locator('#modelCanvas').evaluate(c=>c._getScene().all.every(v=>v.c===VF.PALETTE[v.ci])),true);}
 async function download(){const event=page.waitForEvent('download');await page.locator('#exportBtn').click();const d=await event;const target=path.join(output,'roundtrip.vex');await d.saveAs(target);return JSON.parse(fs.readFileSync(target,'utf8'));}
 try{
  await fresh();baseline=await exported();
  for(const existing of [false,true]){
   await fresh();await open(fixture());await deferredSave(existing);await move(1);const first=await exported();
   await page.locator('#saveBtn').click();await page.waitForFunction(()=>window.closeStarted);await move(2);const last=await exported();
   await page.keyboard.press('Control+s');assert.equal(await page.evaluate(()=>window.writes.length),1);
   await finishSave();assert.equal(await page.locator('#docState').innerText(),'未保存');assert.equal(await guarded(),true);
   assert.deepEqual(content(await page.evaluate(()=>window.writes[0])),content(first));assert.deepEqual(content(await exported()),content(last));
   await page.evaluate(()=>{window.saveHandle.createWritable=async()=>({write:async text=>window.writes.push(JSON.parse(text)),close:async()=>{}});});
   await page.locator('#saveBtn').click();await waitSave();assert.equal(await page.locator('#docState').innerText(),'已保存');assert.equal(await guarded(),false);
   assert.deepEqual(content(await page.evaluate(()=>window.writes[1])),content(last));assert.equal(await page.evaluate(()=>window.picks),existing?0:1);
   results.push((existing?'Existing handle':'New picker')+': edits during save remain dirty; repeated saves are serialized; the next save writes the latest content');
  }

  await fresh();await open(fixture());await deferredSave();await move(1);await page.locator('#saveBtn').click();await page.waitForFunction(()=>window.closeStarted);
  const replacement=fixture();replacement.objects[0].name='Replacement';
  await page.evaluate(doc=>{window.replacementWrites=[];window.showOpenFilePicker=async()=>[{name:'replacement.vex',getFile:async()=>new File([JSON.stringify(doc)],'replacement.vex'),createWritable:async()=>({write:async text=>window.replacementWrites.push(JSON.parse(text)),close:async()=>{}})}];},replacement);
  await page.locator('#openBtn').click();await page.waitForFunction(()=>document.querySelector('#docName').textContent==='replacement.vex');await move(4);const replaced=await exported();
  await finishSave();assert.equal(await page.locator('#docName').innerText(),'replacement.vex');assert.equal(await guarded(),true);assert.deepEqual(content(await exported()),content(replaced));
  await page.locator('#saveBtn').click();await waitSave();assert.deepEqual(content(await page.evaluate(()=>window.replacementWrites[0])),content(replaced));
  results.push('A save completing after another project opens cannot overwrite its name, dirty state or file handle');

  await fresh();await open(fixture());await move(1);let downloads=0;page.on('download',()=>downloads++);
  await page.evaluate(()=>{window.showSaveFilePicker=async()=>{throw new DOMException('Cancelled','AbortError');};});
  await page.locator('#saveBtn').click();await waitSave();assert.equal(downloads,0);assert.equal(await guarded(),true);
  await page.evaluate(()=>{window.showSaveFilePicker=undefined;});const fallback=page.waitForEvent('download');await page.locator('#saveBtn').click();await fallback;await waitSave();assert.equal(await guarded(),false);
  results.push('Cancelling the picker preserves unsaved edits; browsers without the picker still download successfully');

  await fresh();await open(fixture());await deferredSave();await move(1);const failedSnapshot=await exported();await page.locator('#saveBtn').click();await page.waitForFunction(()=>window.closeStarted);await move(2);
  const fallbackFailure=page.waitForEvent('download');await page.evaluate(()=>window.failClose(new Error('Simulated disk failure')));const failedDownload=await fallbackFailure;await waitSave();
  const fallbackPath=path.join(output,'failed-write-fallback.vex');await failedDownload.saveAs(fallbackPath);assert.deepEqual(content(JSON.parse(fs.readFileSync(fallbackPath,'utf8'))),content(failedSnapshot));assert.equal(await guarded(),true);assert.equal(await page.evaluate(()=>window.aborted),1);
  results.push('A failed native write aborts its stream and downloads the captured snapshot without clearing newer edits');

  await fresh();await open(fixture());await deferredSave();await move(1);await page.locator('#saveBtn').click();await page.waitForFunction(()=>window.closeStarted);await move(2);await page.locator('#undoBtn').click();await finishSave();assert.equal(await guarded(),false);
  results.push('Undoing concurrent edits back to the saved content correctly leaves the project clean');

  await fresh();const colorsDoc=fixture();colorsDoc.palette.colors[55]=colorsDoc.palette.colors[54];colorsDoc.objects[0].sections[0].voxelCount=2;colorsDoc.objects[0].sections[0].voxels=block([[3,3,3,55,255],[4,3,3,54,4]]);
  colorsDoc.objects[0].sections.push({...colorsDoc.objects[0].sections[0],id:1,voxelCount:1,voxels:block([[3,3,3,66,3]])});
  const copy=structuredClone(colorsDoc.objects[0]);copy.id='copy';colorsDoc.objects.push(copy);await open(colorsDoc);const original=await exported();await move(1);const moved=await exported();
  await palette(Buffer.alloc(768));const black=await exported();await consistentColors();
  await page.locator('#undoBtn').click();assert.deepEqual(content(await exported()),content(moved));await consistentColors();
  await page.locator('#undoBtn').click();assert.deepEqual(content(await exported()),content(original));
  await page.locator('#redoBtn').click();await page.locator('#redoBtn').click();assert.deepEqual(content(await exported()),content(black));await consistentColors();
  await page.locator('#undoBtn').click();const restored=await download();await open(restored,'palette-roundtrip.vex');assert.deepEqual(content(await exported()),content(moved));await consistentColors();
  results.push('Palette undo/redo restores exact colors, duplicate indices and overlapping sections across objects; download and reopening agree');

  await fresh();await open(fixture());await palette(Buffer.alloc(768));const beforePaint=await exported();await page.locator('[data-mode="edit"]').click();await page.locator('#toolSelect').click();await page.locator('[title="仅上色"]').click();await page.locator('#brushSize').focus();await page.keyboard.press('Home');
  if(await page.locator('.area-brush input[type="checkbox"]').first().isChecked())await page.locator('.area-brush label.check').first().click();await page.locator('.swatch[data-idx="90"]').click();
  const point=await page.locator('#modelCanvas').evaluate(c=>{const p=c._project([3.5,3.5,3.5]),r=c.getBoundingClientRect();return{x:r.left+p[0],y:r.top+p[1]};});await page.mouse.click(point.x,point.y);const painted=await exported();assert.notDeepEqual(painted.objects,beforePaint.objects);
  await page.locator('#undoBtn').click();assert.deepEqual(content(await exported()),content(beforePaint));await page.locator('#undoBtn').click();await consistentColors();await page.locator('#redoBtn').click();await page.locator('#redoBtn').click();assert.deepEqual(content(await exported()),content(painted));await consistentColors();
  const historyBefore=await page.evaluate(()=>__brush().undo);await page.locator('#palFile').setInputFiles({name:'invalid.pal',mimeType:'application/octet-stream',buffer:Buffer.alloc(10)});await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('768'));assert.equal(await page.evaluate(()=>__brush().undo),historyBefore);assert.deepEqual(content(await exported()),content(painted));
  results.push('Palette changes interleave with brush undo/redo; invalid palettes change neither content nor history');

  async function dragCase({steps,space='world',plane=false,rotate=false,multi=false,cancel=false,returnToStart=false}){
   await fresh();const d=fixture(),object=d.objects[0];
   object.bounds={min:[120,120,120],max:[136,136,136]};object.origin=[128,128,128];
   object.sections[0].bounds=object.bounds;object.sections[0].voxels=block([[123,123,123,54,4]]);
   if(multi){const o=structuredClone(object);o.id='second';o.transform={matrix:M.around(M.scaling([5,5,5]),o.origin)};d.objects.push(o);}await open(d);
   await page.locator('#scaleFactor').fill('10');await page.locator('#scaleForm button').click();
   if(rotate){await page.locator('#rotationAngle').fill('37');await page.locator('#rotateForm button').click();}
   if(multi)await page.locator('[data-obj="second"]').click({modifiers:['Shift']});await page.locator('#transformSpace').selectOption(space);await page.locator('#focusObject').click();await page.locator('[data-mode="edit"]').click();await page.locator('#toolMove').click();const before=await exported();
   const h=await page.locator('#modelCanvas').evaluate((c,plane)=>{const h=c._gizmo.hits.find(h=>plane?h.kind==='movePlane'&&h.plane[0]===1&&h.plane[1]===2:h.axis===0&&h.kind!=='ring'),r=c.getBoundingClientRect();return{x:r.left+h.x,y:r.top+h.y,dx:h.dx,dy:h.dy};},plane);
   const dx=plane?25:h.dx*200,dy=plane?-15:h.dy*200;
   await page.mouse.move(h.x,h.y);await page.mouse.down();await page.mouse.move(h.x+dx,h.y+dy,{steps});
   if(cancel)await page.keyboard.press('Escape');else if(returnToStart)await page.mouse.move(h.x,h.y,{steps});await page.mouse.up();const after=await exported();
   if(cancel||returnToStart)assert.deepEqual(after.objects,before.objects);else{assert.notDeepEqual(after.objects,before.objects);await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,before.objects);await page.locator('#redoBtn').click();assert.deepEqual((await exported()).objects,after.objects);}
   return after.objects;
  }
  for(const options of [{},{space:'local',rotate:true},{plane:true},{multi:true}]){
   const slow=await dragCase({...options,steps:100}),fast=await dragCase({...options,steps:1});assert.deepEqual(slow,fast);
   results.push('Slow and fast scaled-voxel drags agree, with exact undo/redo: '+JSON.stringify(options));
  }
  await dragCase({steps:30,cancel:true});await dragCase({steps:30,returnToStart:true});
  results.push('Cancelling or returning a scaled edit drag to its start restores the original cells and bounds');
  assert.deepEqual(errors,[]);
 } finally {await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(output,'consistency-results.json'),JSON.stringify({results,errors},null,2));}
 console.log(JSON.stringify({passed:results,errors,output},null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
