const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const M=require('../ui/transform-math.js');
const root=path.resolve(process.env.VXL_ROOT||path.join(__dirname,'..'));
const output=process.env.VXL_TEST_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'vxl-origin-'));fs.mkdirSync(output,{recursive:true});
const results=[],errors=[];
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
const near=(a,b)=>{assert.equal(a.length,b.length);a.forEach((n,i)=>assert.ok(Math.abs(n-b[i])<1e-7,`${n} != ${b[i]}`));};
function block(cells){const b=Buffer.alloc(4+cells.length*5);b.writeUInt32LE(cells.length);cells.forEach((c,i)=>c.forEach((v,j)=>b[4+i*5+j]=v));return b.toString('base64');}
const cells=o=>o.sections.map(s=>s.voxels);
const worldOrigin=o=>M.point(o.transform.matrix,o.origin);
const documentState=doc=>({objects:doc.objects,editor:doc.editor,palette:doc.palette});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.VXL_TEST_FILE?pathToFileURL(root).href:'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{})});let ctx,page,baseline;
 async function fresh(){if(ctx)await ctx.close();ctx=await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});await ctx.route(/^https?:\/\//,r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());page=await ctx.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.goto(origin+'/ui/model.html');await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));}
 const exported=()=>page.evaluate(()=>VF.exportVex());
 async function open(doc,name){await page.locator('#vexFile').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await page.waitForFunction(n=>document.querySelector('#docName').textContent===n,name);}
 function fixture(){const d=structuredClone(baseline),o=structuredClone(d.objects[0]);o.id='turret';o.name='炮塔测试';o.bounds={min:[8,8,8],max:[14,14,14]};o.origin=[11,11,11];o.transform={translate:[0,0,0],rotate:[0,0,0],scale:[1,1,1],matrix:M.identity()};o.sections=[{...o.sections[0],id:0,name:'TURRET',kind:'turret',bounds:o.bounds,size:[6,6,6],voxelCount:3,voxels:block([[10,10,10,54,4],[11,10,10,66,0],[10,11,10,90,255]])}];d.objects=[o];d.integrity={objectCount:1,sectionCount:1,voxelCount:3};d.editor={cursor:[0,0,0],pivot:'origin',space:'world',cursorSnap:'voxel'};return d;}
 async function cursor(p){for(let i=0;i<3;i++)await page.locator('#cursor'+['X','Y','Z'][i]).fill(String(p[i]));await page.locator('#cursorForm button[type="submit"]').click();}
 async function rotate(angle,axis='2'){await page.locator('#rotationAxis').selectOption(axis);await page.locator('#rotationAngle').fill(String(angle));await page.locator('#rotateForm button').click();}
 async function move(d){for(let i=0;i<3;i++)await page.locator('#move'+['X','Y','Z'][i]).fill(String(d[i]));await page.locator('#moveForm button').click();}
 async function projected(local){const object=(await exported()).objects[0],world=M.point(object.transform.matrix,local);return page.locator('#modelCanvas').evaluate((c,p)=>{const r=c.getBoundingClientRect(),q=c._project(p);return{x:r.left+q[0],y:r.top+q[1],hit:c._pickAny(q[0],q[1])};},world);}
 try{
  await fresh();baseline=await exported();await open(fixture(),'turret.vex');
  const initial=(await exported()).objects[0],voxels=cells(initial);
  await cursor([10,10,10]);const beforeOrigin=(await exported()).objects[0];await page.locator('#originToCursor').click();
  let object=(await exported()).objects[0];near(object.origin,[10,10,10]);assert.deepEqual(object.transform,beforeOrigin.transform);assert.deepEqual(cells(object),voxels);
  await page.locator('#undoBtn').click();near((await exported()).objects[0].origin,initial.origin);await page.locator('#redoBtn').click();near((await exported()).objects[0].origin,[10,10,10]);
  results.push('Numeric cursor placement and setting origin preserve geometry and world pose; undo/redo restore the origin');

  await rotate(90);object=(await exported()).objects[0];assert.deepEqual(cells(object),voxels);near(worldOrigin(object),[10,10,10]);
  near(M.point(object.transform.matrix,[10.5,10.5,10.5]),[9.5,10.5,10.5]);
  const turned=structuredClone(object);await page.locator('#undoBtn').click();near((await exported()).objects[0].transform.matrix,M.identity());await page.locator('#redoBtn').click();assert.deepEqual((await exported()).objects[0],turned);
  results.push('Exact 90-degree rotation keeps the chosen origin fixed and leaves every voxel byte unchanged');

  await page.locator('#transformSpace').selectOption('local');const originBeforeMove=worldOrigin((await exported()).objects[0]);await move([3,0,0]);object=(await exported()).objects[0];near(worldOrigin(object),originBeforeMove.map((n,i)=>n+(i===1?3:0)));assert.deepEqual(cells(object),voxels);
  await page.locator('#transformSpace').selectOption('world');await move([-40,0,0]);object=(await exported()).objects[0];assert.ok(worldOrigin(object)[0]<0);assert.deepEqual(cells(object),voxels);
  await page.locator('#focusObject').click();const picked=await projected([10.5,10.5,10.5]);assert.ok(picked.hit&&!picked.hit.wall);assert.equal(picked.hit.obj,'turret');
  results.push('Local-axis and negative-world movement change only pose; transformed geometry remains visible and pickable');

  await cursor([0,0,0]);await page.locator('#pivotMode').selectOption('cursor');const beforeCursorTurn=(await exported()).objects[0];await rotate(90);object=(await exported()).objects[0];
  near(object.transform.matrix,M.multiply(M.rotation([0,0,1],90),beforeCursorTurn.transform.matrix));assert.deepEqual(cells(object),voxels);
  await page.locator('#pivotMode').selectOption('origin');const beforeScale=(await exported()).objects[0];await page.locator('#scaleFactor').fill('2');await page.locator('#scaleForm button').click();object=(await exported()).objects[0];near(worldOrigin(object),worldOrigin(beforeScale));assert.deepEqual(cells(object),voxels);
  results.push('Cursor pivot and nondestructive scaling work after translation and rotation');

  await cursor([4.5,-3.25,12]);const beforeRebase=(await exported()).objects[0];await page.locator('#originToCursor').click();object=(await exported()).objects[0];
  near(worldOrigin(object),[4.5,-3.25,12]);assert.deepEqual(object.transform,beforeRebase.transform);assert.deepEqual(cells(object),voxels);
  results.push('Setting a fractional world origin on an already rotated/scaled object never moves its geometry');

  const saved=await exported();const dl=page.waitForEvent('download');await page.locator('#exportBtn').click();const download=await dl,file=path.join(output,'origin-roundtrip.vex');await download.saveAs(file);
  await open(JSON.parse(fs.readFileSync(file,'utf8')),'origin-roundtrip.vex');assert.deepEqual(documentState(await exported()),documentState(saved));
  for(const workspace of ['normals','hva','renderer','model']){await page.locator('.tab[href="'+workspace+'.html"]').click();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));assert.deepEqual(documentState(await exported()),documentState(saved));}
  await page.reload();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));assert.deepEqual(documentState(await exported()),documentState(saved));
  results.push('Actual download, reopening, all workspace switches and reload preserve origin, pose, cursor and transform settings');

  await fresh();await open(fixture(),'repeat.vex');const beforeRepeat=(await exported()).objects[0];
  for(let i=0;i<4;i++)await rotate(90);
  for(let i=0;i<5;i++)await rotate(37);
  for(let i=0;i<5;i++)await rotate(-37);
  object=(await exported()).objects[0];near(object.transform.matrix,beforeRepeat.transform.matrix);assert.deepEqual(cells(object),cells(beforeRepeat));assert.equal((await exported()).integrity.voxelCount,3);
  results.push('Repeated right-angle and arbitrary-angle object rotations do not resample or erode voxel data');

  await page.locator('#toolMove').click();const beforeCancel=await exported(),history=await page.evaluate(()=>__brush().undo);
  const handle=await page.locator('#modelCanvas').evaluate(c=>{const h=c._gizmo.hits.find(h=>h.kind==='moveAxis'&&h.axis===0),r=c.getBoundingClientRect();return{x:r.left+h.x,y:r.top+h.y,dx:h.dx,dy:h.dy};});
  await page.mouse.move(handle.x,handle.y);await page.mouse.down();await page.mouse.move(handle.x+handle.dx*35,handle.y+handle.dy*35,{steps:4});assert.notDeepEqual((await exported()).objects[0].transform,beforeCancel.objects[0].transform);
  await page.keyboard.press('Escape');await page.mouse.up();assert.deepEqual(documentState(await exported()),documentState(beforeCancel));assert.equal(await page.evaluate(()=>__brush().undo),history);
  results.push('Esc cancels an in-progress gizmo transform without changing history or pose');

  await rotate(45);await move([8,0,0]);await page.locator('#focusObject').click();
  await page.locator('#toolCursor').click();const cursorHit=await projected([10.5,10.5,10.5]);await page.mouse.click(cursorHit.x,cursorHit.y);
  object=(await exported()).objects[0];near((await exported()).editor.cursor,M.point(object.transform.matrix,[cursorHit.hit.x+0.5,cursorHit.hit.y+0.5,cursorHit.hit.z+0.5]));
  const faceNormals=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const facePoint=M.point(object.transform.matrix,[cursorHit.hit.x+0.5,cursorHit.hit.y+0.5,cursorHit.hit.z+0.5].map((n,i)=>n+faceNormals[cursorHit.hit.face][i]*0.5));
  await page.locator('#cursorSnap').selectOption('face');await page.mouse.click(cursorHit.x,cursorHit.y);near((await exported()).editor.cursor,facePoint);
  await page.locator('#cursorSnap').selectOption('grid');await page.mouse.click(cursorHit.x,cursorHit.y);near((await exported()).editor.cursor,facePoint.map(Math.round));
  await page.keyboard.press('Escape');assert.equal(await page.locator('#modelCanvas').evaluate(c=>c._getState().tool),'select');
  const beforeEdit=await exported();await page.locator('[data-mode="edit"]').click();assert.equal(await page.locator('#originToCursor').isDisabled(),true);
  await page.locator('#brushSize').focus();await page.keyboard.press('Home');if(await page.locator('.area-brush input[type="checkbox"]').first().isChecked())await page.locator('.area-brush label.check').first().click();
  await page.locator('[title="仅上色"]').click();await page.locator('.swatch[data-idx="120"]').click();const paintHit=await projected([10.5,10.5,10.5]);await page.mouse.click(paintHit.x,paintHit.y);
  const edited=await exported();assert.notDeepEqual(cells(edited.objects[0]),cells(beforeEdit.objects[0]));assert.deepEqual(edited.objects[0].transform,beforeEdit.objects[0].transform);
  await page.locator('#undoBtn').click();assert.deepEqual(cells((await exported()).objects[0]),cells(beforeEdit.objects[0]));
  results.push('Mouse cursor placement and brush editing map transformed screen hits back to the correct local voxel');

  await page.locator('[data-mode="object"]').click();await cursor([7,8,9]);await page.locator('#addObjBtn').click();const added=(await exported()).objects.at(-1);near(worldOrigin(added),[7,8,9]);assert.deepEqual(added.bounds,{min:[0,0,0],max:[40,40,40]});
  await rotate(37);await page.locator('#focusObject').click();await page.locator('[data-mode="edit"]').click();await page.locator('[title="增加体素"]').click();
  const wall=await page.locator('#modelCanvas').evaluate(c=>{const r=c.getBoundingClientRect(),px=c.clientWidth/2,py=c.clientHeight/2;return{x:r.left+px,y:r.top+py,hit:c._pickBoxWall(px,py)};});assert.ok(wall.hit);await page.mouse.click(wall.x,wall.y);
  const drawn=(await exported()).objects.at(-1);assert.equal(drawn.sections[0].voxelCount,1);
  await page.locator('#undoBtn').click();await page.locator('[data-mode="object"]').click();await page.locator('#undoBtn').click();await page.locator('#undoBtn').click();assert.equal((await exported()).objects.length,1);
  await page.locator('#redoBtn').click();near(worldOrigin((await exported()).objects.at(-1)),[7,8,9]);
  results.push('New objects start at the cursor, allow painting inside a transformed empty box and support undo/redo');

  await page.locator('[data-obj="turret"]').click();await page.keyboard.press('Shift+d');const beforeCopyMove=await exported(),copy=beforeCopyMove.objects.at(-1);await move([2,0,0]);const afterCopyMove=await exported();assert.deepEqual(afterCopyMove.objects.at(-1),copy);assert.notDeepEqual(afterCopyMove.objects[0].transform,beforeCopyMove.objects[0].transform);
  results.push('Duplicated objects keep independent origins and transforms');

  await page.locator('[data-obj="'+copy.id+'"]').click({modifiers:['Shift']});await page.locator('#pivotMode').selectOption('selection');
  const groupBefore=await exported(),selected=[groupBefore.objects[0],groupBefore.objects.at(-1)];
  const boxes=selected.map(o=>M.bounds(o.transform.matrix,{mn:o.bounds.min,mx:o.bounds.max}));
  const groupPivot=[0,1,2].map(i=>(Math.min(...boxes.map(b=>b.mn[i]))+Math.max(...boxes.map(b=>b.mx[i])))/2);
  await rotate(90);const groupAfter=await exported();
  for(const prior of selected){const after=groupAfter.objects.find(o=>o.id===prior.id);near(after.transform.matrix,M.multiply(M.around(M.rotation([0,0,1],90),groupPivot),prior.transform.matrix));assert.deepEqual(cells(after),cells(prior));}
  await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,groupBefore.objects);
  results.push('Multi-selection rotation uses the selected group center and restores every object on undo');

  await page.locator('[data-obj="turret"]').click();await page.locator('#pivotMode').selectOption('origin');await page.locator('#focusObject').click();await page.locator('#toolMove').click();
  const beforePlane=(await exported()).objects[0];
  const plane=await page.locator('#modelCanvas').evaluate(c=>{const h=c._gizmo.hits.find(h=>h.kind==='movePlane'&&h.plane[0]===1&&h.plane[1]===2),r=c.getBoundingClientRect();return{x:r.left+h.x,y:r.top+h.y};});
  await page.mouse.move(plane.x,plane.y);await page.mouse.down();await page.mouse.move(plane.x+35,plane.y-20,{steps:5});await page.mouse.up();
  const afterPlane=(await exported()).objects[0];near([worldOrigin(afterPlane)[0]],[worldOrigin(beforePlane)[0]]);assert.notDeepEqual(afterPlane.transform,beforePlane.transform);assert.deepEqual(cells(afterPlane),cells(beforePlane));
  await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects[0],beforePlane);
  results.push('The YZ plane handle moves in its displayed plane without changing X or voxel geometry');

  const beforeBad=await exported(),bad=structuredClone(beforeBad);bad.objects[0].transform.matrix=M.scaling([0,1,1]);await page.locator('#vexFile').setInputFiles({name:'singular.vex',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bad))});await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('打开失败'));assert.deepEqual(documentState(await exported()),documentState(beforeBad));
  results.push('Invalid object transforms are rejected without changing the open document');
  await page.locator('#focusObject').click();await page.screenshot({path:path.join(output,'origin-workflow.png'),fullPage:true});
  await page.setViewportSize({width:1366,height:768});await page.locator('#scaleFactor').scrollIntoViewIfNeeded();assert.equal(await page.locator('#scaleForm button').isVisible(),true);
  await page.screenshot({path:path.join(output,'origin-1366.png'),fullPage:true});assert.deepEqual(errors,[]);
 }finally{await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(output,'origin-results.json'),JSON.stringify({results,errors},null,2));}
 console.log(JSON.stringify({passed:results,errors,output},null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
