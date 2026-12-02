// Browser regressions for editing, opening documents and lossless VEX metadata.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(process.env.VXL_ROOT || path.join(__dirname, '..'));
const output = process.env.VXL_TEST_OUTPUT || fs.mkdtempSync(path.join(os.tmpdir(), 'vxl-integrity-'));
fs.mkdirSync(output, {recursive:true});
const results = [], errors = [];
const server = http.createServer((req, res) => {
  const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
  if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
  try {
    res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html');
    res.end(fs.readFileSync(file));
  } catch { res.writeHead(404).end(); }
});
function block(cells) {
  const bytes = Buffer.alloc(4 + cells.length * 5); bytes.writeUInt32LE(cells.length);
  cells.forEach((cell,i) => cell.forEach((v,j) => bytes[4+i*5+j] = v));
  return bytes.toString('base64');
}
const geometry = doc => doc.objects.map(o => ({id:o.id,bounds:o.bounds,sections:o.sections.map(s => ({kind:s.kind,voxels:s.voxels,count:s.voxelCount}))}));
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = process.env.VXL_TEST_FILE ? pathToFileURL(root).href : 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({headless:true,...(process.env.BROWSER_EXE ? {executablePath:process.env.BROWSER_EXE} : {})});
  let context, page, baseline, acceptDialogs = true, dialogs = [];
  async function fresh() {
    if (context) await context.close();
    context = await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
    await context.route(/^https?:\/\//, route => route.request().url().startsWith(origin+'/') ? route.continue() : route.abort());
    page = await context.newPage(); page.setDefaultTimeout(10000); dialogs = []; acceptDialogs = true;
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', async dialog => { dialogs.push(dialog.type()); await (acceptDialogs ? dialog.accept() : dialog.dismiss()); });
    await page.goto(origin+'/ui/model.html');
    await page.waitForFunction(() => document.documentElement.classList.contains('ready'));
  }
  async function input(doc, name) {
    await page.locator('#vexFile').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});
  }
  async function open(doc, name) {
    await input(doc,name);
    await page.waitForFunction(name => document.querySelector('#docName').textContent === name, name);
  }
  const exported = () => page.evaluate(() => VF.exportVex());
  const state = () => page.locator('#modelCanvas').evaluate(c => ({objects:c._getScene().objects,history:window.__brush(),status:document.querySelector('#docState').textContent}));
  function fixture(sections, bounds = {min:[8,8,8],max:[13,13,13]}) {
    const doc = structuredClone(baseline), object = structuredClone(doc.objects[0]), section = object.sections[0];
    object.id = 'test'; object.name = 'Test'; object.bounds = bounds; object.origin = bounds.min.map((n,i)=>(n+bounds.max[i])/2);
    object.sections = sections.map((cells,i) => ({...structuredClone(section),id:i,name:['HULL','TURRET'][i] || 'EXTRA',kind:['hull','turret'][i] || 'extra',voxelCount:cells.length,voxels:block(cells)}));
    doc.objects = [object]; doc.integrity = {objectCount:1,sectionCount:sections.length,voxelCount:sections.reduce((n,s) => n+s.length,0)};
    return doc;
  }
  async function rotate() {
    await page.locator('#toolRotate').click(); await page.keyboard.down('Control');
    const ring = await page.locator('#modelCanvas').evaluate(c => {
      const h = c._gizmo.hits.find(h => h.kind === 'ring' && h.axis === 2), r = c.getBoundingClientRect();
      return h.pts.slice(0,13).map(p => ({x:r.left+p[0],y:r.top+p[1]}));
    });
    await page.mouse.move(ring[0].x,ring[0].y); await page.mouse.down();
    for (const p of ring.slice(1)) await page.mouse.move(p.x,p.y);
    await page.mouse.up(); await page.keyboard.up('Control');
  }
  async function dragVoxel(delta = 35) {
    await page.locator('[data-mode="edit"]').click(); await page.locator('#toolSelect').click();
    const p = await page.locator('#modelCanvas').evaluate(c => { const r=c.getBoundingClientRect(),a=c._project([10.5,10.5,10.5]);return{x:r.left+a[0],y:r.top+a[1]}; });
    await page.mouse.move(p.x,p.y); await page.waitForFunction(() => document.querySelector('#modelCanvas')._hover);
    await page.keyboard.down('Control'); await page.mouse.down(); await page.mouse.move(p.x+delta,p.y,{steps:5}); await page.mouse.up(); await page.keyboard.up('Control');
  }
  try {
    await fresh(); baseline = await exported();
    await open(fixture([[[10,10,10,54,4]]]),'single.vex'); const beforeDrag = await exported();
    await dragVoxel(); const afterDrag = await exported();
    assert.notDeepEqual(geometry(afterDrag),geometry(beforeDrag)); assert.equal(afterDrag.integrity.voxelCount,1);
    assert.equal((await state()).objects[0].voxels[0].part,'hull');
    await page.locator('#undoBtn').click(); assert.deepEqual(geometry(await exported()),geometry(beforeDrag));
    await page.locator('#redoBtn').click(); assert.deepEqual(geometry(await exported()),geometry(afterDrag));
    const downloadEvent = page.waitForEvent('download'); await page.locator('#exportBtn').click();
    const download = await downloadEvent, saved = path.join(output,'moved.vex'); await download.saveAs(saved);
    await open(JSON.parse(fs.readFileSync(saved,'utf8')),'moved.vex'); assert.deepEqual(geometry(await exported()),geometry(afterDrag));
    results.push('Ctrl-drag retains section and normals through undo, redo, actual download and reopen');

    // Same coordinates in different parts must stay independently editable.
    await fresh(); await open(fixture([[[10,10,10,54,4]],[[10,10,10,66,4]]]),'overlap.vex');
    const overlap = await exported(); await page.locator('[data-mode="edit"]').click(); await rotate();
    assert.deepEqual((await exported()).objects[0].sections.map(s=>s.voxelCount),[1,1]);
    await page.locator('#undoBtn').click(); assert.deepEqual(geometry(await exported()),geometry(overlap));
    await dragVoxel(); assert.deepEqual((await exported()).objects[0].sections.map(s=>s.voxelCount),[1,1]);
    await page.locator('#undoBtn').click(); assert.deepEqual(geometry(await exported()),geometry(overlap));
    results.push('Rotation and single-voxel drag preserve overlapping voxels in separate parts');

    // Brush paths use the same section-aware index as movement.
    await page.locator('#toolSelect').click();
    await page.locator('#brushSize').focus(); await page.keyboard.press('Home');
    if (await page.locator('.area-brush input[type="checkbox"]').first().isChecked()) await page.locator('.area-brush label.check').first().click();
    await page.locator('.swatch[data-idx="90"]').click();
    const hit = await page.locator('#modelCanvas').evaluate(c => {
      const r=c.getBoundingClientRect(), p=c._project([10.5,10.5,10.5]), h=c._pickAny(p[0],p[1]);
      return {x:r.left+p[0],y:r.top+p[1],part:h.part};
    });
    await page.locator('[title="仅上色"]').click();await page.mouse.click(hit.x,hit.y);
    const painted=await exported();assert.deepEqual(painted.objects[0].sections.map(s=>s.voxelCount),[1,1]);
    for(const section of painted.objects[0].sections){
      if(section.kind===hit.part)assert.equal(Buffer.from(section.voxels,'base64')[7],90);
      else assert.equal(section.voxels,overlap.objects[0].sections.find(s=>s.kind===section.kind).voxels);
    }
    await page.keyboard.down('Alt');await page.mouse.click(hit.x,hit.y);await page.keyboard.up('Alt');
    assert.equal((await state()).history.brush.mode,'paint');assert.match(await page.locator('#palIndex').innerText(),/090/);
    await page.locator('#undoBtn').click();assert.deepEqual(geometry(await exported()),geometry(overlap));
    await page.locator('[title="移除体素"]').click();await page.mouse.click(hit.x,hit.y);
    assert.equal((await exported()).integrity.voxelCount,1);
    await page.locator('#undoBtn').click();assert.deepEqual(geometry(await exported()),geometry(overlap));
    results.push('Painting, eyedropping, deleting and undo keep overlapping parts independent');

    await fresh(); await open(fixture([[[10,9,10,54,0],[10,11,10,66,0]]]),'symmetric.vex');
    await page.locator('[data-mode="edit"]').click(); const symmetric = await exported(); await rotate(); const rotated = await exported();
    assert.notDeepEqual(geometry(rotated),geometry(symmetric)); assert.equal((await state()).history.undo,1); assert.equal((await state()).status,'未保存');
    const guarded = await page.evaluate(() => {const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented;}); assert.equal(guarded,true);
    await page.locator('#undoBtn').click(); assert.deepEqual(geometry(await exported()),geometry(symmetric));
    await page.locator('#redoBtn').click(); assert.deepEqual(geometry(await exported()),geometry(rotated));
    results.push('Symmetric rotations are marked dirty, guarded on unload, undoable and redoable');

    // Both native picker and fallback input use the same discard protection.
    await fresh(); await page.keyboard.press('Shift+d'); const unsaved = await exported(); acceptDialogs=false;
    await page.evaluate(doc => {window.showOpenFilePicker=async()=>[{getFile:async()=>new File([JSON.stringify(doc)],'replacement.vex')}];},baseline);
    let dialogEvent = page.waitForEvent('dialog'); await page.locator('#openBtn').click(); await dialogEvent;
    await page.evaluate(() => new Promise(requestAnimationFrame));
    assert.deepEqual(geometry(await exported()),geometry(unsaved)); assert.equal((await state()).history.undo,1); assert.equal((await state()).status,'未保存');
    dialogEvent = page.waitForEvent('dialog'); await input(baseline,'fallback.vex'); await dialogEvent; await page.evaluate(() => new Promise(requestAnimationFrame));
    assert.deepEqual(geometry(await exported()),geometry(unsaved)); assert.equal(dialogs.filter(t=>t==='confirm').length,2);
    acceptDialogs=true; await page.locator('#openBtn').click(); await page.waitForFunction(()=>document.querySelector('#docName').textContent==='replacement.vex');
    assert.equal((await exported()).integrity.objectCount,2); assert.equal((await state()).history.undo,0);
    results.push('Opening another project supports cancelling and confirming on both file-picker paths');

    // Failed parsing must preserve document bytes, history, dirty state and the save handle.
    await fresh();
    await page.evaluate(doc => {
      window.savedDocuments=[];
      window.showOpenFilePicker=async()=>[{name:'source.vex',getFile:async()=>new File([JSON.stringify(doc)],'source.vex'),createWritable:async()=>({write:async text=>window.savedDocuments.push(text),close:async()=>{}})}];
    },baseline);
    await page.locator('#openBtn').click(); await page.waitForFunction(()=>document.querySelector('#docName').textContent==='source.vex');
    await page.keyboard.press('Shift+d'); const beforeFailure=await exported(), beforeState=await state();
    const broken=structuredClone(baseline);broken.palette.colors=new Array(256).fill('#ff00ff');broken.palette.source='broken';broken.objects[0].sections[0].voxels='AAAA';
    await input(broken,'broken.vex');await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('打开失败'));
    assert.deepEqual(await exported(),beforeFailure);assert.deepEqual(await state(),beforeState);assert.deepEqual(dialogs,[]);
    await page.locator('#saveBtn').click();await page.waitForFunction(()=>window.savedDocuments.length===1);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(window.savedDocuments[0])),beforeFailure);
    results.push('A malformed file changes no scene, palette, metadata or history and preserves the original save handle');

    await fresh();await open(fixture([[[10,10,10,54,3],[11,10,10,66,255]]]),'normals.vex');
    await page.locator('[data-mode="edit"]').click();const beforeCrop=await exported();
    await page.locator('#boxSizeInput').fill('3 3 3');await page.locator('#boxSizeInput').press('Enter');const cropped=await exported();assert.equal(cropped.integrity.voxelCount,1);
    await page.locator('#undoBtn').click();assert.deepEqual(geometry(await exported()),geometry(beforeCrop));
    await page.locator('#redoBtn').click();assert.deepEqual(geometry(await exported()),geometry(cropped));
    results.push('Crop undo restores original normal bytes including automatic normal 255');

    await fresh();const metadata=fixture([[[10,10,10,54,255]],[[10,10,10,66,1]]]);
    metadata.meta={...metadata.meta,name:'authored-project',created:'2020-01-02',author:'Fixture'};metadata.extra={tags:['keep']};metadata.palette.remap={start:32,end:47};
    const object=metadata.objects[0];object.visible=false;object.extra='object-data';object.transform.translate=[4,5,6];object.transform.matrix=[1,0,0,4,0,1,0,5,0,0,1,6];
    object.sections.forEach((section,i)=>{section.name='CUSTOM-'+i;section.kind='hull';section.pivot=[7,8,9];section.matrix=[1,0,0,2,0,1,0,3,0,0,1,4];section.extra={keep:i};});
    await open(metadata,'metadata.vex');
    const checkMetadata=doc=>{assert.deepEqual(doc.meta,metadata.meta);assert.deepEqual(doc.extra,metadata.extra);assert.deepEqual(doc.palette.remap,metadata.palette.remap);assert.deepEqual(doc.objects,metadata.objects);};
    checkMetadata(await exported());
    for(const workspace of ['normals','hva','renderer','model']){await page.locator('.tab[href="'+workspace+'.html"]').click();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));checkMetadata(await exported());}
    await page.reload();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));checkMetadata(await exported());
    const roundtrip=await exported();await open(roundtrip,'metadata-reopened.vex');checkMetadata(await exported());
    await page.keyboard.press('Shift+d');const duplicated=await exported();assert.deepEqual(duplicated.objects[1].sections,metadata.objects[0].sections);assert.deepEqual(duplicated.objects[1].transform,metadata.objects[0].transform);
    assert.equal(duplicated.objects[1].visible,false);assert.notEqual(duplicated.objects[1].id,duplicated.objects[0].id);
    results.push('VEX metadata, transforms, visibility, section origins, same-kind parts and auto normals survive reopen, switching, reload and duplication');
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();await new Promise(resolve=>server.close(resolve));
    fs.writeFileSync(path.join(output,'integrity-results.json'),JSON.stringify({results,errors},null,2));
  }
  console.log(JSON.stringify({passed:results,errors,output},null,2));
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
