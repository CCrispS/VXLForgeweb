const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(process.env.VXL_ROOT||path.join(__dirname,'..'));
const output=process.env.VXL_TEST_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'vxl-console-'));fs.mkdirSync(output,{recursive:true});
const results=[],errors=[];
const server=http.createServer((req,res)=>{const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}try{res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
function block(cells){const b=Buffer.alloc(4+5*cells.length);b.writeUInt32LE(cells.length);cells.forEach((c,i)=>c.forEach((n,j)=>b[4+5*i+j]=n));return b.toString('base64');}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin=process.env.VXL_TEST_FILE?pathToFileURL(root).href:'http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.BROWSER_EXE?{executablePath:process.env.BROWSER_EXE}:{})});
 try{
  const page=await browser.newPage({viewport:{width:1600,height:1000},acceptDownloads:true});page.setDefaultTimeout(10000);page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.route(/^https?:\/\//,r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const exported=()=>page.evaluate(()=>VF.exportVex());
  const tab=name=>page.locator('[data-console-tab="'+name+'"]').click();
  async function command(text){await tab('commands');await page.locator('#consoleCommand').fill(text);await page.locator('#consoleCommandForm button').click();await page.waitForTimeout(35);}
  await page.goto(origin+'/ui/model.html');await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));
  const baseline=await exported();assert.ok((await page.locator('#consoleLogs').textContent()).includes('2855 体素'));assert.ok(!(await page.locator('#consoleLogs').textContent()).includes('已加载 6 个插件'));assert.equal(await page.locator('#consoleIssueCount').textContent(),'0');
  results.push('Startup reports actual project data without fake plugin, HVA or VPL logs');
  const credits=page.locator('#consoleLogs .log-line').filter({hasText:'[credits]'});
  assert.equal(await credits.count(),1);const creditText=await credits.textContent();
  for(const name of ['ccs (VXL Forge)','musedash188','脆鲨','ThomasSneddon/vxl-renderer','Blender','MagicaVoxel','CC BY-NC-SA 4.0','https://github.com/CCrispS/VXLForgeweb'])assert.ok(creditText.includes(name));
  await page.evaluate(()=>{document.dispatchEvent(new Event('vf:repaint'));document.dispatchEvent(new Event('vf:repaint'));});assert.equal(await credits.count(),1);
  await page.reload();await page.waitForFunction(()=>document.documentElement.classList.contains('ready'));assert.equal(await credits.count(),1);
  const creditDownload=page.waitForEvent('download');await page.locator('#consoleDownload').click();const creditLog=await creditDownload;await creditLog.saveAs(path.join(output,'startup-credits.log'));assert.ok(fs.readFileSync(path.join(output,'startup-credits.log'),'utf8').includes('ccs (VXL Forge)'));
  results.push('Credits contain confirmed attribution once per load, survive log export and do not repeat on repaint');
  await tab('issues');assert.ok(await page.locator('#consoleIssues').isVisible());assert.ok(!(await page.locator('#consoleLogs').isVisible()));await page.locator('#consoleCheck').click();await page.waitForTimeout(35);assert.equal(await page.locator('#consoleIssueCount').textContent(),'0');assert.deepEqual((await exported()).objects,baseline.objects);
  results.push('Tabs switch real panes; project check is read-only and demo model is valid');
  await command('help');assert.ok((await page.locator('#consoleCommandResult').textContent()).includes('undo'));await command('status');assert.ok((await page.locator('#consoleCommandResult').textContent()).includes('2855'));await page.locator('#consoleCommand').focus();await page.keyboard.press('ArrowUp');assert.equal(await page.locator('#consoleCommand').inputValue(),'status');await page.keyboard.press('ArrowUp');assert.equal(await page.locator('#consoleCommand').inputValue(),'help');await page.keyboard.press('ArrowDown');assert.equal(await page.locator('#consoleCommand').inputValue(),'status');
  results.push('Help, status, command feedback and input history work');
  await page.locator('#moveX').fill('3');await page.locator('#moveForm button[type="submit"]').click();const moved=await exported();assert.notDeepEqual(moved.objects,baseline.objects);await command('undo');assert.deepEqual((await exported()).objects,baseline.objects);await command('redo');assert.deepEqual((await exported()).objects,moved.objects);await tab('logs');assert.ok((await page.locator('#consoleLogs').textContent()).includes('精确移动物体'));
  results.push('UI edits produce actual history logs; console undo/redo use the same model commands');
  await command('<img src=x onerror=alert(1)>');assert.ok((await page.locator('#consoleCommandResult').textContent()).includes('未知命令'));assert.equal(await page.locator('[data-region="M-CONSOLE"] img').count(),0);await command('undo extra');assert.ok((await page.locator('#consoleCommandResult').textContent()).includes('不接受参数'));assert.deepEqual((await exported()).objects,moved.objects);
  await command('copy');assert.ok((await page.locator('#consoleCommandResult').textContent()).includes('不可用'));
  results.push('Unknown commands, arguments and unavailable edits are rejected without executing code or changing the model');
  const doc=structuredClone(baseline),o=doc.objects[0];o.id='console-fixture';o.transform={matrix:[1,0,0,0,0,1,0,0,0,0,1,0]};o.bounds={min:[0,0,0],max:[40,40,40]};o.sections=[{...o.sections[0],kind:'hull',bounds:o.bounds,size:[40,40,40],voxelCount:1,voxels:block([[10,10,10,54,255]])}];doc.objects=[o];doc.integrity={objectCount:1,sectionCount:1,voxelCount:1};
  async function open(value,name){await page.locator('#vexFile').setInputFiles({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))});await page.waitForFunction(n=>document.querySelector('#docName').textContent===n,name);}
  await open(doc,'console.vex');await page.locator('[data-mode="edit"]').click();await page.locator('#toolVoxelSelect').click();
  const point=await page.locator('#modelCanvas').evaluate(c=>{const s=c._getState();s.cam='ortho';s.yaw=0;s.pitch=Math.PI/2;s.eye=null;document.dispatchEvent(new Event('vf:repaint'));const p=c._project([10.5,10.5,11]),r=c.getBoundingClientRect();return {x:r.left+p[0],y:r.top+p[1]};});await page.mouse.click(point.x,point.y);
  await command('copy');await command('paste');const pasted=await exported();assert.equal(pasted.integrity.voxelCount,2);await command('undo');assert.equal((await exported()).integrity.voxelCount,1);await command('redo');assert.equal((await exported()).integrity.voxelCount,2);await command('delete');assert.equal((await exported()).integrity.voxelCount,1);await command('undo');assert.equal((await exported()).integrity.voxelCount,2);
  results.push('Copy, paste, delete and history commands perform real selection edits');
  await open(doc,'diagnostic-fixture.vex');
  // Fault injection only: malformed files are normally rejected before reaching the scene.
  await page.locator('#modelCanvas').evaluate(c=>{const o=c._getScene().objects[0];o.voxels.push({...o.voxels[0]});});
  await page.locator('#consoleCheck').click();await page.waitForTimeout(35);assert.equal(await page.locator('#consoleIssueCount').textContent(),'1');assert.ok((await page.locator('#consoleIssues').textContent()).includes('重复'));await page.locator('#consoleIssues button').click();assert.ok((await page.locator('#modelCanvas').evaluate(c=>c._getVoxelSelection())).length>0);
  await open(doc,'fixed.vex');await page.waitForTimeout(35);assert.equal(await page.locator('#consoleIssueCount').textContent(),'0');
  results.push('Validation detects an injected duplicate, locates its model selection and invalidates stale results after changes');
  await page.locator('#vexFile').setInputFiles({name:'broken.vex',mimeType:'application/json',buffer:Buffer.from('{bad')});await page.waitForTimeout(80);await tab('issues');assert.ok(Number(await page.locator('#consoleIssueCount').textContent())>=1);assert.ok((await page.locator('#consoleIssues').textContent()).includes('打开失败'));
  await tab('logs');await page.locator('#consoleLevel').selectOption('error');assert.ok((await page.locator('#consoleLogs').textContent()).includes('打开失败'));await page.locator('#consoleSearch').fill('不存在的关键词');await page.waitForTimeout(35);assert.equal(await page.locator('#consoleLogs .log-line').count(),0);await page.locator('#consoleSearch').fill('');await page.locator('#consoleLevel').selectOption('all');
  results.push('Real file-open errors appear in issues and logs; level/text filtering works');
  const logDownload=page.waitForEvent('download');await page.locator('#consoleDownload').click();const download=await logDownload;await download.saveAs(path.join(output,'console.log'));assert.ok(fs.readFileSync(path.join(output,'console.log'),'utf8').includes('打开失败'));
  const modelDownload=page.waitForEvent('download');await command('export');const model=await modelDownload;await model.saveAs(path.join(output,'console-export.vex'));assert.equal(JSON.parse(fs.readFileSync(path.join(output,'console-export.vex'),'utf8')).integrity.voxelCount,1);
  results.push('Log export and console VEX export download actual contents');
  await page.evaluate(()=>{window.dispatchEvent(new ErrorEvent('error',{message:'console-test-runtime'}));window.dispatchEvent(new PromiseRejectionEvent('unhandledrejection',{promise:Promise.resolve(),reason:new Error('console-test-promise')}));});await page.waitForTimeout(35);await tab('issues');assert.ok((await page.locator('#consoleIssues').textContent()).includes('console-test-runtime'));assert.ok((await page.locator('#consoleIssues').textContent()).includes('console-test-promise'));await page.locator('#consoleClear').click();await page.waitForTimeout(35);assert.equal(await page.locator('#consoleIssueCount').textContent(),'0');
  results.push('Runtime and unhandled-rejection diagnostics are recorded and clearable');
  await page.evaluate(()=>{for(let i=0;i<520;i++)VFConsole.log('info','test','bounded-'+i);});await page.waitForTimeout(80);await tab('logs');assert.equal(await page.locator('#consoleLogs .log-line').count(),500);assert.ok(!(await page.locator('#consoleLogs').textContent()).includes('bounded-0\n'));await page.keyboard.press('Control+k');assert.ok(await page.locator('#consoleCommand').evaluate(e=>document.activeElement===e));assert.deepEqual(errors,[]);
  results.push('Logs are bounded to 500 entries; Ctrl+K focuses commands without model changes');
  await page.screenshot({path:path.join(output,'console-ui.png')});
 }finally{await browser.close();await new Promise(r=>server.close(r));fs.writeFileSync(path.join(output,'console-results.json'),JSON.stringify({results,errors},null,2));}
 console.log(JSON.stringify({passed:results.length,results,errors,output},null,2));
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
