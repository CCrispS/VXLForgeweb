// Compare rendered faces/pixels with independent ray-box intersections.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const M=require('../ui/transform-math.js');
const root=path.resolve(process.env.VXL_ROOT||path.join(__dirname,'..'));
const output=process.env.VXL_TEST_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'vxl-render-'));
fs.mkdirSync(output,{recursive:true});
const results=[],failures=[],errors=[],measurements=[];
const server=http.createServer((req,res)=>{
 const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
const voxel=(x,y,z,part='hull',obj='fixture')=>({x,y,z,part,obj,c:'#'+((x*7919+y*3571+z*1973+0x336699)&0xffffff).toString(16).padStart(6,'0')});
const cube=(n)=>Array.from({length:n**3},(_,i)=>voxel(16+i%n,16+Math.floor(i/n)%n,16+Math.floor(i/n/n)));
function block(cells){const b=Buffer.alloc(4+5*cells.length);b.writeUInt32LE(cells.length);cells.forEach((v,i)=>[v.x,v.y,v.z,54,255].forEach((n,j)=>b[4+5*i+j]=n));return b.toString('base64');}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin=process.env.VXL_TEST_FILE?pathToFileURL(root).href:'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{})});
 const context=await browser.newContext({viewport:{width:1800,height:1100}});
 await context.route(/^https?:\/\//,r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
 async function check(name,fn){try{await fn();results.push(name);}catch(e){failures.push({name,error:e.message});}}
 const exported=()=>page.evaluate(()=>VF.exportVex());
 async function surfaceFaces(voxels,options={}){
  return page.evaluate(({voxels,options})=>{
   const seen=new Map();
   for(const n of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
    const faces=[];VF.drawModel(window.renderCanvas,{voxels,faces,edges:false,cam:'ortho',center:[17,17,17],fitBox:{mn:[0,0,0],mx:[40,40,40]},yaw:Math.PI/4-Math.atan2(n[1],n[0]),pitch:Math.asin(n[2]),...options});
    for(const f of faces)seen.set(JSON.stringify([f.obj,f.part,f.x,f.y,f.z,f.face]),{obj:f.obj,part:f.part,x:f.x,y:f.y,z:f.z,face:f.face});
   }
   return [...seen.values()];
  },{voxels,options});
 }
 async function sweep(voxels,views,options={}){
  const data=await page.evaluate(({voxels,views,options})=>{
   const canvas=window.renderCanvas,M=VFTransform;
   const objects=document.querySelector('#modelCanvas')._getScene().objects;
   const groups=new Map();
   for(const v of voxels){if(!groups.has(v.obj)){const o=objects.find(o=>o.id===v.obj);groups.set(v.obj,{matrix:o?.transform?.matrix||M.identity(),cells:[]});}groups.get(v.obj).cells.push(v);}
   for(const g of groups.values())g.inverse=M.inverse(g.matrix);
   let covered=0,pixelSamples=0;const mismatches=[],pixelErrors=[];
   const inside=(p,poly)=>{let sign=0;for(let i=0;i<4;i++){const a=poly[i],b=poly[(i+1)%4],cr=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);if(Math.abs(cr)<1e-9)continue;const s=Math.sign(cr);if(sign&&s!==sign)return false;sign=s;}return !!sign;};
   for(const view of views){
    const faces=[],opts={voxels,faces,edges:false,mode:'flat',cam:'persp',focal:58,center:[21.5,20,8],dist:75,yaw:0,pitch:14*Math.PI/180,...options,...view};
    VF.drawModel(canvas,opts);
    const rect=canvas.getBoundingClientRect(),focal=Math.min(rect.width,rect.height)*opts.focal/24,cam=canvas._cam;
    const a=Math.PI/4-opts.yaw,ce=Math.cos(opts.pitch),se=Math.sin(opts.pitch);
    const direction=[Math.cos(a)*ce,Math.sin(a)*ce,se],right=[Math.sin(a),-Math.cos(a),0],up=[Math.cos(a)*se,Math.sin(a)*se,-ce];
    const scale=cam.scale*Math.sqrt(2)*Math.cos(Math.PI/6),perspective=opts.cam==='persp'||opts.cam==='free';
    const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data,dpr=canvas.width/rect.width;
    for(let px=10.5;px<rect.width-10;px+=16)for(let py=10.5;py<rect.height-10;py+=16){
     const ray=perspective?direction.map((n,i)=>-n+right[i]*(px-cam.cx)/focal+up[i]*(py-cam.cy)/focal):direction.map(n=>-n);
     const eye=perspective?canvas._eye:direction.map((n,i)=>opts.center[i]+n*10000+right[i]*(px-cam.cx)/scale+up[i]*(py-cam.cy)/scale);
     let best=null;
     for(const g of groups.values()){
      const e=M.point(g.inverse,eye),d=M.vector(g.inverse,ray);
      for(const v of g.cells){let near=-Infinity,far=Infinity,axis=-1,valid=true;const cell=[v.x,v.y,v.z];
       for(let i=0;i<3;i++){
        if(Math.abs(d[i])<1e-12){if(e[i]<cell[i]||e[i]>cell[i]+1){valid=false;break;}continue;}
        const t0=(cell[i]-e[i])/d[i],t1=(cell[i]+1-e[i])/d[i],t=Math.min(t0,t1);
        if(t>near){near=t;axis=i;}far=Math.min(far,Math.max(t0,t1));
       }
       if(valid&&near<=far&&near>0&&(!best||near<best.t-1e-8))best={v,t:near,axis,face:2*axis+(d[axis]>0?1:0),point:e.map((n,i)=>n+near*d[i]),matrix:g.matrix};
      }
     }
     if(!best)continue;
     const cell=[best.v.x,best.v.y,best.v.z];
     if(best.point.some((n,i)=>i!==best.axis&&Math.min(n-cell[i],cell[i]+1-n)<.08))continue;
     covered++;
     const hitIndex=faces.findLastIndex(f=>inside([px,py],f.poly)),hit=faces[hitIndex];
     if(!hit||['x','y','z','obj','part'].some(k=>hit[k]!==best.v[k])||hit.face!==best.face){
      if(mismatches.length<20)mismatches.push({view,px,py,expected:{...best.v,face:best.face},hit});continue;
     }
     const margin=Math.min(...hit.poly.map((p,i)=>{const q=hit.poly[(i+1)%4];return Math.abs((q[0]-p[0])*(py-p[1])-(q[1]-p[1])*(px-p[0]))/Math.hypot(q[0]-p[0],q[1]-p[1]);}));
     if(margin<1.5)continue;
     // A nearer silhouette can cross part of this pixel without covering its center.
     // Exclude its antialiasing fringe from exact flat-color comparisons.
     if(faces.slice(hitIndex+1).some(f=>f.poly.some((p,i)=>{const q=f.poly[(i+1)%4],dx=q[0]-p[0],dy=q[1]-p[1],t=Math.max(0,Math.min(1,((px-p[0])*dx+(py-p[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(px-p[0]-t*dx,py-p[1]-t*dy)<1.5;})))continue;
     pixelSamples++;const offset=4*(Math.floor(py*dpr)*canvas.width+Math.floor(px*dpr)),actual=[...pixels.slice(offset,offset+4)],expected=best.v.c.match(/[0-9a-f]{2}/gi).map(n=>parseInt(n,16));
     if(actual[3]!==255||expected.some((n,i)=>Math.abs(actual[i]-n)>2))if(pixelErrors.length<20)pixelErrors.push({px,py,actual,expected,view});
    }
   }
   return {views:views.length,covered,pixelSamples,mismatches,pixelErrors};
  },{voxels,views,options});
  measurements.push(data);assert.ok(data.covered>0,'ray samples must cover the model');assert.ok(data.pixelSamples>0,'interior raster samples must exist');assert.deepEqual(data.mismatches,[]);assert.deepEqual(data.pixelErrors,[]);return data;
 }
 try{
  await page.goto(origin+'/ui/model.html');await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));
  await page.evaluate(()=>{window.renderCanvas=document.createElement('canvas');renderCanvas.style.cssText='position:fixed;left:-2000px;top:0;width:960px;height:720px';document.body.append(renderCanvas);});
  const baseline=await exported(),tank=await page.locator('#modelCanvas').evaluate(c=>c._getScene().objects[0].voxels);
  await check('Single cube retains all six external faces',async()=>assert.equal((await surfaceFaces(cube(1))).length,6));
  await check('Adjacent cubes remove both shared faces on every axis',async()=>{
   for(let axis=0;axis<3;axis++){const p=[16,16,16];p[axis]++;assert.equal((await surfaceFaces([voxel(16,16,16),voxel(...p)])).length,10);}
  });
  await check('Solid blocks retain only their shell: 2x2x2 = 24, 3x3x3 = 54 faces',async()=>{
   assert.equal((await surfaceFaces(cube(2))).length,24);assert.equal((await surfaceFaces(cube(3))).length,54);
  });
  await check('Deleting a voxel exposes its neighbors immediately; cavities remain drawable',async()=>{
   assert.equal((await surfaceFaces(cube(3).filter(v=>v.x!==17||v.y!==17||v.z!==17))).length,60);
   const pair=[voxel(16,16,16),voxel(17,16,16)];await surfaceFaces(pair);assert.equal((await surfaceFaces(pair.slice(0,1))).length,6);
  });
  await check('Gaps and edge-only contact do not remove faces',async()=>{
   assert.equal((await surfaceFaces([voxel(16,16,16),voxel(18,16,16)])).length,12);
   assert.equal((await surfaceFaces([voxel(16,16,16),voxel(17,17,16)])).length,12);
  });
  await check('Separate objects never occlude each other by local coordinate alone',async()=>assert.equal((await surfaceFaces([voxel(16,16,16),voxel(17,16,16,'hull','another')])).length,12));
  await check('Static sections share a grid; independently animated parts retain exposed faces',async()=>{
   const pair=[voxel(16,16,16),voxel(17,16,16,'turret')];assert.equal((await surfaceFaces(pair)).length,10);
   assert.equal((await surfaceFaces(pair,{pose:{turret:.6,barrel:.2}})).length,12);
   assert.equal((await surfaceFaces([voxel(16,16,16),voxel(17,16,16)],{pose:{turret:.6,barrel:.2}})).length,10);
  });
  await check('Grazing orthographic views keep visible faces on all six sides',async()=>{
   const found=await page.evaluate(()=>{
    return [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map((n,f)=>{
     const direction=n.map(v=>v*.01);direction[(Math.floor(f/2)+1)%3]=Math.sqrt(1-.01**2);const faces=[];
     VF.drawModel(renderCanvas,{voxels:[{x:16,y:16,z:16,c:'#aabbcc',obj:'fixture',part:'hull'}],faces,edges:false,cam:'ortho',center:[16.5,16.5,16.5],yaw:Math.PI/4-Math.atan2(direction[1],direction[0]),pitch:Math.asin(direction[2])});return faces.some(q=>q.face===f);
    });
   });assert.deepEqual(found,Array(6).fill(true));
  });
  await check('Perspective culling uses the face plane, not the center of the cube',async()=>{
   const faces=await page.evaluate(()=>{const faces=[];VF.drawModel(renderCanvas,{voxels:[{x:16,y:16,z:16,c:'#aabbcc',obj:'fixture',part:'hull'}],faces,edges:false,cam:'persp',eye:[30,16.75,16.5],center:[16.5,16.5,16.5],yaw:Math.PI/4,pitch:0});return faces.map(f=>f.face);});assert.deepEqual(faces,[0]);
  });
  await check('Tank tread sweep: 49 neighboring perspective views agree with ray hits and raster colors',async()=>{
   await sweep(tank,Array.from({length:49},(_,i)=>({yaw:(-710+2*i)*Math.PI/180})));assert.deepEqual((await exported()).objects,baseline.objects);
  });
  await check('Tank orthographic and free-camera projections agree with ray hits',async()=>{
   await sweep(tank,[{yaw:-.5,pitch:.3},{yaw:2,pitch:-.2}],{cam:'ortho'});
   await sweep(tank,[{yaw:-676*Math.PI/180}],{cam:'free'});
  });
  await check('Actual editor picking reaches the tread exterior at the formerly broken angles',async()=>{
   const hits=await page.locator('#modelCanvas').evaluate(c=>{
    const state=c._getState();state.mode='edit';state.cam='persp';state.pitch=14*Math.PI/180;state.dist=75;state.eye=null;state.pivot=[21.5,20,8];
    return [[-676,248,672,34,27,3],[-674,752,700,34,12,2]].map(([yaw,px,py,...expected])=>{state.yaw=yaw*Math.PI/180;document.dispatchEvent(new Event('vf:repaint'));const h=c._pickAny(px,py);return {expected,actual:h&&[h.x,h.y,h.z],face:h?.face};});
   });for(const h of hits){assert.deepEqual(h.actual,h.expected);assert.equal(h.face,0);}
   await page.locator('#modelCanvas').screenshot({path:path.join(output,'tread-fixed.png')});
  });
  await check('Rotated and nonuniformly scaled objects retain their exterior and correct occlusion',async()=>{
   const voxels=cube(3),matrix=M.multiply(M.translation([3,-8,2]),M.multiply(M.rotation([1,2,3],37),M.scaling([1.5,.75,2])));
   const doc=structuredClone(baseline),o=doc.objects[0];o.id='fixture';o.bounds={min:[0,0,0],max:[40,40,40]};o.transform={matrix};o.sections=[{...o.sections[0],kind:'hull',bounds:o.bounds,size:[40,40,40],voxels:block(voxels),voxelCount:voxels.length}];doc.objects=[o];doc.integrity={objectCount:1,sectionCount:1,voxelCount:voxels.length};
   await page.locator('#vexFile').setInputFiles({name:'render-transformed.vex',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await page.waitForFunction(()=>document.querySelector('#docName').textContent==='render-transformed.vex');
   assert.equal((await surfaceFaces(voxels)).length,54);
   await sweep(voxels,Array.from({length:8},(_,i)=>({yaw:i*Math.PI/4})),{center:M.point(matrix,[17.5,17.5,17.5]),dist:35});
  });
  await check('Real removal and undo expose and hide the shared face without losing voxel data',async()=>{
   const voxels=[voxel(16,16,16),voxel(17,16,16)],doc=structuredClone(baseline),o=doc.objects[0];o.id='fixture';o.bounds={min:[0,0,0],max:[40,40,40]};o.transform={matrix:M.identity()};o.sections=[{...o.sections[0],kind:'hull',bounds:o.bounds,size:[40,40,40],voxels:block(voxels),voxelCount:2}];doc.objects=[o];doc.integrity={objectCount:1,sectionCount:1,voxelCount:2};
   await page.locator('#vexFile').setInputFiles({name:'render-removal.vex',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await page.waitForFunction(()=>document.querySelector('#docName').textContent==='render-removal.vex');
   await page.locator('[data-mode="edit"]').click();await page.locator('[title="移除体素"]').click();await page.locator('#brushSize').focus();await page.keyboard.press('Home');
   for(let i=0;i<3;i++){const b=page.locator('#symSeg button').nth(i);if(await b.evaluate(e=>e.classList.contains('on')))await b.click();}
   await page.locator('#axisSeg button').filter({hasText:'自由'}).click();const before=await exported();
   const p=await page.locator('#modelCanvas').evaluate(c=>{const s=c._getState();s.cam='persp';s.eye=null;s.yaw=Math.PI/4;s.pitch=0;s.pivot=[17,16.5,16.5];s.dist=45;document.dispatchEvent(new Event('vf:repaint'));const p=c._project([18,16.5,16.5]),r=c.getBoundingClientRect();return {x:r.left+p[0],y:r.top+p[1]};});
   await page.mouse.click(p.x,p.y);
   const hit=await page.locator('#modelCanvas').evaluate(c=>{document.dispatchEvent(new Event('vf:repaint'));const p=c._project([17,16.5,16.5]),hit=c._pickAny(...p);return {hit,count:c._getScene().objects[0].voxels.length};});
   assert.equal(hit.count,1);assert.deepEqual([hit.hit.x,hit.hit.y,hit.hit.z,hit.hit.face],[16,16,16,0]);
   await page.locator('#undoBtn').click();assert.deepEqual((await exported()).objects,before.objects);
  });
  await check('A hidden transformed object cannot suppress faces of a visible object',async()=>{
   const doc=structuredClone(baseline),o=doc.objects[0];o.id='fixture';o.bounds={min:[0,0,0],max:[40,40,40]};o.transform={matrix:M.identity()};o.sections=[{...o.sections[0],kind:'hull',bounds:o.bounds,size:[40,40,40],voxels:block([voxel(16,16,16)]),voxelCount:1}];
   const hidden=structuredClone(o);hidden.id='hidden';hidden.visible=false;hidden.transform={matrix:M.translation([10,0,0])};hidden.sections[0].voxels=block([voxel(17,16,16)]);doc.objects=[o,hidden];doc.integrity={objectCount:2,sectionCount:2,voxelCount:2};
   await page.locator('#vexFile').setInputFiles({name:'render-hidden.vex',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(doc))});await page.waitForFunction(()=>document.querySelector('#docName').textContent==='render-hidden.vex');
   const faces=await surfaceFaces([voxel(16,16,16),voxel(17,16,16,'hull','hidden')]);assert.equal(faces.length,6);assert.ok(faces.every(f=>f.obj==='fixture'));
  });
  assert.deepEqual(errors,[]);
 }finally{
  await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(output,'render-results.json'),JSON.stringify({results,failures,errors,measurements},null,2));
 }
 console.log(JSON.stringify({passed:results.length,failures,errors,measurements:measurements.map(({mismatches,pixelErrors,...s})=>({...s,mismatches:mismatches.length,pixelErrors:pixelErrors.length})),output},null,2));assert.equal(failures.length,0,'Rendering regressions must pass');
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
