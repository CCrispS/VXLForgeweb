/* Local editor console: bounded logs, diagnostics and explicit commands. */
(() => {
  'use strict';
  const panel=document.querySelector('[data-region="M-CONSOLE"]');if(!panel)return;
  // Single source for the startup credits; names follow LICENSE and Git attribution.
  const projectInfo={
    name:'VXL Forge',version:'开发版 2026.12.05',author:'ccs (VXL Forge)',
    contributors:['musedash188','脆鲨'],
    thanks:['ThomasSneddon/vxl-renderer（格式参考）','Blender（变换交互参考）','MagicaVoxel（体素编辑布局参考）'],
    repository:'https://github.com/CCrispS/VXLForgeweb',license:'CC BY-NC-SA 4.0 · 非商业 / 署名 / 相同方式共享；详见 LICENSE'
  };
  const $=s=>panel.querySelector(s),logs=[],runtimeIssues=[],history=[];
  let model=null,validationIssues=[],tab='logs',historyIndex=0,draft='',pending=false;
  const levels={info:'信息',warn:'警告',error:'错误'};
  const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(cls)el.className=cls;return el;};
  function render(){
    pending=false;
    const allIssues=[...runtimeIssues,...validationIssues];$('#consoleIssueCount').textContent=allIssues.length;
    $('#consoleContext').textContent=model?model.context():'编辑器启动中';
    $('#consoleCommandResult').textContent=logs.length?logs[logs.length-1].message:'';
    const list=$('#consoleLogs'),bottom=list.scrollHeight-list.scrollTop-list.clientHeight<24;
    const fragment=document.createDocumentFragment(),level=$('#consoleLevel').value,search=$('#consoleSearch').value.toLowerCase();
    for(const entry of logs){
      if(level!=='all'&&entry.level!==level||search&&!`${entry.tag} ${entry.message}`.toLowerCase().includes(search))continue;
      const row=node('div',undefined,'log-line '+({info:'',warn:'warn',error:'err'}[entry.level]));
      row.append(node('span',entry.time,'t'),node('span','['+entry.tag+']','tag'),node('span',entry.message,'msg'));fragment.append(row);
    }
    list.replaceChildren(fragment);if(bottom)list.scrollTop=list.scrollHeight;
    const issues=$('#consoleIssues');issues.replaceChildren();
    if(!allIssues.length)issues.append(node('div','暂无已记录问题。点击“检查工程”检查当前模型。','console-empty'));
    for(const issue of allIssues){
      const row=node('button',`[${levels[issue.level]}] ${issue.message}`,'console-issue '+issue.level);row.type='button';
      row.disabled=!issue.location;row.addEventListener('click',()=>model?.locate(issue.location));issues.append(row);
    }
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
  function log(level,tag,message){
    if(!Object.hasOwn(levels,level))level='info';
    const entry={level,tag:String(tag),message:String(message),time:new Date().toLocaleTimeString('zh-CN',{hour12:false})};
    logs.push(entry);if(logs.length>500)logs.shift();
    if(level==='error'&&tag!=='command'&&tag!=='check'){runtimeIssues.push(entry);if(runtimeIssues.length>100)runtimeIssues.shift();}
    schedule();return entry;
  }
  function runtime(message){log('error','runtime',message);}
  function show(name){tab=name;
    for(const button of panel.querySelectorAll('[data-console-tab]')){const active=button.dataset.consoleTab===name;button.classList.toggle('on',active);button.setAttribute('aria-selected',String(active));}
    for(const pane of panel.querySelectorAll('[data-console-pane]'))pane.hidden=pane.dataset.consolePane!==name;
    if(name==='commands')$('#consoleCommand').focus();schedule();
  }
  function check(){if(!model)return;validationIssues=model.validate();log(validationIssues.length?'warn':'info','check',validationIssues.length?'工程检查：'+validationIssues.length+' 项问题':'工程检查通过');for(const issue of validationIssues)log(issue.level,'check',issue.message);schedule();}
  const commands={
    help:{help:'列出命令',run:()=>log('info','help',Object.entries(commands).map(([name,c])=>name+' — '+c.help).join('\n'))},
    status:{help:'显示当前工程、选区和撤销状态',run:()=>log('info','status',model.status())},
    check:{help:'检查当前工程',run:check},
    clear:{help:'清空日志和运行错误（保留工程检查结果）',run:()=>{logs.length=0;runtimeIssues.length=0;schedule();}},
  };
  for(const [name,label,id] of [['undo','撤销','undoBtn'],['redo','重做','redoBtn'],['copy','复制选区','copyVoxelSelection'],['paste','粘贴体素','pasteVoxelSelection'],['delete','删除选区','deleteVoxelSelection'],['deselect','清空选区','clearVoxelSelection'],['focus','聚焦所选物体','focusObject'],['export','导出 VEX 副本','exportBtn'],['save','保存 VEX 工程','saveBtn']]){
    commands[name]={help:label,run:()=>{const button=document.getElementById(id);if(!button||button.disabled)throw new Error(label+'当前不可用');button.click();}};
  }
  function execute(text){
    text=text.trim();if(!text)return;
    history.push(text);if(history.length>100)history.shift();historyIndex=history.length;draft='';
    log('info','command','> '+text);
    const tokens=text.split(/\s+/),command=commands[tokens[0].toLowerCase()];
    try{if(!model)throw new Error('编辑器尚未就绪');if(!command)throw new Error('未知命令，请输入 help');if(tokens.length!==1)throw new Error('该命令不接受参数，请输入 help');command.run();}
    catch(error){log('error','command',error.message);}
  }
  window.VFConsole={log,bind(value){model=value;schedule();},invalidate(){validationIssues=[];schedule();},check};
  for(const button of panel.querySelectorAll('[data-console-tab]'))button.addEventListener('click',()=>show(button.dataset.consoleTab));
  $('#consoleLevel').addEventListener('change',schedule);$('#consoleSearch').addEventListener('input',schedule);
  $('#consoleClear').addEventListener('click',()=>commands.clear.run());$('#consoleCheck').addEventListener('click',()=>{check();show('issues');});
  $('#consoleDownload').addEventListener('click',()=>{
    const text=logs.map(e=>`${e.time} [${e.level}] [${e.tag}] ${e.message}`).join('\n');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),a=node('a');a.href=url;a.download='VXLForge-console.log';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  $('#consoleCommandForm').addEventListener('submit',e=>{e.preventDefault();const input=$('#consoleCommand'),text=input.value;input.value='';execute(text);});
  $('#consoleCommand').addEventListener('keydown',e=>{
    if(e.key!=='ArrowUp'&&e.key!=='ArrowDown')return;e.preventDefault();
    if(historyIndex===history.length)draft=e.target.value;
    historyIndex=Math.max(0,Math.min(history.length,historyIndex+(e.key==='ArrowUp'?-1:1)));e.target.value=historyIndex===history.length?draft:history[historyIndex];
  });
  window.addEventListener('error',e=>{if(e.message)runtime(e.message+(e.filename?' · '+e.filename+':'+e.lineno+':'+e.colno:''));else if(e.target?.src)runtime('资源加载失败：'+e.target.src);},true);
  window.addEventListener('unhandledrejection',e=>runtime('未处理的异步错误：'+(e.reason?.message||String(e.reason))));
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();show('commands');}});
  log('info','credits',[
    projectInfo.name+' · '+projectInfo.version,
    '作者：'+projectInfo.author+' | 开发贡献（Git 署名）：'+projectInfo.contributors.join('、'),
    '鸣谢：'+projectInfo.thanks.join('；'),
    '项目：'+projectInfo.repository,
    '许可：'+projectInfo.license
  ].join('\n'));
  log('info','editor','控制台已启动；命令页输入 help 查看可用命令');show('logs');
})();
