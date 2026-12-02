// Optional test dependency: Playwright. The application itself still has no build step.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(process.env.VXL_ROOT || path.join(__dirname, '..'));
const output = process.env.VXL_TEST_OUTPUT || fs.mkdtempSync(path.join(os.tmpdir(), 'vxl-regression-'));
fs.mkdirSync(output, { recursive: true });
const results = [], errors = [];
const server = http.createServer((request, response) => {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const file = path.resolve(root, '.' + pathname);
  if (!file.startsWith(root + path.sep)) { response.writeHead(403); response.end(); return; }
  try {
    const source = pathname === '/ui/app.js' && process.env.VXL_TEST_APP ? process.env.VXL_TEST_APP : file;
    const type = file.endsWith('.js') ? 'text/javascript' : file.endsWith('.html') ? 'text/html' : file.endsWith('.css') ? 'text/css' : 'application/octet-stream';
    response.setHeader('Content-Type', type + '; charset=utf-8'); response.end(fs.readFileSync(source));
  } catch { response.writeHead(404); response.end(); }
});
function cellsBlock(cells) {
  const bytes = Buffer.alloc(4 + cells.length * 5); bytes.writeUInt32LE(cells.length);
  cells.forEach((cell, index) => cell.forEach((n, axis) => bytes[4 + index * 5 + axis] = n));
  return bytes.toString('base64');
}
const canonical = document => document.objects.map(object => ({ id:object.id, bounds:object.bounds, transform:object.transform, origin:object.origin, sections:object.sections.map(s=>({kind:s.kind, count:s.voxelCount, voxels:s.voxels})) }));
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = process.env.VXL_TEST_FILE ? pathToFileURL(root).href : 'http://127.0.0.1:' + server.address().port;
  const browser = await chromium.launch({ headless:true, ...(process.env.BROWSER_EXE ? {executablePath:process.env.BROWSER_EXE} : {}) });
  let context;
  try {
    const fresh = async () => {
      if (context) await context.close();
      context = await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
      await context.route(/^https?:\/\//, route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
      const page = await context.newPage(); page.setDefaultTimeout(15000);
      page.on('pageerror', error => errors.push(error.message));
      page.on('dialog', dialog => dialog.accept());
      await page.goto(origin + '/ui/model.html');
      await page.waitForFunction(() => document.documentElement.classList.contains('ready'));
      return page;
    };
    const exported = page => page.evaluate(() => VF.exportVex());
    const actualCount = page => page.evaluate(() => document.querySelector('#modelCanvas')._getScene().all.length);
    const open = async (page, document, name) => {
      await page.locator('#vexFile').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(document))});
      await page.waitForFunction(name => document.querySelector('#docName').textContent === name, name);
    };
    let page = await fresh();
    const original = await exported(page), total = original.integrity.voxelCount;
    await page.keyboard.press('Shift+d');
    const copied = await exported(page);
    assert.equal(copied.integrity.objectCount,3);
    assert.deepEqual(copied.objects[2].sections, copied.objects[0].sections);
    assert.equal(copied.integrity.voxelCount,await actualCount(page));
    await page.locator('#undoBtn').click(); assert.equal((await exported(page)).integrity.objectCount,2);
    await page.locator('#redoBtn').click(); assert.equal((await exported(page)).integrity.objectCount,3);
    await page.keyboard.press('Backspace');
    const afterDelete = await exported(page); assert.equal(afterDelete.integrity.voxelCount,total);
    assert.equal(afterDelete.integrity.voxelCount,await actualCount(page));
    assert.ok(afterDelete.objects.every(o => o.sections.reduce((n,s) => n+s.voxelCount,0)>0));
    const downloadPromise = page.waitForEvent('download'); await page.locator('#exportBtn').click();
    const download = await downloadPromise, file = path.join(output,'duplicate.vex'); await download.saveAs(file);
    const disk = JSON.parse(fs.readFileSync(file,'utf8'));
    await open(page,disk,'duplicate.vex'); assert.deepEqual(canonical(await exported(page)),canonical(afterDelete));
    results.push('Copy / undo / redo / delete original / actual download / reopen preserves all 2855 voxels and sections');

    // Geometry transforms share the same voxel snapshot helper as duplication.
    page = await fresh(); const transformOriginal=await exported(page);
    await page.locator('#toolMove').click();
    const move=await page.locator('#modelCanvas').evaluate(c=>{const h=c._gizmo.hits.find(h=>h.kind==='moveAxis'&&h.axis===0),r=c.getBoundingClientRect();return {x:r.left+h.x,y:r.top+h.y,dx:h.dx,dy:h.dy};});
    await page.mouse.move(move.x,move.y);await page.mouse.down();await page.mouse.move(move.x+move.dx*30,move.y+move.dy*30,{steps:5});await page.mouse.up();
    const moved=await exported(page);assert.notDeepEqual(canonical(moved),canonical(transformOriginal));assert.equal(moved.integrity.voxelCount,await actualCount(page));
    await page.locator('#undoBtn').click();assert.deepEqual(canonical(await exported(page)),canonical(transformOriginal));
    await page.locator('#redoBtn').click();assert.deepEqual(canonical(await exported(page)),canonical(moved));
    await page.locator('#undoBtn').click();await page.locator('#toolRotate').click();
    const ring=await page.locator('#modelCanvas').evaluate(c=>{const h=c._gizmo.hits.find(h=>h.kind==='ring'&&h.axis===2),r=c.getBoundingClientRect();return h.pts.slice(0,13).map(p=>({x:r.left+p[0],y:r.top+p[1]}));});
    await page.mouse.move(ring[0].x,ring[0].y);await page.mouse.down();for(const p of ring.slice(1))await page.mouse.move(p.x,p.y);await page.mouse.up();
    const rotated=await exported(page);assert.notDeepEqual(canonical(rotated),canonical(transformOriginal));assert.equal(rotated.integrity.voxelCount,await actualCount(page));assert.ok(rotated.objects[0].sections.every(s=>s.voxelCount>0));
    await page.locator('#undoBtn').click();assert.deepEqual(canonical(await exported(page)),canonical(transformOriginal));
    results.push('Move / rotate / undo / redo retain section ownership and restore exact voxel bytes');

    // Identical section keys in two independently loaded objects must stay independent.
    const fixture = structuredClone(original), source = fixture.objects[0];
    fixture.objects = [0,1].map(i => ({...structuredClone(source),id:'object-'+i,name:'Object '+i,sections:[{...structuredClone(source.sections[0]),id:0,kind:'hull',name:'HULL',voxelCount:i+1,voxels:cellsBlock(i ? [[8,4,4,54,4],[9,4,4,54,4]] : [[4,4,4,54,4]])}]}));
    fixture.integrity={objectCount:2,sectionCount:2,voxelCount:3};
    await open(page,fixture,'shared-parts.vex'); const independent=await exported(page);
    assert.equal(independent.integrity.voxelCount,3);
    assert.deepEqual(independent.objects.map(o=>o.sections[0].voxels),fixture.objects.map(o=>o.sections[0].voxels));
    await open(page,independent,'shared-parts-reopened.vex'); assert.deepEqual(canonical(await exported(page)),canonical(independent));
    results.push('Objects with identical section keys export 1 + 2 voxels, remain independent after reopening');

    // Switching among all four pages must carry raw data, filename, palette and dirty state.
    await page.keyboard.press('Shift+d'); const beforeTabs=await exported(page);
    await page.locator('[data-mode="edit"]').click();
    const beforeMode=await page.locator('#modelCanvas').evaluate(c=>c._getState().mode);
    for (const workspace of ['normals','hva','renderer','model']) {
      await page.locator('.tab[href="'+workspace+'.html"]').click();
      await page.waitForFunction(() => document.documentElement.classList.contains('ready'));
      const doc=await exported(page); assert.deepEqual(canonical(doc),canonical(beforeTabs));
      assert.deepEqual(doc.palette,beforeTabs.palette);
      assert.equal(await page.locator('.doc-chip b').innerText(),'shared-parts-reopened.vex');
      assert.match(await page.locator('.doc-chip .chip').innerText(),/未保存/);
    }
    assert.equal(await page.locator('#modelCanvas').evaluate(c=>c._getState().mode),beforeMode);
    assert.equal(await page.locator('[data-obj]').count(),3);
    await page.reload(); await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));
    assert.deepEqual(canonical(await exported(page)),canonical(beforeTabs));
    results.push('All four workspaces and reload preserve geometry, palette, filename, selection mode and dirty marker');

    // Session storage must not silently throw the work away when it is full/blocked.
    const url=page.url(); await page.evaluate(()=>{Storage.prototype.setItem=function(){throw new DOMException('Quota exceeded','QuotaExceededError');};});
    await page.locator('.tab[href="normals.html"]').click();
    await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('已取消切换'));
    assert.equal(page.url(),url); assert.deepEqual(canonical(await exported(page)),canonical(beforeTabs));
    results.push('Storage failure blocks workspace navigation and leaves the original scene intact');

    // Browser unload is guarded, and another tab does not overwrite the current tab's draft.
    page=await fresh(); await page.keyboard.press('Shift+d');
    const guarded=await page.evaluate(()=>{const event=new Event('beforeunload',{cancelable:true});window.dispatchEvent(event);return event.defaultPrevented;});assert.equal(guarded,true);
    const other=await context.newPage(); await other.goto(origin+'/ui/model.html');await other.waitForFunction(()=>document.documentElement.classList.contains('ready'));
    assert.equal((await exported(other)).integrity.objectCount,2);
    assert.equal((await exported(page)).integrity.objectCount,3); await other.close();
    results.push('Unsaved external navigation is guarded; separate tabs keep independent work');

    // Newly created empty drawing boxes survive a save/reopen and workspace handoff.
    await page.locator('#addObjBtn').click(); const withEmpty=await exported(page);
    assert.equal(withEmpty.objects.at(-1).sections[0].voxelCount,0);
    await open(page,withEmpty,'empty-object.vex'); assert.deepEqual(canonical(await exported(page)),canonical(withEmpty));
    await page.locator('.tab[href="normals.html"]').click();await page.locator('.tab[href="model.html"]').click();
    await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));
    assert.deepEqual(canonical(await exported(page)),canonical(withEmpty));
    results.push('Empty objects and editable bounding boxes survive save/reopen and page handoff');
    await page.screenshot({path:path.join(output,'fixed-model.png'),fullPage:true});
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); await new Promise(resolve=>server.close(resolve)); fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({results,errors},null,2)); }
  console.log(JSON.stringify({passed:results,errors,output},null,2));
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
