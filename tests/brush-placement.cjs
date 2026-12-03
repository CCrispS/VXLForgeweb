// Real pointer input: face-adjacent placement must work on every local face/axis.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const M=require('../ui/transform-math.js');
const root=path.resolve(process.env.VXL_ROOT||path.join(__dirname,'..'));
const output=process.env.VXL_TEST_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'vxl-placement-'));
fs.mkdirSync(output,{recursive:true});
const results=[],failures=[],errors=[];
const normals=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
const faceNames=['+X','-X','+Y','-Y','+Z','-Z'];
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
function block(cells){const b=Buffer.alloc(4+5*cells.length);b.writeUInt32LE(cells.length);cells.forEach((c,i)=>c.forEach((n,j)=>b[4+5*i+j]=n));return b.toString('base64');}
function cells(doc){return doc.objects[0].sections.flatMap(s=>{const b=Buffer.from(s.voxels,'base64');return Array.from({length:b.readUInt32LE()},(_,i)=>[...b.subarray(4+5*i,9+5*i)]);});}
const sorted=list=>list.map(c=>JSON.stringify(c)).sort();
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.VXL_TEST_FILE?pathToFileURL(root).href:'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{})});
 const ctx=await browser.newContext({viewport:{width:1600,height:1000},acceptDownloads:true});
 await ctx.route(/^https?:\/\//,r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await ctx.newPage();page.setDefaultTimeout(10000);
 page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 const exported=()=>page.evaluate(()=>VF.exportVex());
 let baseline,serial=0;
 function fixture(voxels=[[16,16,16,54,255]],matrix=M.identity(),bounds={min:[0,0,0],max:[40,40,40]}){
  const doc=structuredClone(baseline),o=structuredClone(doc.objects[0]);
  o.id='placement';o.bounds=bounds;o.origin=bounds.min.map((n,a)=>(n+bounds.max[a])/2);o.transform={matrix};
  o.sections=[{...o.sections[0],bounds,size:bounds.max.map((n,a)=>n-bounds.min[a]),voxelCount:voxels.length,voxels:block(voxels)}];
  doc.objects=[o];doc.integrity={objectCount:1,sectionCount:1,voxelCount:voxels.length};return doc;
 }
 async function open(doc){
  const name='placement-'+(++serial)+'.vex';
  await page.locator('#vexFile').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});
  await page.waitForFunction(n=>document.querySelector('#docName').textContent===n&&__brush().undo===0,name);
 }
 async function brush({axis='自由',shape='方块',mode='增加体素'}={}){
  await page.locator('[data-mode="edit"]').click();
  await page.locator('.shape-grid button').filter({hasText:shape}).click();
  await page.locator('[title="'+mode+'"]').click();
  await page.locator('#brushSize').focus();await page.keyboard.press('Home');
  for(let a=0;a<3;a++){const b=page.locator('#symSeg button').nth(a);if(await b.evaluate(e=>e.classList.contains('on')))await b.click();}
  await page.locator('#axisSeg button').filter({hasText:new RegExp('^'+axis+'$')}).click();
  await page.locator('.swatch[data-idx="90"]').click();
 }
 async function facePoint(position,face,aim=true){
  const matrix=(await exported()).objects[0].transform.matrix;
  const world=M.point(matrix,position.map((n,a)=>n+0.5+normals[face][a]*0.5));
  const normal=M.normal(matrix,normals[face]);
  return page.locator('#modelCanvas').evaluate((c,{world,normal,aim})=>{
   if(aim){const s=c._getState();s.eye=null;s.yaw=Math.PI/4-Math.atan2(normal[1],normal[0]);s.pitch=Math.max(-1.4,Math.min(1.4,Math.atan2(normal[2],Math.hypot(normal[0],normal[1]))));document.dispatchEvent(new Event('vf:repaint'));}
   const p=c._project(world),r=c.getBoundingClientRect();return{x:r.left+p[0],y:r.top+p[1],hit:c._pickAny(p[0],p[1])};
  },{world,normal,aim});
 }
 async function click(position,face,modifiers=[]){
  const p=await facePoint(position,face);
  assert.ok(p.hit&&!p.hit.wall,'visible voxel face');assert.equal(p.hit.obj,'placement');assert.equal(p.hit.face,face);
  for(const key of modifiers)await page.keyboard.down(key);
  try{await page.mouse.click(p.x,p.y);}finally{for(const key of modifiers)await page.keyboard.up(key);}
 }
 async function history(before,after){
  await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,before.objects);
  await page.locator('#redoBtn').click();assert.deepEqual((await exported()).objects,after.objects);
 }
 async function check(name,fn){try{await fn();results.push(name);}catch(e){failures.push({name,error:e.message});}}
 async function placement(face,options={},matrix=M.identity()){
  await open(fixture(undefined,matrix));await brush(options);const before=await exported();
  await click([16,16,16],face);const after=await exported(),list=cells(after);
  assert.deepEqual(sorted(list.map(c=>c.slice(0,4))),sorted([[16,16,16,54],[...normals[face].map(n=>16+n),90]]));
  assert.deepEqual(after.objects[0].transform,before.objects[0].transform);await history(before,after);
 }
 try{
  await page.goto(origin+'/ui/model.html');await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));baseline=await exported();
  for(const axis of ['自由','X','Y','Z'])for(let face=0;face<6;face++){
   await check('Size 1 box / '+axis+' / '+faceNames[face],()=>placement(face,{axis}));
  }
  // Keep collecting the full six-face/axis matrix when checking the unpatched PR.
  if(!process.env.VXL_PLACEMENT_MATRIX_ONLY){
   for(const shape of ['球体','线段','平面'])for(let face=0;face<6;face++){
    const axis=['Y','Z','X'][Math.floor(face/2)];
    await check('Size 1 '+shape+' / '+axis+' / '+faceNames[face],()=>placement(face,{shape,axis}));
   }
   const matrix=M.multiply(M.translation([-30,12,4]),M.multiply(M.rotation([1,2,3],37),M.scaling([1.5,0.75,2])));
   for(let face=0;face<6;face++)await check('Transformed object / '+faceNames[face],()=>placement(face,{axis:['Y','Z','X'][Math.floor(face/2)]},matrix));
   await check('Shift inversion and paint retain their own anchors',async()=>{
    await open(fixture());await brush({axis:'X',mode:'移除体素'});const before=await exported();await click([16,16,16],4,['Shift']);const added=await exported();
    assert.deepEqual(sorted(cells(added).map(c=>c.slice(0,4))),sorted([[16,16,16,54],[16,16,17,90]]));await history(before,added);
    await open(fixture());await brush({axis:'X'});const b=await exported();await click([16,16,16],4,['Shift']);const removed=await exported();assert.equal(cells(removed).length,0);await history(b,removed);
    await open(fixture());await brush({axis:'X',mode:'仅上色'});const p=await exported();await click([16,16,16],4);const painted=await exported();assert.deepEqual(cells(painted),[[16,16,16,90,255]]);await history(p,painted);
   });
   await check('Constrained line drag stays on the adjacent plane, preserving source colors',async()=>{
    await open(fixture([[16,16,16,54,255],[20,18,16,54,255]]));await brush({axis:'X',shape:'线段'});const before=await exported();
    const a=await facePoint([16,16,16],4),b=await facePoint([20,18,16],4,false);assert.equal(a.hit.face,4);assert.equal(b.hit.face,4);
    await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(b.x,b.y);await page.mouse.up();
    const after=await exported();assert.deepEqual(sorted(cells(after).map(c=>c.slice(0,4))),sorted([[16,16,16,54],[20,18,16,54],...Array.from({length:5},(_,i)=>[16+i,16,17,90])]));await history(before,after);
    const downloadEvent=page.waitForEvent('download');await page.locator('#exportBtn').click();const download=await downloadEvent,target=path.join(output,'constrained-line.vex');await download.saveAs(target);await open(JSON.parse(fs.readFileSync(target,'utf8')));assert.deepEqual((await exported()).objects,after.objects);
   });
   await check('Occupied constrained destination is skipped without repainting or a fallback neighbor',async()=>{
    await open(fixture([[16,16,16,54,255],[20,18,16,54,255],[20,16,17,54,255]]));await brush({axis:'X'});
    const a=await facePoint([16,16,16],4),b=await facePoint([20,18,16],4,false);
    await page.mouse.move(a.x,a.y);await page.mouse.down();const first=await exported();await page.mouse.move(b.x,b.y);await page.mouse.up();assert.deepEqual((await exported()).objects,first.objects);
   });
   await check('Box and byte-coordinate boundaries do not expand the object or add a different neighbor',async()=>{
    for(const position of [[39,16,16],[255,16,16]]){
     const bounds={min:[0,0,0],max:[position[0]===255?264:40,40,40]};
     await open(fixture([[...position,54,255]],M.identity(),bounds));await brush();const before=await exported();await click(position,0);assert.deepEqual((await exported()).objects,before.objects);assert.equal(await page.evaluate(()=>__brush().undo),0);
    }
   });
   await check('An empty box wall still starts inside the box',async()=>{
    await open(fixture([]));await brush({axis:'X'});const before=await exported();
    const p=await page.locator('#modelCanvas').evaluate(c=>{const s=c._getState();s.yaw=0;s.pitch=0.5;document.dispatchEvent(new Event('vf:repaint'));const q=c._project([20,20,20]),r=c.getBoundingClientRect();return{x:r.left+q[0],y:r.top+q[1],hit:c._pickAny(q[0],q[1])};});
    assert.ok(p.hit?.wall);await page.mouse.click(p.x,p.y);const after=await exported();assert.deepEqual(cells(after).map(c=>c.slice(0,4)),[[p.hit.x,p.hit.y,p.hit.z,90].map(n=>n||0)]);await history(before,after);
   });
  }
  assert.deepEqual(errors,[]);
 }finally{
  await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(output,'placement-results.json'),JSON.stringify({results,failures,errors},null,2));
 }
 console.log(JSON.stringify({passed:results.length,failures,errors,output},null,2));
 assert.equal(failures.length,0,'All brush placement cases must pass');
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
