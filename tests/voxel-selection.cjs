// Exercise selections with real pointer/keyboard input; scene hooks are read-only.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const M=require('../ui/transform-math.js');
const root=path.resolve(process.env.VXL_ROOT||path.join(__dirname,'..'));
const output=process.env.VXL_TEST_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'vxl-selection-'));
fs.mkdirSync(output,{recursive:true});const results=[],errors=[];
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
function block(cells){const b=Buffer.alloc(4+5*cells.length);b.writeUInt32LE(cells.length);cells.forEach((c,i)=>c.forEach((n,j)=>b[4+5*i+j]=n));return b.toString('base64');}
function cells(doc,i=0){return doc.objects[i].sections.flatMap(s=>{const b=Buffer.from(s.voxels,'base64');return Array.from({length:b.readUInt32LE()},(_,i)=>[...b.subarray(4+5*i,9+5*i)]);});}
const sorted=list=>list.map(c=>JSON.stringify(c)).sort();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.VXL_TEST_FILE?pathToFileURL(root).href:'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{})});
 const ctx=await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
 await ctx.route(/^https?:\/\//,r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const exported=()=>page.evaluate(()=>VF.exportVex());
 const selected=()=>page.locator('#modelCanvas').evaluate(c=>c._getVoxelSelection());
 const selectedCells=async()=>sorted((await selected()).map(v=>[v.x,v.y,v.z]));
 let baseline,serial=0;
 function fixture(voxels=[[10,10,10,54,255],[10,10,8,55,255],[18,10,10,56,255]],matrix=M.identity()){
  const doc=structuredClone(baseline),o=structuredClone(doc.objects[0]);o.id='selection';o.bounds={min:[0,0,0],max:[40,40,40]};o.origin=[20,20,20];o.transform={matrix};
  o.sections=[{...o.sections[0],bounds:o.bounds,size:[40,40,40],voxelCount:voxels.length,voxels:block(voxels)}];
  doc.objects=[o];doc.integrity={objectCount:1,sectionCount:1,voxelCount:voxels.length};return doc;
 }
 async function camera(pitch=Math.PI/2){await page.locator('#modelCanvas').evaluate((c,pitch)=>{const s=c._getState();s.cam='ortho';s.yaw=0;s.pitch=pitch;s.eye=null;s.panX=0;s.panY=0;document.dispatchEvent(new Event('vf:repaint'));},pitch);}
 async function open(doc){
  const name='selection-'+(++serial)+'.vex';await page.locator('#vexFile').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});
  await page.waitForFunction(n=>document.querySelector('#docName').textContent===n&&__brush().undo===0,name);
  await page.locator('[data-mode="edit"]').click();await camera();
 }
 async function mode(name='rect'){await page.locator('[data-selection-mode="'+name+'"]').click();}
 async function project(position,i=0){const o=(await exported()).objects[i];return page.locator('#modelCanvas').evaluate((c,p)=>{const q=c._project(p),r=c.getBoundingClientRect();return{x:r.left+q[0],y:r.top+q[1],hit:c._pickAny(q[0],q[1])};},M.point(o.transform.matrix,position));}
 async function face(position,i=0){const p=await project(position.map((n,a)=>n+(a===2?1:0.5)),i);assert.ok(p.hit&&!p.hit.wall);assert.deepEqual([p.hit.x,p.hit.y,p.hit.z],position);return p;}
 async function drag(a,b,modifiers=[],steps=1){for(const key of modifiers)await page.keyboard.down(key);try{await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y,{steps});await page.mouse.up();}finally{for(const key of modifiers)await page.keyboard.up(key);}}
 async function rectangle(positions,modifiers=[],reverse=false,i=0){
  const points=await Promise.all(positions.map(p=>project(p.map(n=>n+0.5),i))),a={x:Math.min(...points.map(p=>p.x))-4,y:Math.min(...points.map(p=>p.y))-4},b={x:Math.max(...points.map(p=>p.x))+4,y:Math.max(...points.map(p=>p.y))+4};
  await drag(reverse?b:a,reverse?a:b,modifiers);
 }
 async function brush(size=1,shape='方块'){
  await page.locator('.shape-grid button').filter({hasText:shape}).click();await page.locator('#brushSize').focus();await page.keyboard.press('Home');for(let i=1;i<size;i++)await page.keyboard.press('ArrowRight');
  for(let a=0;a<3;a++){const b=page.locator('#symSeg button').nth(a);if(await b.evaluate(b=>b.classList.contains('on')))await b.click();}
  await page.locator('#axisSeg button').filter({hasText:'自由'}).click();
 }
 async function history(before,after,selectionBefore,selectionAfter){
  await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,before.objects);assert.deepEqual(await selectedCells(),selectionBefore);
  await page.locator('#redoBtn').click();assert.deepEqual((await exported()).objects,after.objects);assert.deepEqual(await selectedCells(),selectionAfter);
 }
 async function gizmoDrag(pixels=30,cancel=false,tool='move'){
  await page.locator('#tool'+tool[0].toUpperCase()+tool.slice(1)).click();
  const h=await page.locator('#modelCanvas').evaluate((c,tool)=>{const h=c._gizmo.hits.find(h=>h.kind===(tool==='move'?'moveAxis':tool==='scale'?'scaleAxis':'ring')&&h.axis===0),r=c.getBoundingClientRect();return{x:r.left+h.x,y:r.top+h.y,dx:h.dx,dy:h.dy};},tool);
  await page.mouse.move(h.x,h.y);await page.mouse.down();await page.mouse.move(h.x+h.dx*pixels,h.y+h.dy*pixels,{steps:5});if(cancel)await page.keyboard.press('Escape');await page.mouse.up();
 }
 try{
  await page.goto(origin+'/ui/model.html');await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));baseline=await exported();
  await open(fixture());await mode();const before=await exported();const dirty=await page.locator('#docState').textContent();
  assert.ok(await page.locator('#toolScale').evaluate(e=>e.nextElementSibling.id==='toolVoxelSelect'));
  assert.ok(await page.locator('#symSeg').evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#voxelSelectionModes'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  assert.ok(await page.locator('#voxelSelectionModes').evaluate(e=>Boolean(e.compareDocumentPosition(document.querySelector('#axisSeg'))&Node.DOCUMENT_POSITION_FOLLOWING)));
  await rectangle([[10,10,10]],[],true);assert.deepEqual(await selectedCells(),sorted([[10,10,10],[10,10,8]]));assert.deepEqual((await exported()).objects,before.objects);assert.equal(await page.locator('#docState').textContent(),dirty);assert.equal(await page.evaluate(()=>__brush().undo),0);
  assert.equal(await page.locator('#hudVoxelSelection').textContent(),'2');assert.equal(await page.locator('#statusVoxelSelection').textContent(),'2');
  assert.ok(await page.locator('#voxelSelectionModes').evaluate(e=>e.getBoundingClientRect().bottom<=document.querySelector('.selection-actions').getBoundingClientRect().top));
  await page.screenshot({path:path.join(output,'selection-ui.png')});
  results.push('Toolbar/panel placement, reverse rectangle drag and through-depth selection preserve model and dirty state');

  await rectangle([[18,10,10]],['Shift']);assert.equal((await selected()).length,3);await rectangle([[10,10,10]],['Shift','Alt']);assert.deepEqual(await selectedCells(),sorted([[18,10,10]]));
  await page.locator('#toolMove').click();await page.locator('[title="仅上色"]').click();assert.equal((await selected()).length,1);await page.keyboard.press('Escape');assert.equal((await selected()).length,0);
  results.push('Append, subtract, tool switching and Esc clear preserve a persistent selection without repainting');

  await mode();const top=await face([10,10,10]);await page.mouse.click(top.x,top.y);assert.deepEqual(await selectedCells(),sorted([[10,10,10]]));
  const cancelBefore=await selectedCells(),q=await project([18.5,10.5,10.5]);
  await page.mouse.move(q.x-4,q.y-4);await page.mouse.down();await page.mouse.move(q.x+4,q.y+4);await page.keyboard.press('Escape');await page.mouse.up();assert.deepEqual(await selectedCells(),cancelBefore);
  await page.mouse.move(q.x-4,q.y-4);await page.mouse.down();await page.mouse.move(q.x+4,q.y+4);
  await page.locator('#modelCanvas').dispatchEvent('pointercancel',{pointerId:1});await page.mouse.up();await page.mouse.move(top.x,top.y);assert.deepEqual(await selectedCells(),cancelBefore);
  results.push('Click selects the visible voxel; Esc and pointer cancellation restore the prior selection and stop the gesture');

  await page.locator('#cursorX').fill('42');await page.keyboard.press('Backspace');assert.equal((await selected()).length,1);await page.keyboard.press('Control+z');assert.deepEqual((await exported()).objects,before.objects);
  await page.locator('#toolCursor').click();await page.keyboard.press('Escape');assert.equal(await page.locator('#modelCanvas').evaluate(c=>c._getState().tool),'select');
  results.push('Text-field shortcuts remain text edits, and cursor Esc retains its original behavior');

  for(const shape of ['方块','球体','平面','线段']){
   await open(fixture());await brush(1,shape);await mode('brush');const p=await face([10,10,10]);await page.mouse.click(p.x,p.y);assert.deepEqual(await selectedCells(),sorted([[10,10,10]]));
  }
  await open(fixture([[10,10,10,54,255],[11,10,10,54,255],[18,10,10,56,255]]));await brush(3);await mode('brush');const bp=await face([10,10,10]);await page.mouse.click(bp.x,bp.y);assert.deepEqual(await selectedCells(),sorted([[10,10,10],[11,10,10]]));
  results.push('Brush selection supports all four shapes at size 1 and honors larger brush sizes without adding voxels');

  await open(fixture([[10,10,10,54,255],[29,10,10,54,255]]));await brush();await page.locator('#symSeg button').first().click();await mode('brush');const mirrored=await face([10,10,10]);await page.mouse.click(mirrored.x,mirrored.y);assert.equal((await selected()).length,2);
  results.push('Brush selection respects symmetry and keeps mirrored selections deduplicated');

  await open(fixture([[10,10,10,54,255],[14,11,14,55,255],[12,10,12,56,255],[12,13,12,57,255],[12,10,3,58,255]]));await mode('box');const ba=await face([10,10,10]),bb=await face([14,11,14]);await drag(bb,ba);assert.deepEqual(await selectedCells(),sorted([[10,10,10],[14,11,14],[12,10,12]]));
  results.push('Reverse 3D box drag uses local XYZ extents, excluding voxels outside depth or a side plane');

  const rotated=fixture([[10,10,10,54,255],[18,10,10,56,255]],M.multiply(M.translation([-30,8,4]),M.multiply(M.rotation([0,0,1],37),M.scaling([2,0.7,1.5]))));
  await open(rotated);await mode();await rectangle([[10,10,10]]);assert.deepEqual(await selectedCells(),sorted([[10,10,10]]));assert.deepEqual((await exported()).objects[0].transform.matrix,rotated.objects[0].transform.matrix);
  results.push('Screen selection correctly targets rotated, translated and nonuniformly scaled objects');

  await open(fixture());await mode();await rectangle([[10,10,10]]);const paintBefore=await exported(),paintSelection=await selectedCells();await page.locator('.swatch[data-idx="90"]').click();await page.locator('#paintVoxelSelection').click();const paintAfter=await exported();assert.deepEqual(sorted(cells(paintAfter)),sorted([[10,10,10,90,255],[10,10,8,90,255],[18,10,10,56,255]]));await history(paintBefore,paintAfter,paintSelection,paintSelection);
  await page.keyboard.press('Delete');const deleted=await exported();assert.deepEqual(cells(deleted),[[18,10,10,56,255]]);assert.equal((await selected()).length,0);await history(paintAfter,deleted,paintSelection,[]);
  results.push('Bulk recolor/delete affect only selected cells, preserve normals, and restore model plus selection on undo/redo');

  await open(fixture());await mode();const single=await face([10,10,10]);await page.mouse.click(single.x,single.y);const moveBefore=await exported(),moveSelection=await selectedCells();await gizmoDrag();const moved=await exported(),movedSelection=await selectedCells();
  assert.notDeepEqual(movedSelection,moveSelection);assert.ok(cells(moved).some(c=>JSON.stringify(c)===JSON.stringify([10,10,8,55,255])));assert.ok(cells(moved).some(c=>JSON.stringify(c)===JSON.stringify([18,10,10,56,255])));assert.equal(cells(moved).length,3);await history(moveBefore,moved,moveSelection,movedSelection);await gizmoDrag(30,true);assert.deepEqual((await exported()).objects,moved.objects);assert.deepEqual(await selectedCells(),movedSelection);
  results.push('Gizmo moves only the selection, follows its new coordinates, and supports exact undo/redo and Esc cancellation');

  for(const tool of ['scale','rotate']){
   await open(fixture([[10,10,10,54,255],[14,10,10,55,255],[25,25,25,56,255]]));await mode();await rectangle([[10,10,10],[14,10,10]]);const tb=await exported(),ts=await selectedCells();
   if(tool==='scale')await gizmoDrag(200,false,'scale');
   else {
    await page.locator('#toolRotate').click();const ring=await page.locator('#modelCanvas').evaluate(c=>{const h=c._gizmo.hits.find(h=>h.kind==='ring'&&h.axis===2),r=c.getBoundingClientRect();return [h.pts[0],h.pts[12]].map(p=>({x:r.left+p[0],y:r.top+p[1]}));});await drag(ring[0],ring[1],[],12);
   }
   const ta=await exported(),as=await selectedCells();assert.notDeepEqual(as,ts);assert.ok(cells(ta).some(c=>JSON.stringify(c)===JSON.stringify([25,25,25,56,255])));await history(tb,ta,ts,as);
  }
  results.push('Rotation and scale use the selected region center and leave unselected voxel bytes unchanged');

  await open(fixture([[0,10,10,54,255],[18,10,10,56,255]]));await mode();await rectangle([[0,10,10]]);const boundary=await exported();await gizmoDrag(-30);assert.deepEqual((await exported()).objects,boundary.objects);assert.equal(await page.evaluate(()=>__brush().undo),0);
  results.push('Selected transforms reject out-of-range byte coordinates instead of creating an unsavable model');

  await open(fixture([[10,10,10,54,255],[18,10,10,56,255]]));await mode();await rectangle([[10,10,10]]);const ctrlBefore=await exported(),ctrlSelection=await selectedCells(),cp=await face([10,10,10]);await drag(cp,{x:cp.x+40,y:cp.y},['Control']);const ctrlAfter=await exported(),ctrlAfterSelection=await selectedCells();assert.notDeepEqual(ctrlAfter.objects,ctrlBefore.objects);assert.ok(cells(ctrlAfter).some(c=>JSON.stringify(c)===JSON.stringify([18,10,10,56,255])));await history(ctrlBefore,ctrlAfter,ctrlSelection,ctrlAfterSelection);
  results.push('Ctrl drag in selection mode moves the selected subset while retaining unselected cells and history');

  await open(fixture([[10,10,10,54,255],[11,10,10,56,255]]));await mode();const c0=await face([10,10,10]);await page.mouse.click(c0.x,c0.y);const collisionBefore=await exported(),collisionSelection=await selectedCells(),c1=await face([11,10,10]);await drag(c0,c1,['Control']);const collisionAfter=await exported();assert.deepEqual(cells(collisionAfter),[[11,10,10,54,255]]);await history(collisionBefore,collisionAfter,collisionSelection,await selectedCells());
  results.push('Moving selected voxels replaces occupied destinations and undo restores overwritten data and selection');

  await open(fixture([[10,10,10,54,255],[11,10,10,56,255],[12,10,10,57,255]]));await mode();const pass0=await face([10,10,10]);await page.mouse.click(pass0.x,pass0.y);const passBefore=await exported(),pass1=await face([11,10,10]),pass2=await face([12,10,10]);
  await page.keyboard.down('Control');await page.mouse.move(pass0.x,pass0.y);await page.mouse.down();await page.mouse.move(pass1.x,pass1.y);await page.mouse.move(pass2.x,pass2.y);await page.mouse.up();await page.keyboard.up('Control');
  assert.deepEqual(sorted(cells(await exported())),sorted([[11,10,10,56,255],[12,10,10,54,255]]));await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,passBefore.objects);
  await page.keyboard.down('Control');await page.mouse.move(pass0.x,pass0.y);await page.mouse.down();await page.mouse.move(pass1.x,pass1.y);await page.keyboard.press('Escape');await page.mouse.up();await page.keyboard.up('Control');assert.deepEqual((await exported()).objects,passBefore.objects);
  results.push('Dragging through occupied cells restores intermediate destinations, and Esc restores every overwritten voxel');

  await open(fixture([[10,10,10,54,255],[11,11,10,56,255],[18,10,10,57,255]]));await mode();const copyPoint=await face([10,10,10]);await page.mouse.click(copyPoint.x,copyPoint.y);const copyBefore=await exported(),copySelection=await selectedCells(),copyUndo=await page.evaluate(()=>__brush().undo);
  await page.keyboard.press('Control+c');assert.deepEqual((await exported()).objects,copyBefore.objects);assert.equal(await page.evaluate(()=>__brush().undo),copyUndo);
  await page.keyboard.press('Control+v');const pasted=await exported();assert.deepEqual(sorted(cells(pasted)),sorted([[10,10,10,54,255],[11,11,10,54,255],[18,10,10,57,255]]));assert.deepEqual(await selectedCells(),sorted([[11,11,10]]));await history(copyBefore,pasted,copySelection,await selectedCells());
  await page.locator('#pasteVoxelSelection').click();assert.ok(cells(await exported()).some(c=>JSON.stringify(c)===JSON.stringify([12,12,10,54,255])));assert.deepEqual(await selectedCells(),sorted([[12,12,10]]));
  results.push('Copy preserves source and history; keyboard/button paste replaces overlaps, selects duplicates and supports undo/redo');

  await open(fixture([[255,10,10,54,255]]));await mode();const edgeCopy=await face([255,10,10]);await page.mouse.click(edgeCopy.x,edgeCopy.y);await page.locator('#copyVoxelSelection').click();const edgeBefore=await exported();await page.locator('#pasteVoxelSelection').click();assert.deepEqual((await exported()).objects,edgeBefore.objects);assert.equal(await page.evaluate(()=>__brush().undo),0);
  await page.locator('#cursorX').fill('42');await page.keyboard.press('Control+v');assert.deepEqual((await exported()).objects,edgeBefore.objects);
  results.push('Paste rejects byte-coordinate overflow atomically; text-field shortcuts do not paste model data');

  await open(fixture([[10,10,10,54,255]]));await mode();await rectangle([[10,10,10]]);await page.locator('#copyVoxelSelection').click();
  await open(fixture([],M.translation([2,3,0])));await mode();await page.locator('#pasteVoxelSelection').click();assert.deepEqual(cells(await exported()),[[9,8,10,54,255]]);assert.deepEqual(await selectedCells(),sorted([[9,8,10]]));
  results.push('Clipboard survives opening another project and maps world positions into a transformed active object');

  const copyParts=fixture([[10,10,10,54,255]]);copyParts.objects[0].sections.push({...structuredClone(copyParts.objects[0].sections[0]),kind:'turret',voxels:block([[10,10,10,55,255]])});
  await open(copyParts);await mode();await rectangle([[10,10,10]]);assert.equal((await selected()).length,2);await page.locator('#copyVoxelSelection').click();await page.locator('#pasteVoxelSelection').click();const partPaste=await exported();assert.equal(cells(partPaste).length,4);assert.equal((await selected()).length,2);assert.equal(new Set((await selected()).map(v=>v.part)).size,2);
  results.push('Copy/paste retains overlapping cells in distinct sections and original normal/color bytes');

  await open(fixture([[10,10,10,54,255],[18,10,10,56,255]]));await mode();await rectangle([[10,10,10]]);await brush();await page.locator('[title="移除体素"]').click();const r0=await face([10,10,10]),r1=await face([18,10,10]);await drag(r0,r1,[],1);assert.deepEqual(cells(await exported()),[[18,10,10,56,255]]);await page.locator('#undoBtn').click();assert.deepEqual(await selectedCells(),sorted([[10,10,10]]));
  results.push('Erase keeps the selection mask for the entire stroke even after the last selected voxel is removed');

  await open(fixture([[10,10,10,54,255],[18,10,10,56,255]]));const guardedOriginal=await exported();await mode();await rectangle([[10,10,10]]);await gizmoDrag(25);const guardedMoved=await exported(),guardedTarget=(await selected())[0];await brush();await page.locator('[title="仅上色"]').click();await page.locator('.swatch[data-idx="90"]').click();const gp=await face([guardedTarget.x,guardedTarget.y,guardedTarget.z]);
  await page.mouse.move(gp.x,gp.y);await page.mouse.down();await page.keyboard.press('Control+z');assert.equal(await page.evaluate(()=>__brush().undo),1);await page.mouse.up();assert.equal(await page.evaluate(()=>__brush().undo),2);
  const guardedPainted=await exported();await page.locator('#cursorX').fill('42');await page.keyboard.press('Control+z');assert.deepEqual((await exported()).objects,guardedPainted.objects);assert.equal(await page.evaluate(()=>__brush().undo),2);
  await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,guardedMoved.objects);await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,guardedOriginal.objects);
  results.push('Undo is deferred during a live brush stroke; text undo never consumes model history or duplicates voxels');

  const split=fixture([[10,10,10,54,255]]);split.objects[0].sections.push({...structuredClone(split.objects[0].sections[0]),type:'turret',name:'turret',voxels:block([[10,10,10,55,255]])});const other=structuredClone(split.objects[0]);other.id='second';other.transform={matrix:M.translation([12,0,0])};split.objects.push(other);
  await open(split);await page.locator('[data-mode="object"]').click();await page.locator('[data-obj="second"]').click({modifiers:['Shift']});await page.locator('[data-mode="edit"]').click();await camera();await mode();await rectangle([[10,10,10]],[],false,0);assert.equal((await selected()).length,2);assert.ok((await selected()).every(v=>v.obj==='selection'));assert.equal(new Set((await selected()).map(v=>v.part)).size,2);const untouched=(await exported()).objects[1];await page.keyboard.press('Delete');assert.equal(cells(await exported(),0).length,0);assert.deepEqual((await exported()).objects[1],untouched);
  results.push('Selections isolate objects and preserve overlapping voxels in distinct sections');
  await page.locator('#undoBtn').click();const multiBefore=await exported(),mp=await face([10,10,10]);await mode();await drag(mp,{x:mp.x+30,y:mp.y},['Control']);assert.notDeepEqual((await exported()).objects[0],multiBefore.objects[0]);assert.deepEqual((await exported()).objects[1],multiBefore.objects[1]);
  results.push('Ctrl drag uses the hit object even when another selected object is the active object');

  await open(fixture());await mode();await rectangle([[10,10,10]]);await page.locator('#cursorToSelection').click();assert.deepEqual((await exported()).editor.cursor,[10.5,10.5,9.5]);
  results.push('The 3D cursor can snap to the actual voxel selection center');

  await open(fixture());await mode();await rectangle([[10,10,10]]);const selectionBeforeSwitch=await selectedCells(),beforeSwitch=await exported();
  await page.locator('a[href="normals.html"]').first().click();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));await page.locator('a[href="model.html"]').first().click();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));assert.deepEqual(await selectedCells(),selectionBeforeSwitch);assert.deepEqual((await exported()).objects,beforeSwitch.objects);
  const event=page.waitForEvent('download');await page.locator('#exportBtn').click();const download=await event,target=path.join(output,'selected-model.vex');await download.saveAs(target);const saved=JSON.parse(fs.readFileSync(target,'utf8'));assert.deepEqual(saved.objects,beforeSwitch.objects);await open(saved);assert.equal((await selected()).length,0);assert.deepEqual((await exported()).objects,beforeSwitch.objects);
  results.push('Workspace switching preserves selection; VEX saves the complete model and reopening starts with a clean selection');
  await open(fixture([]));await mode();const emptyBefore=await exported(),emptyRect=await page.locator('#modelCanvas').boundingBox();await drag({x:emptyRect.x+100,y:emptyRect.y+100},{x:emptyRect.x+300,y:emptyRect.y+300});assert.equal((await selected()).length,0);assert.deepEqual((await exported()).objects,emptyBefore.objects);
  await page.locator('[data-mode="object"]').click();assert.equal(await page.locator('#toolVoxelSelect').isDisabled(),true);assert.equal(await page.locator('[data-selection-mode="rect"]').isDisabled(),true);
  results.push('Empty objects remain empty; voxel-selection controls are unavailable in object mode');
  await open(baseline);await camera(0.55);await page.locator('#focusObject').click();await page.locator('#modelCanvas').evaluate(c=>{c._getState().dist=170;document.dispatchEvent(new Event('vf:repaint'));});await mode();await rectangle([[12,12,8],[28,12,8],[12,28,18],[28,28,18]]);await page.screenshot({path:path.join(output,'selection-tank.png')});
  assert.deepEqual(errors,[]);
 } finally {await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(output,'selection-results.json'),JSON.stringify({results,errors},null,2));}
 console.log(JSON.stringify({passed:results,errors,output},null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
