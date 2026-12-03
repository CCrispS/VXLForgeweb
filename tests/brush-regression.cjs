// Exercise real brush clicks, integer-grid boundaries, symmetry, history and file round trips.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const M=require('../ui/transform-math.js');
const root=path.resolve(process.env.VXL_ROOT||path.join(__dirname,'..'));
const output=process.env.VXL_TEST_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'vxl-brush-'));
fs.mkdirSync(output,{recursive:true});const results=[],errors=[];
const normals=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
function block(cells){const b=Buffer.alloc(4+5*cells.length);b.writeUInt32LE(cells.length);cells.forEach((c,i)=>c.forEach((n,j)=>b[4+5*i+j]=n));return b.toString('base64');}
function cells(doc,id='brush'){return doc.objects.find(o=>o.id===id).sections.flatMap(s=>{const b=Buffer.from(s.voxels,'base64');return Array.from({length:b.readUInt32LE()},(_,i)=>[...b.subarray(4+5*i,9+5*i)]);});}
const coordinates=list=>list.map(c=>c.slice(0,3));
const painted=doc=>cells(doc).filter(c=>c[3]===90);
const sorted=list=>list.map(c=>JSON.stringify(c)).sort();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.VXL_TEST_FILE?pathToFileURL(root).href:'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{})});let ctx,page,baseline;
 async function fresh(){
  if(ctx)await ctx.close();ctx=await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
  await ctx.route(/^https?:\/\//,r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.goto(origin+'/ui/model.html');await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));
 }
 const exported=()=>page.evaluate(()=>VF.exportVex());
 function fixture(position=[16,16,16],min=[0,0,0],max=[40,40,40]){
  const d=structuredClone(baseline),o=structuredClone(d.objects[0]);o.id='brush';o.bounds={min,max};o.origin=min.map((n,a)=>(n+max[a])/2);
  o.sections=[{...o.sections[0],bounds:o.bounds,size:max.map((n,a)=>n-min[a]),voxelCount:1,voxels:block([[...position,54,255]])}];
  d.objects=[o];d.integrity={objectCount:1,sectionCount:1,voxelCount:1};d.editor={cursor:[0,0,0],pivot:'origin',space:'world',cursorSnap:'voxel'};return d;
 }
 async function open(doc,name='brush.vex'){
  await page.locator('#vexFile').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});
  await page.waitForFunction(n=>document.querySelector('#docName').textContent===n&&__brush().undo===0,name);
  // Make all three positive faces clearly visible; document edits still use pointer events.
  await page.locator('#modelCanvas').evaluate(c=>{c._getState().yaw=0;document.dispatchEvent(new Event('vf:repaint'));});
 }
 async function brush({shape='方块',size=1,axes=[],mode='增加体素'}={}){
  await page.locator('[data-mode="edit"]').click();await page.locator('#toolSelect').click();
  await page.locator('.area-brush .shape-grid button').filter({hasText:shape}).click();await page.locator('[title="'+mode+'"]').click();
  await page.locator('#brushSize').focus();await page.keyboard.press('Home');for(let i=1;i<size;i++)await page.keyboard.press('ArrowRight');
  for(let a=0;a<3;a++)if(await page.locator('#symSeg button').nth(a).evaluate(e=>e.classList.contains('on'))!==axes.includes(a))await page.locator('#symSeg button').nth(a).click();
  await page.locator('.swatch[data-idx="90"]').click();
 }
 async function click(position,face=2,id='brush'){
  const o=(await exported()).objects.find(o=>o.id===id),local=position.map((n,a)=>n+0.5+normals[face][a]*0.5),world=M.point(o.transform.matrix,local);
  const p=await page.locator('#modelCanvas').evaluate((c,world)=>{const q=c._project(world),r=c.getBoundingClientRect();return{x:r.left+q[0],y:r.top+q[1],hit:c._pickAny(q[0],q[1])};},world);
  assert.ok(p.hit&&!p.hit.wall,'expected a visible voxel face');assert.equal(p.hit.obj,id);assert.equal(p.hit.face,face);
  await page.mouse.click(p.x,p.y);return p.hit;
 }
 async function history(before,after){await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,before.objects);await page.locator('#redoBtn').click();assert.deepEqual((await exported()).objects,after.objects);}
 async function roundtrip(name){const before=await exported(),event=page.waitForEvent('download');await page.locator('#exportBtn').click();const download=await event,target=path.join(output,name);await download.saveAs(target);await open(JSON.parse(fs.readFileSync(target,'utf8')),name);assert.deepEqual((await exported()).objects,before.objects);return before;}
 try{
  await fresh();baseline=await exported();
  await open(fixture([70,70,70],[64,64,64],[84,84,84]));await brush();const initial=await exported();await click([70,70,70]);const added=await exported();assert.deepEqual(sorted(coordinates(cells(added))),sorted([[70,70,70],[70,71,70]]));await history(initial,added);
  await brush({mode:'仅上色'});await click([70,70,70],4);const colored=await exported();assert.equal(cells(colored).find(c=>c[1]===70)[3],90);await history(added,colored);
  await brush({mode:'移除体素'});await click([70,71,70]);const removed=await exported();assert.equal(cells(removed).length,1);await history(colored,removed);await roundtrip('high-coordinates.vex');
  results.push('Coordinates above 63 support adding, painting, erasing, exact undo/redo and actual download/reopening');

  await open(fixture([255,254,255],[248,248,248],[264,264,264]));await brush();const edgeBefore=await exported();await click([255,254,255]);const edge=await exported();assert.ok(cells(edge).some(c=>c[0]===255&&c[1]===255&&c[2]===255));await history(edgeBefore,edge);
  const undoBefore=await page.evaluate(()=>__brush().undo);await click([255,255,255]);assert.deepEqual((await exported()).objects,edge.objects);assert.equal(await page.evaluate(()=>__brush().undo),undoBefore);
  await roundtrip('upper-edge.vex');await open(fixture([0,0,0],[-2,-2,-2],[10,10,10]));await brush({shape:'球体',size:3});await click([0,0,0]);const low=await exported();assert.ok(cells(low).length>1);assert.ok(cells(low).every(c=>c.slice(0,3).every(n=>n>=0&&n<=255)));await roundtrip('lower-edge.vex');
  results.push('The full 0–255 grid is editable; out-of-range cells are clipped without creating an unsavable document or empty history entry');

  for(const mode of ['增加体素','仅上色','移除体素']){
   await open(fixture());await brush({shape:'球体',size:1,mode});const before=await exported();await click([16,16,16]);const after=await exported();
   assert.equal(cells(after).length,mode==='增加体素'?2:mode==='移除体素'?0:1);if(mode==='仅上色')assert.equal(cells(after)[0][3],90);await history(before,after);
  }
  results.push('A size-1 sphere edits exactly one cell in add, paint and erase modes, with lossless undo/redo');

  for(let size=1;size<=12;size++){
   await open(fixture());await brush({shape:'球体',size});await click([16,16,16]);const after=await exported();
   const center=[16,17,16].map(n=>n+(size%2?0:-0.5));
   // Add fills empty cells only. Include the untouched source in the sampled
   // footprint only when it lies inside the sphere; never expect it repainted.
   assert.deepEqual(cells(after).filter(c=>c[3]!==90),[[16,16,16,54,255]]);
   const sourceInside=[16,16,16].reduce((sum,n,a)=>sum+(n-center[a])**2,0)<=(size/2)**2;
   const points=coordinates(painted(after)).concat(sourceInside?[[16,16,16]]:[]),keys=new Set(sorted(points));
   if(size<=4)assert.equal(points.length,[0,1,8,19,32][size]);assert.equal(keys.size,points.length);assert.ok(points.length>0);
   for(let a=0;a<3;a++)assert.equal(Math.max(...points.map(p=>p[a]))-Math.min(...points.map(p=>p[a]))+1,size);
   for(const p of points){assert.ok(p.reduce((sum,n,a)=>sum+(n-center[a])**2,0)<=(size/2)**2);for(let a=0;a<3;a++){const mirror=p.slice();mirror[a]=2*center[a]-mirror[a];assert.ok(keys.has(JSON.stringify(mirror)));}}
  }
  results.push('Sphere sizes 1–12 stay on integer cells, have the requested diameter and remain symmetric for odd and even sizes');

  for(const face of [0,2,4]){
   for(let size=1;size<=12;size++){
    await open(fixture());await brush({shape:'平面',size});const before=await exported();await click([16,16,16],face);const after=await exported(),points=coordinates(painted(after)),axis=face/2;
    assert.equal(points.length,size*size);assert.ok(points.every(p=>p[axis]===17));for(const a of [0,1,2].filter(a=>a!==axis))assert.equal(new Set(points.map(p=>p[a])).size,size);
    if(size===2||size===12)await history(before,after);
   }
   results.push('Plane sizes 1–12 produce exactly size × size cells on '+['X','Y','Z'][face/2]+' faces, including even sizes');
  }

  for(const axes of [[],[0],[1],[2],[0,1],[0,2],[1,2],[0,1,2]]){
   await open(fixture([3,3,3],[0,0,0],[16,16,16]));await brush({axes});const before=await exported();await click([3,3,3]);const after=await exported(),points=coordinates(painted(after));
   assert.equal(points.length,2**axes.length);const keys=new Set(sorted(points));assert.equal(keys.size,points.length);
   for(const p of points)for(const a of axes){const other=p.slice();other[a]=15-p[a];assert.ok(keys.has(JSON.stringify(other)));}await history(before,after);
  }
  results.push('Every symmetry-axis combination produces all reflections: two axes give 4 cells and three axes give 8');

  await open(fixture([5,4,5],[0,0,0],[11,11,11]));await brush({axes:[0,1,2]});await click([5,4,5]);assert.deepEqual(coordinates(painted(await exported())),[[5,5,5]]);
  await open(fixture([5,4,5],[0,0,0],[11,11,11]));await brush({shape:'平面',size:3,axes:[0,1,2]});const overlapBefore=await exported();await click([5,4,5]);const overlap=await exported();assert.equal(painted(overlap).length,9);assert.equal(new Set(sorted(coordinates(cells(overlap)))).size,cells(overlap).length);await history(overlapBefore,overlap);
  results.push('Cells on symmetry planes and overlapping mirrored footprints are deduplicated without losing history');

  const sync=fixture([70,70,70],[64,64,64],[80,80,80]),second=structuredClone(sync.objects[0]);second.id='second';second.bounds={min:[248,248,248],max:[264,264,264]};second.origin=[256,256,256];second.sections[0].bounds=second.bounds;second.sections[0].voxels=block([[254,254,254,54,255]]);second.transform={matrix:M.translation([-144,-184,-184])};sync.objects.push(second);
  await open(sync);await page.locator('[data-mode="object"]').click();await page.locator('[data-obj="second"]').click();await page.locator('[data-obj="brush"]').click({modifiers:['Shift']});await brush();await page.locator('#syncEditBtn').click();
  await click([70,70,70]);const both=await exported();assert.equal(cells(both).length,2);assert.equal(cells(both,'second').length,2);assert.ok(cells(both,'second').some(c=>c[1]===255));
  await click([70,71,70]);const clipped=await exported();assert.equal(cells(clipped).length,3);assert.equal(cells(clipped,'second').length,2);await history(both,clipped);await roundtrip('sync-boundary.vex');
  results.push('Synchronized editing validates each target after its local offset, allowing 255 while rejecting 256');

  await fresh();const transformed=fixture([70,70,70],[64,64,64],[84,84,84]);transformed.objects[0].transform={matrix:M.multiply(M.translation([-120,10,0]),M.around(M.rotation([0,0,1],37),[74,74,74]))};
  await open(transformed);await brush({shape:'平面',size:2,axes:[0,1]});const beforeTransform=await exported();await click([70,70,70],4);const afterTransform=await exported();assert.equal(painted(afterTransform).length,16);assert.deepEqual(afterTransform.objects[0].transform,beforeTransform.objects[0].transform);await history(beforeTransform,afterTransform);await roundtrip('transformed-brush.vex');
  const beforeSwitch=await exported();await page.locator('a[href="normals.html"]').first().click();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));await page.locator('a[href="model.html"]').first().click();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));assert.deepEqual((await exported()).objects,beforeSwitch.objects);
  results.push('Brushes on rotated objects above coordinate 63 preserve the transform, section data, saved content and workspace handoff');
  assert.deepEqual(errors,[]);
 } finally {await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(output,'brush-results.json'),JSON.stringify({results,errors},null,2));}
 console.log(JSON.stringify({passed:results,errors,output},null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
