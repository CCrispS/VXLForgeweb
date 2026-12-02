/* ==========================================================================
   VXL Forge — preview interaction layer
   Mock data only. No file I/O, no game data.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------ icons */

  const P = {
    cube: '<path d="M12 2.6 21 7.4v9.2L12 21.4 3 16.6V7.4z"/><path d="M3 7.4l9 4.9 9-4.9M12 12.3v9.1"/>',
    paint: '<path d="M4 20c2.2.4 4-.5 4.6-2.2.5-1.5-.4-2.9-1.9-3.2-1.6-.3-3.1.6-3.4 2.1-.2 1-.1 2-.3 3.3z"/><path d="M8.5 15.5 19 5l-1.4-1.4L7.1 14.1"/><path d="M14.5 3.5 20 9"/>',
    normals: '<circle cx="12" cy="12" r="8.2"/><path d="M12 3.8v3M12 17.2v3M3.8 12h3M17.2 12h3"/><path d="m9 15 4.2-4.2"/><circle cx="16" cy="8" r="1.5"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    camera: '<path d="M3 8.5h3.2L8 6h8l1.8 2.5H21v9.5H3z"/><circle cx="12" cy="13" r="3.2"/>',
    save: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
    open: '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4l2 2h7A1.5 1.5 0 0 1 19 9.5V11"/><path d="M3 11h18l-2 8H5z"/>',
    undo: '<path d="M9.5 14.5 4 9l5.5-5.5"/><path d="M4 9h9.5a6 6 0 0 1 0 12H10"/>',
    redo: '<path d="M14.5 14.5 20 9l-5.5-5.5"/><path d="M20 9h-9.5a6 6 0 0 0 0 12H14"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    magnet: '<path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4z"/><path d="M6 8h4M14 8h4"/>',
    eye: '<path d="M2.5 12S6.5 5.5 12 5.5 21.5 12 21.5 12 17.5 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="1.5"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="1.5"/><path d="M15 5.5H5.5A1.5 1.5 0 0 0 4 7v10"/>',
    paste: '<path d="M9 4h6v3H9z"/><path d="M15 5.5h3A1.5 1.5 0 0 1 19.5 7v12A1.5 1.5 0 0 1 18 20.5H6A1.5 1.5 0 0 1 4.5 19V7A1.5 1.5 0 0 1 6 5.5h3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m15.5 15.5 4.5 4.5"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    play: '<path d="M8 5.5v13l10-6.5z"/>',
    pause: '<path d="M9 5.5v13M15 5.5v13"/>',
    skipBack: '<path d="M18 5.5v13L8 12z"/><path d="M6 5.5v13"/>',
    skipFwd: '<path d="M6 5.5v13L16 12z"/><path d="M18 5.5v13"/>',
    key: '<path d="m12 4 5 8-5 8-5-8z"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    axis: '<path d="M5 19V5M5 19h14"/><path d="m5 5 2.5 2.5M5 5 2.5 7.5M19 19l-2.5-2.5M19 19l-2.5 2.5"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    rotate: '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4h-4"/>',
    mirror: '<path d="M12 3v18"/><path d="M8 6 3 12l5 6zM16 6l5 6-5 6z"/>',
    upload: '<path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5"/><path d="M4 15v4.5h16V15"/>',
    download: '<path d="M12 4v12m0 0 4.5-4.5M12 16l-4.5-4.5"/><path d="M4 15v4.5h16V15"/>',
    image: '<rect x="3" y="4.5" width="18" height="15" rx="1.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 17 5-5 3.5 3.5L16 12l4 4"/>',
    warn: '<path d="M12 3.5 21 19.5H3z"/><path d="M12 9v5M12 17h.01"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v6M12 7.5h.01"/>',
    cursor: '<path d="m5 3 6.5 17 2.4-6.6L20.5 11z"/>',
    eraser: '<path d="m4 15 8.5-8.5 6 6L10 21H5.5z"/><path d="M8 21h12"/>',
    line: '<path d="M4 20 20 4"/><circle cx="4" cy="20" r="1.4"/><circle cx="20" cy="4" r="1.4"/>',
    box: '<path d="M4 7h16v13H4zM4 7l3-3h16v13l-3 3"/>',
    sphere: '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="8.5" ry="3.4"/><ellipse cx="12" cy="12" rx="3.4" ry="8.5"/>',
    move: '<path d="M12 3v18M3 12h18M12 3 9.5 6M12 3l2.5 3M12 21l-2.5-3M12 21l2.5-3M3 12l3-2.5M3 12l3 2.5M21 12l-3-2.5M21 12l-3 2.5"/>',
    scale: '<rect x="4" y="4" width="10" height="10"/><path d="M14 14h6v6h-6zM14 20l6-6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5"/><path d="M12 1.5v4M12 18.5v4M1.5 12h4M18.5 12h4"/>',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
    split: '<path d="M12 3v18M7 7l5 5 5-5M7 17l5-5 5 5"/>',
    wave: '<path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 2.5-6 5 0"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
    pin: '<path d="M12 21s6-5.5 6-10a6 6 0 0 0-12 0c0 4.5 6 10 6 10z"/><circle cx="12" cy="11" r="2"/>',
    bolt: '<path d="M13 2 5 13.5h6L10 22l8-11.5h-6z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2 19 19M19 5l-1.8 1.8M6.8 17.2 5 19"/>',
    bulb: '<path d="M9 17h6M10 20h4"/><path d="M8.5 13.5A5.5 5.5 0 1 1 15.5 13c-.6.8-.8 1.6-.8 2.5H9.3c0-.9-.2-1.2-.8-2z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-.7-.4-1.2-.4-1.9 0-.9.7-1.6 1.6-1.6H18a4 4 0 0 0 4-4c0-4.7-4.5-8.5-10-8.5z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/><circle cx="17.5" cy="11" r="1"/>',
    text: '<path d="M5 5h14M12 5v14M8.5 19h7"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    dot: '<circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>'
  };

  const icon = (name, cls = '') =>
    `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${P[name] || P.dot}</svg>`;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let toastTimer = 0;
  function toast(msg) {
    let el = $('#toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:-40px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      ta.remove();
    }
    toast('已复制  ' + text);
  }

  /* ------------------------------------------------------------ region index */

  const REGIONS = [
    ['S-TOP', '全局顶栏', '文件、撤销重做、保存/导出、标注开关'],
    ['S-TABS', '工作区选项卡', '形体与上色 / 法线 / HVA 动画 / 渲染器'],
  ['S-MODE', '模式切换', '物体模式 / 编辑模式（Tab），物体模式操作物体变换，编辑模式改体素'],
    ['S-STATUS', '状态栏', '坐标、选区、体素数、脏标记、插件状态'],
    ['S-MODAL', '模态层', '区域索引、导出、设置、冲突提示'],
    ['M-PAL', '调色板', '256 色索引色板、当前色、玩家色段'],
    ['M-PAL.GRID', '色板网格', '点击取色；8 列 × 32 行，列优先索引'],
    ['M-BRUSH', '笔刷', '增加/移除/上色、形状、对称、轴向'],
    ['M-VP', '形体视口', '体素编辑主视图'],
    ['M-VP.TOOLBAR', '视口工具条', '选择模式、变换手柄、吸附'],
    ['M-VP.MINI', '辅助小视图', '顶/前/侧三视图'],
    ['M-EDIT', '编辑', '填充类工具、变换、形状、选区'],
    ['M-PROJ', '工程', '工程树、节段、导入导出'],
    ['M-CONSOLE', '控制台', '命令日志、警告、脚本输出'],
    ['N-TOOLS', '法线工具', '法线表、笔刷、平滑/投射'],
    ['N-SECTIONS', '节段法线', '按节段切换、法线统计'],
    ['N-VP', '法线视口', '法线可视化与绘制'],
    ['N-INSPECT', '法线检查器', '选中体素/法线向量/使用统计'],
    ['N-HIST', '分布直方图', '245 项法线占用分布'],
    ['A-CLIPS', '动画片段', 'HVA 文件、帧范围、循环'],
    ['A-SECTIONS', '节段', '节段列表、枢轴、层级、可见性'],
    ['A-VP', '姿态视口', '实时姿态与枢轴操纵'],
    ['A-INSPECT', '变换检查器', '欧拉角/矩阵/关键帧数值'],
    ['A-TIMELINE', '时间轴', '帧标尺、节段轨道、关键帧、曲线'],
    ['R-SCENE', '场景', '资产、装配、相机预设'],
    ['R-VP', '渲染视口', '最终画面、安全框、像素网格'],
    ['R-FILMSTRIP', '8 向序列', '8 个方向的帧预览'],
    ['R-OUTPUT', '输出', '尺寸、格式、命名、导出'],
    ['R-LIGHT', '灯光', '太阳/补光、阴影、环境'],
    ['R-CAMERA', '相机', '等轴角度、正交、焦距、取景'],
    ['R-POST', '后处理', '调色、像素化、描边、背景'],
    ['R-SETTINGS', '渲染设置面板', '灯光 / 相机 / 后处理 / 输出的容器'],
    ['R-QUEUE', '渲染队列', '批处理任务与进度']
  ];

  function buildRegionIndex() {
    const body = $('#regionBody');
    if (!body) return;
    body.innerHTML = REGIONS.map(([code, name, desc]) => `
      <div class="region-item" data-copy="${code}" title="点击复制区域代号">
        <span class="rc">${code}</span>
        <span class="rn">${name}</span>
        <span class="rd">${desc}</span>
      </div>`).join('');
  }

  function initOverlays() {
    // 桌面应用手感：屏蔽网页右键菜单与图标拖拽（输入框内保留原生行为）
    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest('input, textarea, [contenteditable], pre, code')) return;
      e.preventDefault();
    });
    document.addEventListener('dragstart', (e) => {
      if (!e.target.closest('input, textarea, [contenteditable]')) e.preventDefault();
    });

    buildRegionIndex();

    const setAnnotate = (on, quiet) => {
      document.body.classList.toggle('annotate', on);
      ['#annotateBtn', '#annotateFoot'].forEach((sel) => {
        const el = $(sel);
        if (el) el.classList.toggle('on', on);
      });
      localStorage.setItem('vf.annotate', on ? '1' : '0');
      if (!quiet) toast(on ? '区域代号：开（点击代号可复制）' : '区域代号：关');
    };

    ['#annotateBtn', '#annotateFoot'].forEach((sel) => {
      $(sel)?.addEventListener('click', () => setAnnotate(!document.body.classList.contains('annotate')));
    });

    setAnnotate(localStorage.getItem('vf.annotate') === '1', true);
    if (location.hash === '#annotate') setAnnotate(true, true);

    const modal = $('#regionModal');
    const open = () => modal?.classList.add('open');
    const close = () => modal?.classList.remove('open');
    $('#regionBtn')?.addEventListener('click', open);
    $('#regionClose')?.addEventListener('click', close);
    modal?.addEventListener('click', (e) => { if (e.target === modal) close(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key === '?' && !/input|textarea|select/i.test(document.activeElement.tagName)) open();
    });

    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-copy], .code');
      if (!el) return;
      const text = el.dataset.copy || el.textContent.trim();
      if (text) copyText(text);
    });
  }

  /* ----------------------------------------------------------------- palette */

  const REMAP = [16, 31];

  function buildPaletteColors() {
    const rows = [
      { h: 0, s: 0.02, l0: 0.05, l1: 0.95 },   // 0  grey
      { h: 345, s: 0.72, l0: 0.2, l1: 0.7 },   // 1  team remap
      { h: 26, s: 0.38, l0: 0.07, l1: 0.9 },   // 2  brown
      { h: 40, s: 0.44, l0: 0.12, l1: 0.93 },  // 3  sand
      { h: 56, s: 0.36, l0: 0.1, l1: 0.88 },   // 4  olive
      { h: 88, s: 0.4, l0: 0.09, l1: 0.85 },   // 5  green
      { h: 118, s: 0.34, l0: 0.08, l1: 0.78 }, // 6  dark green
      { h: 164, s: 0.36, l0: 0.08, l1: 0.86 }, // 7  teal
      { h: 194, s: 0.48, l0: 0.09, l1: 0.92 }, // 8  sky
      { h: 214, s: 0.44, l0: 0.07, l1: 0.86 }, // 9  blue
      { h: 240, s: 0.4, l0: 0.08, l1: 0.8 },   // 10 indigo
      { h: 266, s: 0.4, l0: 0.1, l1: 0.86 },   // 11 violet
      { h: 292, s: 0.36, l0: 0.1, l1: 0.88 },  // 12 purple
      { h: 320, s: 0.44, l0: 0.1, l1: 0.9 },   // 13 rose
      { h: 12, s: 0.55, l0: 0.12, l1: 0.92 },  // 14 orange
      { h: 46, s: 0.62, l0: 0.14, l1: 0.96 }   // 15 yellow
    ];
    const out = [];
    rows.forEach((row, r) => {
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const l = row.l0 + (row.l1 - row.l0) * Math.pow(t, 0.82);
        const s = row.s * (0.55 + 0.45 * (1 - Math.abs(t - 0.55) * 1.2));
        out.push(hslToHex(row.h, Math.max(0, s), l, r, i));
      }
    });
    return out;
  }

  function hslToHex(h, s, l) {
    s = Math.min(1, Math.max(0, s));
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const hp = ((h % 360) + 360) % 360 / 60;
    const x = c * (1 - Math.abs(hp % 2 - 1));
    let r = 0, g = 0, b = 0;
    if (hp < 1) [r, g, b] = [c, x, 0];
    else if (hp < 2) [r, g, b] = [x, c, 0];
    else if (hp < 3) [r, g, b] = [0, c, x];
    else if (hp < 4) [r, g, b] = [0, x, c];
    else if (hp < 5) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];
    const m = l - c / 2;
    const hex = (v) => Math.round(Math.min(1, Math.max(0, v + m)) * 255).toString(16).padStart(2, '0');
    return '#' + hex(r) + hex(g) + hex(b);
  }

  let PALETTE = buildPaletteColors();
  let PALETTE_NAME = '内置演示色板';
  let paletteSel = 54;

  function paletteName(i) {
    if (i === 0) return '透明 / 空';
    if (i >= REMAP[0] && i <= REMAP[1]) return '玩家色 · 运行时重映射';
    return '索引色';
  }

  /* PAL: 768 B = 256 × RGB。原版为 6-bit VGA（0..63），读取时 <<2。 */
  function paletteFromBytes(bytes) {
    let max = 0;
    for (let i = 0; i < bytes.length; i++) if (bytes[i] > max) max = bytes[i];
    const shift = max <= 63 ? 2 : 0;
    const out = [];
    for (let i = 0; i < 256; i++) {
      const r = Math.min(255, bytes[i * 3] << shift);
      const g = Math.min(255, bytes[i * 3 + 1] << shift);
      const b = Math.min(255, bytes[i * 3 + 2] << shift);
      out.push('#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join(''));
    }
    return out;
  }

  function paintPaletteGrid(grid) {
    grid.innerHTML = PALETTE.map((c, i) => `
      <button class="swatch ${i === 0 ? 'transparent' : ''} ${i >= REMAP[0] && i <= REMAP[1] ? 'remap' : ''}"
              style="--c:${c}" data-idx="${i}" data-col="${Math.floor(i / 32)}" data-row="${i % 32}"
              title="${i} · 第 ${Math.floor(i / 32) + 1} 列 / 第 ${(i % 32) + 1} 行 · ${c}"
              aria-label="色 ${i}"></button>`).join('');
  }

  function selectPalette(i, grid) {
    paletteSel = i;
    const current = $('#palCurrent');
    const idxEl = $('#palIndex');
    const hexEl = $('#palHex');
    const nameEl = $('#palName');
    $$('.swatch', grid).forEach((s) => s.classList.toggle('sel', Number(s.dataset.idx) === i));
    if (current) {
      current.style.background = PALETTE[i];
      current.classList.toggle('empty', i === 0);
    }
    if (idxEl) idxEl.textContent = 'IDX ' + String(i).padStart(3, '0');
    if (hexEl) hexEl.textContent = PALETTE[i].toUpperCase();
    if (nameEl) nameEl.textContent = paletteName(i);
  }

  function initPalettes() {
    $$('#palette').forEach((grid) => {
      paintPaletteGrid(grid);
      grid.addEventListener('click', (e) => {
        const b = e.target.closest('.swatch');
        if (!b) return;
        selectPalette(Number(b.dataset.idx), grid);
      });
      selectPalette(Number(grid.dataset.selected || 144), grid);
    });
  }

  function applyPalette(bytes, name) {
    if (!bytes || bytes.length !== 768) {
      toast('PAL 文件必须是 768 字节（256 × RGB）');
      return false;
    }
    PALETTE = paletteFromBytes(bytes);
    PALETTE_NAME = name || '自定义色板';
    const grid = $('#palette');
    if (grid) {
      paintPaletteGrid(grid);
      selectPalette(paletteSel, grid);
    }
    const count = $('#palCount');
    if (count) count.title = PALETTE_NAME + ' · 768 B · 6-bit VGA';
    // 换色板后让模型体素重新落到新索引
    if (typeof snapSceneToPalette === 'function') snapSceneToPalette();
    window.dispatchEvent(new Event('vf-palette'));
    return true;
  }

  function initPaletteSource() {
    if (window.VF_PAL_B64) {
      try {
        const bin = atob(window.VF_PAL_B64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        applyPalette(bytes, 'unittem.pal');
      } catch (err) {
        console.warn('palette decode failed', err);
      }
    }
    const input = $('#palFile');
    const btn = $('#palImportBtn');
    if (btn && input) {
      btn.addEventListener('click', () => input.click());
      input.addEventListener('change', async () => {
        const file = input.files && input.files[0];
        if (!file) return;
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          if (applyPalette(bytes, file.name)) toast(`已载入 ${file.name} · ${bytes.length} B`);
        } catch (err) {
          toast('读取失败：' + err.message);
        }
        input.value = '';
      });
    }
  }

  /* ------------------------------------------------------------ voxel model */

  const COS30 = Math.cos(Math.PI / 6);
  const LIGHT = (() => {
    const v = [0.42, 0.16, 0.89];
    const m = Math.hypot(v[0], v[1], v[2]);
    return v.map((x) => x / m);
  })();

  const MODEL_COLORS = {
    track: ['#2c3136', '#333a40', '#262b30'],
    trackDark: '#20252a',
    wheel: '#3d454c',
    hull: ['#8b7f50', '#94885a', '#827747'],
    hullDark: '#6b623e',
    hullLight: '#a89a63',
    turret: ['#9a8d57', '#a39760', '#8f8350'],
    turretLight: '#b7a86e',
    barrel: ['#4c5046', '#54594d'],
    muzzle: '#33362e',
    light: '#dcc775',
    rust: '#7c5c3c',
    antenna: '#4a4f45'
  };

  function buildTank() {
    const map = new Map();
    const key = (x, y, z) => x + ',' + y + ',' + z;
    let part = 'hull';
    const put = (x, y, z, c) => {
      if (x < 0 || y < 0 || z < 0 || x > 39 || y > 39 || z > 39) return;
      map.set(key(x, y, z), { x, y, z, c, part });
    };
    const pick = (arr, x, y, z) => arr[(x * 7 + y * 13 + z * 17) % arr.length];

    // tracks
    for (let x = 4; x <= 34; x++) {
      for (const y0 of [10, 26]) {
        for (let y = y0; y <= y0 + 3; y++) {
          for (let z = 0; z <= 5; z++) {
            put(x, y, z, z === 5 ? MODEL_COLORS.trackDark : pick(MODEL_COLORS.track, x, y, z));
          }
        }
      }
    }
    // road wheels on the outer track faces
    for (const side of [10, 29]) {
      for (let wx = 7; wx <= 31; wx += 5) {
        for (let dx = 0; dx <= 1; dx++) {
          for (let dz = 1; dz <= 3; dz++) {
            put(wx + dx, side, dz, dz === 2 ? MODEL_COLORS.wheel : '#3f474e');
          }
        }
      }
    }

    // hull
    for (let x = 4; x <= 33; x++) {
      for (let y = 14; y <= 25; y++) {
        for (let z = 3; z <= 9; z++) {
          let c = pick(MODEL_COLORS.hull, x, y, z);
          if (z === 9) c = MODEL_COLORS.hullLight;
          if (y === 14 || y === 25) c = MODEL_COLORS.hullDark;
          put(x, y, z, c);
        }
      }
    }
    // glacis
    for (let x = 33; x <= 35; x++) {
      for (let y = 15; y <= 24; y++) {
        for (let z = 3; z <= 9 - (x - 33); z++) put(x, y, z, MODEL_COLORS.hullDark);
      }
    }
    // engine deck
    for (let x = 5; x <= 31; x++) {
      for (let y = 14; y <= 25; y++) {
        put(x, y, 10, y > 22 ? MODEL_COLORS.hullDark : MODEL_COLORS.hullLight);
      }
    }
    // rear vents + exhausts
    for (let x = 3; x <= 5; x++) for (let y = 15; y <= 24; y++) for (let z = 7; z <= 10; z++) {
      put(x, y, z, z % 2 === 0 ? '#3a3d33' : MODEL_COLORS.hullDark);
    }
    for (const y of [15, 24]) for (let z = 8; z <= 10; z++) put(3, y, z, MODEL_COLORS.rust);
    // headlights
    for (const y of [15, 24]) for (let z = 7; z <= 8; z++) { put(34, y, z, MODEL_COLORS.light); put(34, y, z + 1, MODEL_COLORS.light); }

    // turret
    part = 'turret';
    for (let x = 14; x <= 27; x++) {
      for (let y = 16; y <= 23; y++) {
        let zTop = 17;
        if (x >= 24) zTop -= 1;
        if (x >= 26) zTop -= 1;
        for (let z = 11; z <= zTop; z++) {
          if (z === zTop && (x <= 15 || x >= 26 || y === 16 || y === 23)) continue;
          let c = pick(MODEL_COLORS.turret, x, y, z);
          if (z === zTop) c = MODEL_COLORS.turretLight;
          if (z === 11) c = MODEL_COLORS.hullDark;
          put(x, y, z, c);
        }
      }
    }
    // turret ring
    for (let x = 13; x <= 18; x++) for (let y = 17; y <= 22; y++) put(x, y, 10, MODEL_COLORS.hullDark);
    // mantlet
    for (let x = 27; x <= 29; x++) for (let y = 17; y <= 22; y++) for (let z = 12; z <= 16; z++) {
      put(x, y, z, MODEL_COLORS.hullDark);
    }
    // hatch + stowage
    for (let x = 19; x <= 22; x++) for (let y = 18; y <= 21; y++) put(x, y, 18, MODEL_COLORS.turretLight);
    put(18, 20, 18, MODEL_COLORS.hullDark);
    for (let x = 23; x <= 26; x++) for (let y = 21; y <= 22; y++) put(x, y, 18, MODEL_COLORS.rust);
    // antenna
    for (let z = 18; z <= 31; z++) put(17, 22, z, MODEL_COLORS.antenna);
    put(17, 21, 18, MODEL_COLORS.hullDark);

    // gun
    part = 'barrel';
    for (let x = 28; x <= 39; x++) {
      for (let y = 18; y <= 20; y++) {
        for (let z = 13; z <= 15; z++) {
          put(x, y, z, (x > 35) ? MODEL_COLORS.muzzle : pick(MODEL_COLORS.barrel, x, y, z));
        }
      }
    }
    // gun collar
    for (let x = 28; x <= 30; x++) for (let y = 17; y <= 21; y++) for (let z = 12; z <= 16; z++) {
      const ring = (y === 17 || y === 21 || z === 12 || z === 16);
      if (ring) put(x, y, z, MODEL_COLORS.hullDark);
    }
    // muzzle brake
    for (let x = 36; x <= 38; x++) for (let y = 17; y <= 21; y++) for (let z = 12; z <= 16; z++) {
      const ring = (y === 17 || y === 21 || z === 12 || z === 16);
      if (ring) put(x, y, z, MODEL_COLORS.muzzle);
    }
    // surface only + per-voxel normal from first exposed direction
    const list = [];
    const dirs = [[0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, -1]];
    map.forEach((v) => {
      let exposed = false;
      for (const d of dirs) {
        if (!map.has(key(v.x + d[0], v.y + d[1], v.z + d[2]))) { exposed = true; break; }
      }
      if (!exposed) return;
      let n = [0, 0, 1];
      for (const d of dirs) {
        if (!map.has(key(v.x + d[0], v.y + d[1], v.z + d[2]))) { n = d; break; }
      }
      v.n = n;
      list.push(v);
    });

    return {
      voxels: list,
      bboxes: {
        hull: [[2, 9, 0], [36, 30, 11]],
        turret: [[12, 15, 10], [30, 24, 19]],
        barrel: [[27, 16, 11], [39, 22, 17]]
      },
      pivots: { turret: [20, 19, 10], barrel: [28, 19, 14] }
    };
  }

  const TANK = buildTank();

  /* ---- 世界：第二个物体（补给箱），用于演示物体模式 ---- */

  function buildCrate() {
    const ox = 44, oy = 6, oz = 0, s = 10;
    const voxels = [];
    const map = new Set();
    const key = (x, y, z) => x + ',' + y + ',' + z;
    for (let x = 0; x < s; x++) {
      for (let y = 0; y < s; y++) {
        for (let z = 0; z < s; z++) {
          const edge = x === 0 || x === s - 1 || y === 0 || y === s - 1 || z === 0 || z === s - 1;
          if (!edge) continue;
          const band = z % 3 === 0;
          const corner = (x === 0 || x === s - 1) && (y === 0 || y === s - 1);
          voxels.push({ x: ox + x, y: oy + y, z: oz + z, c: corner ? '#5c6672' : band ? '#6d5536' : '#8a6a42', part: 'crate' });
          map.add(key(ox + x, oy + y, oz + z));
        }
      }
    }
    const dirs = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
    for (const v of voxels) {
      let n = [0, 0, 1];
      for (const d of dirs) {
        if (!map.has(key(v.x + d[0], v.y + d[1], v.z + d[2]))) { n = d; break; }
      }
      v.n = n;
    }
    return { voxels };
  }

  const CRATE = buildCrate();

  function aabbOf(list) {
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of list) {
      mn = [Math.min(mn[0], v.x), Math.min(mn[1], v.y), Math.min(mn[2], v.z)];
      mx = [Math.max(mx[0], v.x + 1), Math.max(mx[1], v.y + 1), Math.max(mx[2], v.z + 1)];
    }
    return { mn, mx };
  }

  function recomputeNormals(list) {
    const set = new Set(list.map((v) => v.x + ',' + v.y + ',' + v.z));
    const dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (const v of list) {
      let n = [0, 0, 1];
      for (const d of dirs) {
        if (!set.has((v.x + d[0]) + ',' + (v.y + d[1]) + ',' + (v.z + d[2]))) { n = d; break; }
      }
      v.n = n;
    }
  }
  function buildScene(objects) {
    const all = [];
    for (const o of objects) { for (const v of o.voxels) { v.obj = o.id; all.push(v); } }
    for (const o of objects) if (!o.box) o.box = aabbOf(o.voxels);
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const o of objects) {
      mn = [Math.min(mn[0], o.box.mn[0]), Math.min(mn[1], o.box.mn[1]), Math.min(mn[2], o.box.mn[2])];
      mx = [Math.max(mx[0], o.box.mx[0]), Math.max(mx[1], o.box.mx[1]), Math.max(mx[2], o.box.mx[2])];
    }
    if (!objects.length) { mn = [0, 0, 0]; mx = [40, 40, 40]; }
    const box = { mn, mx };
    const byPart = {};
    for (const o of objects) for (const p of o.parts) byPart[p] = o.id;
    return { objects, all, box, byPart, center: [(box.mn[0] + box.mx[0]) / 2, (box.mn[1] + box.mx[1]) / 2, (box.mn[2] + box.mx[2]) / 2] };
  }

  let SCENE = buildScene([
    { id: 'grizzly', name: '灰熊坦克', kind: 'vehicle', parts: ['hull', 'turret', 'barrel'], voxels: TANK.voxels, box: aabbOf(TANK.voxels) },
    { id: 'crate', name: '补给箱', kind: 'prop', parts: ['crate'], voxels: CRATE.voxels, box: aabbOf(CRATE.voxels) }
  ]);


  /* ---------------------------------------------------------------- normals */

  function buildNormalTable(n = 245) {
    const out = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const z = 1 - 2 * (i + 0.5) / n;
      const r = Math.sqrt(Math.max(0, 1 - z * z));
      const th = i * golden;
      out.push({ x: r * Math.cos(th), y: r * Math.sin(th), z, i });
    }
    return out;
  }
  const NORMALS = buildNormalTable();
  const NORMAL_INDEX = new Map(); // "1,0,0" -> index
  NORMALS.forEach((n) => {
    const k = [n.x, n.y, n.z].map((v) => (Math.abs(v) < 0.5 ? 0 : Math.sign(v))).join(',');
    if (!NORMAL_INDEX.has(k)) NORMAL_INDEX.set(k, n.i);
  });
  // make sure the six axis directions exist for per-voxel normals
  const AXIS_DIRS = [[0, 0, 1], [1, 0, 0], [0, 1, 0], [0, 0, -1], [-1, 0, 0], [0, -1, 0]];
  AXIS_DIRS.forEach((d) => {
    const k = d.join(',');
    if (!NORMAL_INDEX.has(k)) {
      const idx = NORMALS.findIndex((n) => n.x * d[0] + n.y * d[1] + n.z * d[2] > 0.92);
      NORMAL_INDEX.set(k, idx >= 0 ? idx : 0);
    }
  });

  function normalRGB(n, k = 1) {
    const r = Math.round((n[0] * 0.5 + 0.5) * 255 * k);
    const g = Math.round((n[1] * 0.5 + 0.5) * 255 * k);
    const b = Math.round((n[2] * 0.5 + 0.5) * 255 * k);
    return `rgb(${r},${g},${b})`;
  }

  /* --------------------------------------------------------------- rendering */

  const shadeCache = new Map();
  function shade(hex, k) {
    const key = hex + k.toFixed(2);
    let v = shadeCache.get(key);
    if (v) return v;
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = Math.pow(k, 0.9);
    r = Math.round(Math.min(255, r * f));
    g = Math.round(Math.min(255, g * f));
    b = Math.round(Math.min(255, b * f));
    v = `rgb(${r},${g},${b})`;
    shadeCache.set(key, v);
    return v;
  }

  const FACES = [
    { n: [1, 0, 0], v: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]] },
    { n: [-1, 0, 0], v: [[0, 1, 0], [0, 0, 0], [0, 0, 1], [0, 1, 1]] },
    { n: [0, 1, 0], v: [[1, 1, 0], [0, 1, 0], [0, 1, 1], [1, 1, 1]] },
    { n: [0, -1, 0], v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
    { n: [0, 0, 1], v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
    { n: [0, 0, -1], v: [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]] }
  ];

  function rotZ(p, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
  }

  function makeTransforms(pose) {
    if (!pose) return null;
    const T = TANK.pivots.turret;
    const B = TANK.pivots.barrel;
    const yaw = pose.turret;
    const pitch = pose.barrel;

    const rotAround = (p, pivot, ang, axis) => {
      const dx = p[0] - pivot[0], dy = p[1] - pivot[1], dz = p[2] - pivot[2];
      let x = dx, y = dy, z = dz;
      if (axis === 'z') {
        const c = Math.cos(ang), s = Math.sin(ang);
        x = dx * c - dy * s; y = dx * s + dy * c;
      } else {
        const c = Math.cos(ang), s = Math.sin(ang);
        x = dx * c + dz * s; z = -dx * s + dz * c;
      }
      return [x + pivot[0], y + pivot[1], z + pivot[2]];
    };

    const turretPoint = (p) => rotAround(p, T, yaw, 'z');
    const turretNormal = (n) => rotZ(n, yaw);
    const barrelPoint = (p) => turretPoint(rotAround(p, B, pitch, 'y'));
    const barrelNormal = (n) => rotZ(rotAround([n[0], n[1], n[2]], [0, 0, 0], pitch, 'y'), yaw);

    return {
      hull: { pt: (p) => p, nrm: (n) => n },
      turret: { pt: turretPoint, nrm: turretNormal },
      barrel: { pt: barrelPoint, nrm: barrelNormal }
    };
  }

  function fitCanvas(canvas) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const w = rect.width || canvas.clientWidth || 300;
    const h = rect.height || canvas.clientHeight || 150;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function drawSky(ctx, w, h) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1c2b38');
    g.addColorStop(0.52, '#27333f');
    g.addColorStop(0.7, '#3b4038');
    g.addColorStop(1, '#22251f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const glow = ctx.createRadialGradient(w * 0.5, h * 0.34, 10, w * 0.5, h * 0.34, w * 0.55);
    glow.addColorStop(0, 'rgba(240,196,120,.14)');
    glow.addColorStop(1, 'rgba(240,196,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(0,0,0,.16)';
    ctx.fillRect(0, h * 0.78, w, h * 0.22);
  }

  function drawGroundShadow(ctx, x, y, rx, ry) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0.12, 0, 0, 1);
    g.addColorStop(0, 'rgba(0,0,0,.55)');
    g.addColorStop(0.7, 'rgba(0,0,0,.22)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* 相机：yaw 绕 Z 轴，pitch 即仰角/俯角（elevation）。0=平视，+90°=正上方俯视，-90°=正下方仰视。 */
  const SQRT1_2 = Math.SQRT1_2;
  const CAM_RIGHT = [SQRT1_2, -SQRT1_2, 0];

  /* 相机基：pitch 现在就是“仰角/俯角”(elevation)，0=平视，+90°=正上方俯视。
     水平朝向仍由 yaw 绕 Z 决定；这样拖拽到 ±90° 不会出现角度偏移。 */
  function cameraFrame(yaw, elev) {
    const ce = Math.cos(elev), se = Math.sin(elev);
    // 顺时针 yaw 到世界空间
    const rc = Math.cos(-yaw), rs = Math.sin(-yaw);
    const W = (v) => [v[0] * rc - v[1] * rs, v[0] * rs + v[1] * rc, v[2]];
    const h = W([SQRT1_2, SQRT1_2, 0]);
    return {
      right: W(CAM_RIGHT),
      up: [h[0] * se, h[1] * se, -ce],
      view: [h[0] * ce, h[1] * ce, se]
    };
  }

  const K_CAM = Math.SQRT2 * COS30;
  const CAM_BOX = (() => {
    let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const v of TANK.voxels) {
      mn = [Math.min(mn[0], v.x), Math.min(mn[1], v.y), Math.min(mn[2], v.z)];
      mx = [Math.max(mx[0], v.x + 1), Math.max(mx[1], v.y + 1), Math.max(mx[2], v.z + 1)];
    }
    return { mn, mx };
  })();
  const CAM_CENTER = [(CAM_BOX.mn[0] + CAM_BOX.mx[0]) / 2, (CAM_BOX.mn[1] + CAM_BOX.mx[1]) / 2, (CAM_BOX.mn[2] + CAM_BOX.mx[2]) / 2];

  /* 旋转不变的取景比例：用固定的参考视角算一次，旋转时不再重算，避免“呼吸” */
  function fitScale(canvas, w, h, box, center) {
    const B = box || CAM_BOX;
    const C = center || CAM_CENTER;
    const sig = [w, h, B.mn.join(','), B.mx.join(','), C.join(',')].join('|');
    if (canvas._fitS && canvas._fitSig === sig) return canvas._fitS;
    const fr = cameraFrame(-0.62, Math.PI / 6);
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    {
      for (let i = 0; i < 8; i++) {
        const x = (i & 1 ? B.mx[0] : B.mn[0]) - C[0];
        const y = (i & 2 ? B.mx[1] : B.mn[1]) - C[1];
        const z = (i & 4 ? B.mx[2] : B.mn[2]) - C[2];
        const u = x * fr.right[0] + y * fr.right[1];
        const v = x * fr.up[0] + y * fr.up[1] + z * fr.up[2];
        if (u < minU) minU = u;
        if (u > maxU) maxU = u;
        if (v < minV) minV = v;
        if (v > maxV) maxV = v;
      }
    }
    const spanU = Math.max(1, maxU - minU);
    const spanV = Math.max(1, maxV - minV);
    const s = Math.min((w * 0.84) / (spanU * K_CAM), (h * 0.76) / (spanV * K_CAM));
    canvas._fitS = s;
    canvas._fitSig = sig;
    return s;
  }
  /* 8×8 地面网格：每格 10 体素，原点（Z 轴）位于网格正中，范围 -40..+40 */
  function drawWorldGrid(ctx, project) {
    const N = 4;      // 半宽格数
    const CELL = 10;  // 每格 10 体素
    const R = N * CELL;
    ctx.save();
    ctx.lineWidth = 1;
    for (let i = -N; i <= N; i++) {
      const p = i * CELL;
      const edge = Math.abs(i) === N;
      ctx.strokeStyle = edge ? 'rgba(150,170,200,.30)' : 'rgba(150,170,200,.14)';
      ctx.beginPath();
      let a = project([p, -R, 0]), b = project([p, R, 0]);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      a = project([-R, p, 0]); b = project([R, p, 0]);
      ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 世界坐标轴：只保留 X/Y，双向无限延长（透视下会裁到相机前方） */
  function drawAxes(ctx, project) {
    const R = 5000;
    const canvas = ctx.canvas;
    const cm = canvas._cam;
    const persp = !!(cm && (cm.cam === 'persp' || cm.cam === 'free'));
    const eye = canvas._eye;
    const fr = cm ? cameraFrame(cm.yaw, cm.pitch) : null;
    const clip = (A, B) => {
      if (!persp || !eye || !fr) return [A, B];
      const minD = 24;
      const dot = (p) => -(p[0] - eye[0]) * fr.view[0] - (p[1] - eye[1]) * fr.view[1] - (p[2] - eye[2]) * fr.view[2];
      const dA = dot(A), dB = dot(B);
      if (dA < minD && dB < minD) return null;
      if (dA >= minD && dB >= minD) return [A, B];
      const t = (minD - dA) / (dB - dA);
      const P = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
      return dA < minD ? [P, B] : [A, P];
    };

    const axes = [
      { a: [-R, 0, 0], b: [R, 0, 0], c: '#f06a6a', l: 'X' },
      { a: [0, -R, 0], b: [0, R, 0], c: '#5fd38d', l: 'Y' }
    ];
    const GRID_R = 40; // 网格半宽：范围内加亮，范围外变淡
    const drawSeg = (A, B, color, alpha, width) => {
      const seg = clip(A, B);
      if (!seg) return;
      const p = project(seg[0]), q = project(seg[1]);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    };
    ctx.save();
    ctx.font = '9px "Cascadia Mono", monospace';
    for (const ax of axes) {
      const innerA = ax.a.map((v, i) => Math.max(-GRID_R, Math.min(GRID_R, v)));
      const innerB = ax.b.map((v, i) => Math.max(-GRID_R, Math.min(GRID_R, v)));
      // 网格内：亮而粗；网格外：淡而细，仍双向延伸
      drawSeg(innerA, innerB, ax.c, 0.95, 1.7);
      drawSeg(ax.a, innerA, ax.c, 0.22, 1.1);
      drawSeg(innerB, ax.b, ax.c, 0.22, 1.1);
      ctx.globalAlpha = 1;
      const lp = (() => {
        // 标签沿轴放到靠近视口边缘的一侧，避免被模型挡住
        const W = ctx.canvas.clientWidth, H = ctx.canvas.clientHeight;
        const inside = (p) => p[0] > 30 && p[0] < W - 30 && p[1] > 24 && p[1] < H - 24;
        const cands = ax.l === 'X'
          ? [[70, 0, 0], [-70, 0, 0], [40, 0, 0], [-40, 0, 0]]
          : [[0, 70, 0], [0, -70, 0], [0, 40, 0], [0, -40, 0]];
        for (const c of cands) { const q = project(c); if (inside(q)) return q; }
        return project(cands[0]);
      })();
      ctx.fillStyle = ax.c;
      ctx.fillText(ax.l, lp[0] + 4, lp[1] - 4);
    }
    ctx.restore();
  }

  /* 右上角轴向仪：线框立方体，坐标轴原点落在立方体一个顶点上；透视时按深度缩放 */
  function drawAxisGizmo(canvas, yaw, pitch, persp) {
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const rect = canvas.getBoundingClientRect();
    const size = rect.width || 52;
    if (canvas.width !== Math.round(size * dpr)) {
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const fr = cameraFrame(yaw, pitch);
    const size2 = size;
    const CUBE = [0.5, 0.5, 0.5];      // 立方体中心（坐标原点在顶点 [0,0,0]）
    const EYE_D = 8.0;                 // 透视视距（立方体单位；越大越接近正交）
    const RAW = (v) => {
      const rel = [v[0] - CUBE[0], v[1] - CUBE[1], v[2] - CUBE[2]];
      const x = rel[0] * fr.right[0] + rel[1] * fr.right[1] + rel[2] * fr.right[2];
      const y = rel[0] * fr.up[0] + rel[1] * fr.up[1] + rel[2] * fr.up[2];
      if (!persp) return [x, y];
      const zc = rel[0] * fr.view[0] + rel[1] * fr.view[1] + rel[2] * fr.view[2];
      const z = Math.max(0.55, EYE_D - zc);
      return [EYE_D * x / z, EYE_D * y / z];
    };

    // 立方体：顶点 0..1，坐标原点即顶点 (0,0,0)
    const V = [];
    for (let i = 0; i < 8; i++) V.push([(i & 1) ? 1 : 0, (i & 2) ? 1 : 0, (i & 4) ? 1 : 0]);
    const E = [[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
    const AX = [
      { v: [1.18, 0, 0], col: '#f06a6a', l: 'X' },
      { v: [0, 1.18, 0], col: '#5fd38d', l: 'Y' },
      { v: [0, 0, 1.18], col: '#62c7ff', l: 'Z' }
    ];

    // 固定在画布中心的固定比例尺（旋转时不变，只按最坏角度留边）
    const S = size2 * 0.49;
    const P = (v) => { const q = RAW(v); return [size2 / 2 + q[0] * S, size2 / 2 + q[1] * S]; };

    ctx.strokeStyle = 'rgba(200,214,232,.5)';
    ctx.lineWidth = 1;
    for (const [a, b] of E) {
      const pa = P(V[a]), pb = P(V[b]);
      ctx.beginPath(); ctx.moveTo(pa[0], pa[1]); ctx.lineTo(pb[0], pb[1]); ctx.stroke();
    }

    // 三轴从同一个顶点 (0,0,0) 出发，与立方体棱线共点
    const o = P([0, 0, 0]);
    ctx.font = '7.5px "Cascadia Mono", monospace';
    for (const a of AX) {
      const q = P(a.v);
      ctx.strokeStyle = a.col;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(o[0], o[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      const dx = q[0] - o[0], dy = q[1] - o[1];
      ctx.fillStyle = a.col;
      ctx.fillText(a.l, q[0] + (dx >= 0 ? 1 : -7), q[1] + (dy >= 0 ? 7 : -2));
    }
  }
  function drawModel(canvas, opts = {}) {
    if (!canvas) return;
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    if (opts.sky) drawSky(ctx, w, h);

    const yaw = opts.yaw ?? -0.28;
    const pitch = opts.pitch ?? 0;
    const zoom = opts.zoom ?? 1;
    const panX = opts.panX ?? 0;
    const panY = opts.panY ?? 0;
    const camMode = opts.cam || 'ortho';
    // 预览版：透视/自由暂用正交几何（真透视投影留待渲染层），保证几何正确与稳定
    const perspMode = camMode === 'persp' || camMode === 'free';
    const pose = opts.pose || null;
    const mode = opts.mode || 'color';
    const transforms = makeTransforms(pose);
    const frame = cameraFrame(yaw, pitch);
    const cx = w / 2 + panX;
    const cy = h / 2 + panY;
    const CENTER = opts.center || CAM_CENTER;
    let CTR = CENTER;
    const centerDist = (p, eye) => Math.hypot(p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]);

    let project, depthOf, scaleRef = 10, eye = null, focal = 0, camDist = 0;
    if (perspMode) {
      const dist = opts.dist || 150 / Math.max(0.2, zoom);
      camDist = dist;
      eye = (camMode === 'free' || camMode === 'persp') && opts.eye
        ? opts.eye
        : [CENTER[0] + frame.view[0] * dist, CENTER[1] + frame.view[1] * dist, CENTER[2] + frame.view[2] * dist];
      focal = Math.min(w, h) * (opts.focal || 58) / 24; // 焦距 mm（35mm 等效），58mm ≈ 原来的 2.4×
      const toCam = (p) => {
        const dx = p[0] - eye[0], dy = p[1] - eye[1], dz = p[2] - eye[2];
        return {
          x: dx * frame.right[0] + dy * frame.right[1] + dz * frame.right[2],
          y: dx * frame.up[0] + dy * frame.up[1] + dz * frame.up[2],
          z: -(dx * frame.view[0] + dy * frame.view[1] + dz * frame.view[2])
        };
      };
      project = (p) => {
        const c = toCam(p);
        const z = Math.max(1, c.z);
        return [cx + focal * c.x / z, cy + focal * c.y / z];
      };
      depthOf = (p) => toCam(p).z;
      scaleRef = Math.min(w, h) / 55;
    } else {
      camDist = opts.dist || 150 / Math.max(0.2, zoom);
      const s = fitScale(canvas, w, h, opts.fitBox, opts.fitCenter || CENTER) * (opts.dist ? 150 / opts.dist : zoom);
      scaleRef = s;
      project = (p) => {
        const dx = p[0] - CTR[0], dy = p[1] - CTR[1], dz = p[2] - CTR[2];
        return [
          cx + (dx * frame.right[0] + dy * frame.right[1]) * K_CAM * s,
          cy + (dx * frame.up[0] + dy * frame.up[1] + dz * frame.up[2]) * K_CAM * s
        ];
      };
      depthOf = (p) => {
        const dx = p[0] - CTR[0], dy = p[1] - CTR[1], dz = p[2] - CTR[2];
        return dx * frame.view[0] + dy * frame.view[1] + dz * frame.view[2];
      };
    }
    canvas._cam = { yaw, pitch, cx, cy, cam: camMode, scale: scaleRef, center: CENTER.slice(), dist: camDist };
    canvas._eye = eye;
    canvas._project = project;

    if (opts.grid) { drawWorldGrid(ctx, project); drawAxes(ctx, project); } // 物体模式下的网格底 + 世界坐标轴

    // shadow
    if (opts.shadow === true && camMode !== 'free') {
      const c = project([20, 20, 1]);
      drawGroundShadow(ctx, c[0], c[1] + scaleRef * 1.4, scaleRef * 11, scaleRef * 3.2);
    }

    // painter order: far -> near
    const drawList = [];
    for (const v of opts.voxels || TANK.voxels) {
      const tr = transforms ? transforms[v.part] : null;
      const c = tr ? tr.pt([v.x + 0.5, v.y + 0.5, v.z + 0.5]) : [v.x + 0.5, v.y + 0.5, v.z + 0.5];
      drawList.push({ v, tr, depth: depthOf(c), pos: c });
    }
    drawList.sort((a, b) => (perspMode ? b.depth - a.depth : a.depth - b.depth));

    const edge = opts.edges !== false;
    const hi = opts.highlight || null;
    const faceSink = opts.faces || null;

    // 包围盒棱：近处三条（相邻两面均朝相机）不画；背面棱先画（随后被模型遮住），轮廓棱最后画
    let boxSil = [];
    const solidBoxes = opts.outlineSolid
      ? (Array.isArray(opts.outlineSolid) ? opts.outlineSolid : [opts.outlineSolid])
      : [];
    for (const raw of solidBoxes) {
      const b = raw && raw.box ? raw.box : raw;
      const col = raw && raw.active ? 'rgba(255,172,64,.95)' : 'rgba(224,98,60,.9)';
      const cs = [];
      for (let i = 0; i < 8; i++) {
        cs.push([i & 1 ? b.mx[0] : b.mn[0], i & 2 ? b.mx[1] : b.mn[1], i & 4 ? b.mx[2] : b.mn[2]]);
      }
      const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1];
      const NX = [-1, 0, 0], NY = [0, -1, 0], NZ = [0, 0, -1];
      const edges = [
        [0, 1, NY, NZ], [0, 2, NX, NZ], [0, 4, NX, NY],
        [1, 3, X, NZ], [1, 5, X, NY], [2, 3, Y, NZ],
        [2, 6, NX, Y], [3, 7, X, Y], [4, 5, NY, Z],
        [4, 6, NX, Z], [5, 7, X, Z], [6, 7, Y, Z]
      ];
      const c = [(b.mn[0] + b.mx[0]) / 2, (b.mn[1] + b.mx[1]) / 2, (b.mn[2] + b.mx[2]) / 2];
      const toEye = perspMode && eye ? [eye[0] - c[0], eye[1] - c[1], eye[2] - c[2]] : [frame.view[0], frame.view[1], frame.view[2]];
      const front = (n) => n[0] * toEye[0] + n[1] * toEye[1] + n[2] * toEye[2] > 1e-6;
      const back = [], sil = [];
      for (const [ai, bi, n1, n2] of edges) {
        const f1 = front(n1), f2 = front(n2);
        if (f1 && f2) continue;
        const seg = [project(cs[ai]), project(cs[bi])];
        (f1 || f2 ? sil : back).push(seg);
      }
      if (back.length) {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.lineWidth = 1.3;
        ctx.setLineDash([]);
        ctx.beginPath();
        for (const [A, B] of back) { ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); }
        ctx.stroke();
        ctx.restore();
      }
      for (const seg of sil) boxSil.push({ seg, col });
    }
    for (const item of drawList) {
      const { v, tr } = item;
      for (let f = 0; f < 6; f++) {
        const face = FACES[f];
        let n = face.n;
        if (tr) n = tr.nrm(n);
        const dot = n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2];
        const facing = perspMode
          ? n[0] * (eye[0] - item.pos[0]) + n[1] * (eye[1] - item.pos[1]) + n[2] * (eye[2] - item.pos[2])
          : n[0] * frame.view[0] + n[1] * frame.view[1] + n[2] * frame.view[2];
        if (facing <= 0.02) continue; // faces pointing away from camera
        const inten = 0.58 + 0.42 * Math.max(0, dot);

        let fill;
        if (mode === 'normal') {
          fill = normalRGB(n, 0.45 + 0.55 * inten);
        } else if (mode === 'flat') {
          fill = v.c;
        } else {
          fill = shade(v.c, inten);
        }

        const pts = [];
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const c = face.v[k];
          let p = [v.x + c[0], v.y + c[1], v.z + c[2]];
          if (tr) p = tr.pt(p);
          const q = project(p, item.zc);
          pts.push(q);
          if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
        }
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        if (faceSink) faceSink.push({ x: v.x, y: v.y, z: v.z, face: f, part: v.part, obj: v.obj, depth: item.depth, poly: pts });
        if (edge) {
          ctx.strokeStyle = 'rgba(8,10,12,.16)';
          ctx.lineWidth = Math.max(0.4, scaleRef * 0.055);
          ctx.stroke();
        }
      }
    }

    // 选中的面：直接重绘拾取到的多边形，保证与光标一致
    if (opts.highlightPoly) {
      const poly = opts.highlightPoly;
      ctx.beginPath();
      for (let i = 0; i < poly.length; i++) {
        const q = poly[i];
        if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(240,166,60,.55)';
      ctx.fill();
      ctx.strokeStyle = '#ffe9c4';
      ctx.lineWidth = Math.max(1.2, scaleRef * 0.1);
      ctx.stroke();
    }

    // 物体模式：选中物体的包围盒（可多个）
    const dashBoxes = opts.outline
      ? (Array.isArray(opts.outline) ? opts.outline : [opts.outline])
      : [];
    for (const raw of dashBoxes) {
      const b = raw && raw.box ? raw.box : raw;
      const col = raw && raw.active ? 'rgba(255,172,64,.95)' : 'rgba(226,96,58,.9)';
      const pts = [];
      for (let i = 0; i < 8; i++) {
        pts.push(project([
          i & 1 ? b.mx[0] : b.mn[0],
          i & 2 ? b.mx[1] : b.mn[1],
          i & 4 ? b.mx[2] : b.mn[2]
        ]));
      }
      const edges = [[0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]];
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = raw && raw.active ? 1.6 : 1.3;
      ctx.setLineDash([4, 3]);
      for (const [a, c] of edges) {
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[c][0], pts[c][1]);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 编辑模式：轮廓棱最后画，保证压在模型之上也只在轮廓处
    if (boxSil.length) {
      ctx.save();
      ctx.lineWidth = 1.6;
      ctx.setLineDash([]);
      const groups = new Map();
      for (const { seg, col } of boxSil) {
        if (!groups.has(col)) groups.set(col, []);
        groups.get(col).push(seg);
      }
      for (const [col, segs] of groups) {
        ctx.strokeStyle = col;
        ctx.beginPath();
        for (const [A, B] of segs) { ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); }
        ctx.stroke();
      }
      ctx.restore();
    }
    // pivot markers
    if (opts.pivots) {
      for (const [name, p] of Object.entries(TANK.pivots)) {
        const q = project(p);
        ctx.strokeStyle = name === 'turret' ? '#62c7ff' : '#f0a63c';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(q[0], q[1], 6, 0, Math.PI * 2);
        ctx.moveTo(q[0] - 9, q[1]); ctx.lineTo(q[0] + 9, q[1]);
        ctx.moveTo(q[0], q[1] - 9); ctx.lineTo(q[0], q[1] + 9);
        ctx.stroke();
        ctx.fillStyle = 'rgba(10,13,17,.8)';
        ctx.font = '8px "Cascadia Mono", monospace';
        ctx.fillText(name.toUpperCase(), q[0] + 9, q[1] - 5);
      }
    }
  }

  /* ---- 体素拾取：按绘制顺序记录的面做屏幕空间命中测试 ---- */

  const FACE_LABEL = ['+X', '−X', '+Y', '−Y', '+Z', '−Z'];
  const CAM_LABEL = { persp: '透视', free: '自由', ortho: '正交', iso: '等轴' };

  function inQuad(px, py, poly) {
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const a = poly[i], b = poly[(i + 1) % 4];
      const cr = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (cr === 0) continue;
      const sgn = cr > 0 ? 1 : -1;
      if (!sign) sign = sgn;
      else if (sgn !== sign) return false;
    }
    return true;
  }

  function pickFace(faces, px, py, ignore) {
    if (!faces || !faces.length) return null;
    for (let i = faces.length - 1; i >= 0; i--) {
      const f = faces[i];
      const p = f.poly;
      const minX = Math.min(p[0][0], p[1][0], p[2][0], p[3][0]);
      const maxX = Math.max(p[0][0], p[1][0], p[2][0], p[3][0]);
      const minY = Math.min(p[0][1], p[1][1], p[2][1], p[3][1]);
      const maxY = Math.max(p[0][1], p[1][1], p[2][1], p[3][1]);
      if (px < minX || px > maxX || py < minY || py > maxY) continue;
      if (ignore && ignore.has(f.x + ',' + f.y + ',' + f.z)) {
        // 光标压在本次新增的体素上：告诉调用方“被自己挡住”，不要落到后面的包围盒
        if (inQuad(px, py, p)) return { blocked: true };
        continue;
      }
      if (inQuad(px, py, p)) return { x: f.x, y: f.y, z: f.z, face: f.face, part: f.part, obj: f.obj, poly: p.slice() };
    }
    return null;
  }
  function drawOrtho(canvas, axis, opts = {}) {
    if (!canvas) return;
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    const voxels = opts.voxels || TANK.voxels;

    let minA = Infinity, maxA = -Infinity, minB = Infinity, maxB = -Infinity;
    for (const v of voxels) {
      const a = axis === 'top' ? v.x : v.x;
      const b = axis === 'top' ? v.y : v.z;
      minA = Math.min(minA, a); maxA = Math.max(maxA, a);
      minB = Math.min(minB, b); maxB = Math.max(maxB, b);
    }
    const pad = 4;
    const s = Math.min((w - pad * 2) / (maxA - minA + 1), (h - pad * 2) / (maxB - minB + 1));
    const ox = (w - (maxA - minA + 1) * s) / 2 - minA * s;
    const oy = (h - (maxB - minB + 1) * s) / 2;

    const sorted = voxels.slice().sort((a, b) => {
      if (axis === 'top') return a.z - b.z;
      if (axis === 'front') return a.y - b.y;
      return a.x - b.x;
    });
    for (const v of sorted) {
      const a = v.x, b = axis === 'top' ? v.y : v.z;
      let fill = v.c;
      if (axis === 'top') fill = shade(v.c, 0.9);
      else if (axis === 'front') fill = shade(v.c, 1);
      else fill = shade(v.c, 0.72);
      ctx.fillStyle = fill;
      ctx.fillRect(ox + a * s, oy + (maxB - b) * s, s + 0.4, s + 0.4);
    }
  }

  /* ------------------------------------------------------ page: model canvas */

  const orbit = { yaw: -0.62, pitch: 0, panX: 0, panY: 0, zoom: 1 };

  /* 中键 = 旋转；Shift + 中键 = 平移；滚轮 = 缩放；左键 = 拾取/绘制 */
  function attachOrbit(canvas, render, state = orbit, hooks = {}) {
    if (!canvas) return;
    const drag = { active: false, mode: null, x: 0, y: 0, id: -1 };
    canvas.style.cursor = 'crosshair';
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    canvas.addEventListener('mousedown', (e) => { if (e.button === 1) e.preventDefault(); });

    canvas.addEventListener('pointerdown', (e) => {
      if (e.button === 1) {
        e.preventDefault();
        drag.active = true;
        drag.mode = e.shiftKey ? 'pan' : 'orbit';
        drag.x = e.clientX; drag.y = e.clientY; drag.id = e.pointerId;
        try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = 'grabbing';
        canvas.style.cursor = drag.mode === 'pan' ? 'move' : 'grabbing';
        hooks.onDragStart && hooks.onDragStart();
      } else if (e.button === 0 && hooks.onPick) {
        hooks.onPick(e);
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (drag.active) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        drag.x = e.clientX; drag.y = e.clientY;
        if (drag.mode === 'orbit') {
          state.yaw -= dx * 0.008;
          if (state.cam !== 'iso') {
            const PITCH_MAX = Math.PI / 2 - 1e-4; // ±90°（俯角/仰角上限）
            state.pitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, (state.pitch || 0) + dy * 0.006));
          }
        } else if (hooks.onPan) {
          hooks.onPan(dx, dy);
        } else {
          state.panX = (state.panX || 0) + dx;
          state.panY = (state.panY || 0) + dy;
        }
        if (hooks.onViewChange) hooks.onViewChange();
        render();
        return;
      }
      if (hooks.onHover) hooks.onHover(e);
    });

    const end = (e) => {
      if (!drag.active) return;
      drag.active = false;
      drag.mode = null;
      if (e && drag.id >= 0 && canvas.hasPointerCapture(drag.id)) canvas.releasePointerCapture(drag.id);
      drag.id = -1;
      canvas.style.cursor = 'crosshair';
      hooks.onDragEnd && hooks.onDragEnd();
    };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('auxclick', (e) => { if (e.button === 1) e.preventDefault(); });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (hooks.onWheel) {
        hooks.onWheel(e);
        if (hooks.onViewChange) hooks.onViewChange();
        render();
        return;
      }
      state.zoom = Math.min(2.5, Math.max(0.3, state.zoom * (e.deltaY < 0 ? 1.08 : 0.925)));
      if (hooks.onViewChange) hooks.onViewChange();
      render();
    }, { passive: false });
  }

  function initModelViewport() {
    const canvas = $('#modelCanvas');
    if (!canvas) return;
    const state = { cam: 'persp', yaw: -0.62, pitch: Math.PI / 6, focal: (() => { const v = Number(localStorage.getItem('vf.focal')); return v >= 12 && v <= 200 ? v : 58; })(), panX: 0, panY: 0, zoom: 1, dist: 150, eye: null, pivot: SCENE.center.slice(), fitBox: SCENE.box, grid: true, snap: false, syncEdit: localStorage.getItem('vf.syncEdit') === '1', mode: 'object', active: 'grizzly', selected: 'grizzly', sel: ['grizzly'] };
    const tip = $('#vpTip');
    const stCursor = $('#stCursor');

    // ——— 多选：state.sel 存物体 id 列表，state.selected/active 始终等于主选中 ———
    const selIds = () => (state.sel || []).filter((id) => SCENE.objects.some((o) => o.id === id));
    const selObjs = () => selIds().map((id) => SCENE.objects.find((o) => o.id === id)).filter(Boolean);
    const syncSelUI = () => {
      const ids = selIds();
      $$('[data-obj]').forEach((r) => {
        r.classList.toggle('active', ids.includes(r.dataset.obj));
        r.classList.toggle('primary', r.dataset.obj === state.selected);
      });
    };
    const setSel = (ids, primary) => {
      const valid = [...new Set(ids)].filter((id) => SCENE.objects.some((o) => o.id === id));
      state.sel = valid;
      state.selected = valid.length ? (primary && valid.includes(primary) ? primary : valid[valid.length - 1]) : null;
      state.active = state.selected;
      syncSelUI();
    };
    let hover = null;
    let frame = 0;
    let faceList = [];
    let lastMouse = null;

    const paintPoly = (poly) => {
      if (!poly) return;
      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < poly.length; i++) {
        const q = poly[i];
        if (i === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(240,166,60,.62)';
      ctx.fill();
      ctx.strokeStyle = '#ffe9c4';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    };

    const showHover = (h) => {
      const same = (!h && !hover) || (h && hover && h.x === hover.x && h.y === hover.y && h.z === hover.z && h.face === hover.face);
      hover = h;
      canvas._hover = h;
      if (tip) {
        if (h) {
          tip.hidden = false;
          tip.textContent = `${h.x}, ${h.y}, ${h.z} · ${FACE_LABEL[h.face]}${h.wall ? ' · 边界' : ''}`;
          if (lastMouse) {
            tip.style.left = (lastMouse.px + 14) + 'px';
            tip.style.top = (lastMouse.py + 12) + 'px';
          }
        } else if (!same) {
          tip.hidden = true;
        }
      }
      if (same) return;
      if (stCursor) stCursor.textContent = h ? `${h.x}, ${h.y}, ${h.z}` : '—';
      const ex = document.getElementById('editX');
      const ey = document.getElementById('editY');
      const ez = document.getElementById('editZ');
      if (ex) ex.textContent = h ? String(h.x) : '—';
      if (ey) ey.textContent = h ? String(h.y) : '—';
      if (ez) ez.textContent = h ? String(h.z) : '—';
    };

    const render = () => {
      frame = 0;
      faceList = [];
      const editing = state.mode === 'edit';
      const sel = selObjs();
      const primary = SCENE.objects.find((o) => o.id === state.active) || sel[0] || SCENE.objects[0];
      drawModel(canvas, {
        voxels: editing ? sel.flatMap((o) => o.voxels) : SCENE.all,
        // 相机取景始终按整个世界计算：切换模式只换内容，不动相机
        fitBox: state.fitBox || SCENE.box,
        fitCenter: SCENE.center,
        center: state.pivot,
        outline: editing ? null : sel.map((o) => ({ box: o.box, active: o.id === state.selected })),
        outlineSolid: editing ? sel.map((o) => ({ box: o.box, active: o.id === state.selected })) : null,
        occludeVoxels: editing ? primary.voxels : null,
        cam: state.cam,
        eye: state.eye,
        grid: state.grid && state.mode === 'object',
        yaw: state.yaw,
        pitch: state.pitch,
        panX: state.panX,
        panY: state.panY,
        zoom: state.zoom,
        dist: state.dist,
        focal: state.focal,
        edges: true,
        faces: faceList
      });
      drawToolGizmo();
      document.body.classList.toggle('xform-tool-edit', state.mode === 'edit' && state.tool !== 'select');
      const hv = document.getElementById('hudView');
      if (hv) {
        const name = CAM_LABEL[state.cam] || state.cam;
        const distNow = state.dist;
        hv.textContent = state.cam === 'iso'
          ? name + ' · 俯角 30° · ' + Math.round(state.yaw * 180 / Math.PI) + '°'
          : name + ' · ' + Math.round(state.yaw * 180 / Math.PI) + '° / ' + Math.round(state.pitch * 180 / Math.PI) + '°';
      }
      const cd = document.getElementById('camDist');
      if (cd) cd.textContent = '距 ' + Math.round(state.dist);
      drawAxisGizmo(document.getElementById('axisGizmo'), state.yaw, state.pitch, state.cam === 'persp' || state.cam === 'free');
      if (painting && lastMouse) {
        // 落笔未松手：跳过本次新增的体素重新拾取；没有别的可落面时保持原高亮
        let h = null;
        if (effMode() === 'remove') h = pickFace(strokeGhosts, lastMouse.px, lastMouse.py);
        if (!h) h = pickAny(lastMouse.px, lastMouse.py, strokeIgnore);
        if (h) {
          strokeHit = h;
          hover = h;
          paintPoly(h.poly);
          showHover(h);
        } else if (strokeHit) {
          paintPoly(strokeHit.poly);
          showHover(strokeHit);
        }
      } else if (lastMouse) {
        if (state.mode === 'edit' && state.tool !== 'select') {
          if (tip) tip.hidden = true;
          showHover(null);
        } else {
          const h = pickAny(lastMouse.px, lastMouse.py);
          paintPoly(h && h.poly);
          showHover(h);
        }
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
    /* 旋转 / 缩放围绕「当前物体中心」：拖拽或滚轮后把该点钉回原屏幕位置 */
    const activePivot = () => {
      const o = SCENE.objects.find((x) => x.id === state.active) || SCENE.objects[0];
      return [(o.box.mn[0] + o.box.mx[0]) / 2, (o.box.mn[1] + o.box.mx[1]) / 2, (o.box.mn[2] + o.box.mx[2]) / 2];
    };
    let dragAnchor = null;
    let justPanned = false;
    const anchorFix = () => {
      if (state.cam === 'free' || !dragAnchor || !canvas._project) return;
      const p = canvas._project(activePivot());
      if (!p) return;
      const dx = dragAnchor[0] - p[0], dy = dragAnchor[1] - p[1];
      if (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01) return;
      state.panX = (state.panX || 0) + dx;
      state.panY = (state.panY || 0) + dy;
    };
    /* 自由视角：W/S 沿视线前后，A/D 横移，Q 上 / E 下（世界 Z） */
    const held = new Set();
    let moveRaf = 0;
    const stopMove = () => { if (moveRaf) cancelAnimationFrame(moveRaf); moveRaf = 0; held.clear(); };
    const moveTick = () => {
      moveRaf = 0;
      if (state.cam !== 'free' || !state.eye) return;
      const fr = cameraFrame(state.yaw, state.pitch);
      const sp = 1.4;
      const f = [-fr.view[0], -fr.view[1], -fr.view[2]];
      let dx = 0, dy = 0, dz = 0;
      const ax = (v, k) => { dx += v[0] * k; dy += v[1] * k; dz += v[2] * k; };
      if (held.has('w')) ax(f, sp);
      if (held.has('s')) ax(f, -sp);
      if (held.has('d')) ax(fr.right, sp);
      if (held.has('a')) ax(fr.right, -sp);
      if (held.has('q')) dz -= sp;
      if (held.has('e')) dz += sp;
      if (!dx && !dy && !dz) return;
      state.eye = [state.eye[0] + dx, state.eye[1] + dy, state.eye[2] + dz];
      lastMouse = null;
      hover = null;
      if (tip) tip.hidden = true;
      render();
      moveRaf = requestAnimationFrame(moveTick);
    };
    document.addEventListener('keydown', (e) => {
      if (state.cam !== 'free') return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : '';
      if (!'wasdqe'.includes(k)) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      e.preventDefault();
      held.add(k);
      if (!moveRaf) moveRaf = requestAnimationFrame(moveTick);
    });
    document.addEventListener('keyup', (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : '';
      held.delete(k);
    });
    window.addEventListener('blur', () => held.clear());
    /* ---------------- 笔刷 / 撤销 / 重做 ---------------- */

    const brush = { mode: 'add', shape: 'box', size: 2, axis: 'free', sym: { x: true, y: false, z: false } };
    const BRUSH_KEY = 'vf.brush';
    const saveBrush = () => {
      try { localStorage.setItem(BRUSH_KEY, JSON.stringify(brush)); } catch (_) {}
    };
    try {
      const saved = JSON.parse(localStorage.getItem(BRUSH_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (['add', 'remove', 'paint'].includes(saved.mode)) brush.mode = saved.mode;
        if (['box', 'sphere', 'line', 'plane'].includes(saved.shape)) brush.shape = saved.shape;
        if (Number(saved.size) >= 1 && Number(saved.size) <= 12) brush.size = Number(saved.size);
        if (['free', 'x', 'y', 'z'].includes(saved.axis)) brush.axis = saved.axis;
        if (saved.sym && typeof saved.sym === 'object') {
          brush.sym = { x: !!saved.sym.x, y: !!saved.sym.y, z: !!saved.sym.z };
        }
      }
    } catch (_) {}
    const undoStack = [];
    const redoStack = [];
    const objById = (id) => SCENE.objects.find((o) => o.id === id) || SCENE.objects[0];
    const voxKey = (x, y, z) => x + ',' + y + ',' + z;

    function objIndex(obj) {
      if (!obj._map) {
        obj._map = new Map();
        for (const v of obj.voxels) obj._map.set(voxKey(v.x, v.y, v.z), v);
      }
      return obj._map;
    }

    function putVoxel(obj, x, y, z, val) {
      const bx = obj.box;
      if (bx) {
        const lo = [Math.ceil(bx.mn[0] - 1e-6), Math.ceil(bx.mn[1] - 1e-6), Math.ceil(bx.mn[2] - 1e-6)];
        const hi = [Math.ceil(bx.mx[0] - 1e-6) - 1, Math.ceil(bx.mx[1] - 1e-6) - 1, Math.ceil(bx.mx[2] - 1e-6) - 1];
        if (x < lo[0] || y < lo[1] || z < lo[2] || x > hi[0] || y > hi[1] || z > hi[2]) return;
      }
      const map = objIndex(obj);
      const k = voxKey(x, y, z);
      const cur = map.get(k) || null;
      if (!val) {
        if (cur) {
          map.delete(k);
          const i = obj.voxels.indexOf(cur);
          if (i >= 0) obj.voxels.splice(i, 1);
        }
      } else if (cur) {
        cur.c = val.c; cur.ci = val.ci; cur.n = val.n;
      } else {
        const nv = { x, y, z, c: val.c, ci: val.ci, n: val.n, part: val.part };
        obj.voxels.push(nv);
        map.set(k, nv);
      }
      return cur;
    }

    function refreshScene() {
      SCENE = buildScene(SCENE.objects);
      render();
      const txt = SCENE.all.length.toLocaleString('en-US').replace(/,/g, ' ');
      const hv = document.getElementById('hudVox');
      if (hv) hv.textContent = txt;
      const sv = document.getElementById('statusVox');
      if (sv) sv.textContent = txt;
    }

    function syncTreeMeta() {
      const m = document.getElementById('treeMeta');
      if (m) m.textContent = SCENE.objects.length + ' 物体';
    }

    function refreshAll() {
      state.fitBox = null;
      refreshScene();
      state.fitBox = SCENE.box;
      render();
      syncObjButtons();
      syncBoxInputs();
      syncTreeMeta();
    }

    // ---- 光标模式：选择 / 移动 / 旋转 / 缩放 ----
    const TOOL_CURSOR = { select: 'crosshair', move: 'move', rotate: 'grab', scale: 'nwse-resize' };
    const TOOL_KEYS = { object: 'vf.tool.object', edit: 'vf.tool.edit' };
    // 物体模式 / 编辑模式各存一套光标模式，互不干扰
    const TOOL_BY_MODE = {
      object: localStorage.getItem('vf.tool.object') || localStorage.getItem('vf.tool') || 'select',
      edit: localStorage.getItem('vf.tool.edit') || 'select'
    };
    const toolModeKey = () => (state.mode === 'edit' ? 'edit' : 'object');
    const setToolCursor = () => { if (canvas) canvas.style.cursor = TOOL_CURSOR[state.tool] || 'crosshair'; };
    function syncToolButtons() {
      document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === state.tool));
      setToolCursor();
    }
    function setTool(t) {
      state.tool = t;
      state.rotLabel = null;
      const mk = toolModeKey();
      TOOL_BY_MODE[mk] = t;
      localStorage.setItem(TOOL_KEYS[mk], t);
      syncToolButtons();
    }
    function syncToolForMode() {
      state.tool = TOOL_BY_MODE[toolModeKey()];
      state.rotLabel = null;
      syncToolButtons();
    }
    document.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => {
      setTool(b.dataset.tool);
      render();
      const label = { select: '选择 / 绘制', move: '移动', rotate: '旋转', scale: '缩放' }[b.dataset.tool] || b.dataset.tool;
      toast((state.mode === 'edit' ? '编辑模式' : '物体模式') + '光标：' + label);
    }));

    const cloneBox = (b) => ({ mn: b.mn.slice(), mx: b.mx.slice() });
    const cloneVox = (v) => ({ x: v.x, y: v.y, z: v.z, ci: v.ci, c: v.c, n: v.n });
    function snapSig(o) {
      let s = 0;
      for (const v of o.voxels) s += v.x * 3 + v.y * 5 + v.z * 7 + v.ci * 11;
      return s + ':' + o.voxels.length + ':' + o.box.mn.join(',') + ':' + o.box.mx.join(',');
    }
    const snapshotObjs = (objs) => objs.map((o) => ({ id: o.id, box: cloneBox(o.box), voxels: o.voxels.map(cloneVox) }));
    const refreshXform = () => { refreshScene(); syncBoxInputs(); syncTreeMeta(); };

    function restoreSnapshot(snaps) {
      for (const s of snaps) {
        const o = SCENE.objects.find((x) => x.id === s.id);
        if (!o) continue;
        o.box = cloneBox(s.box);
        o.voxels = s.voxels.map(cloneVox);
        delete o._map;
        recomputeNormals(o.voxels);
      }
      refreshXform();
    }

    const editMode = () => state.mode === 'edit';

    function shiftObjects(objs, d) {
      for (const o of objs) {
        o.voxels.forEach((v) => { v.x += d[0]; v.y += d[1]; v.z += d[2]; });
        if (!editMode()) {
          o.box.mn = [o.box.mn[0] + d[0], o.box.mn[1] + d[1], o.box.mn[2] + d[2]];
          o.box.mx = [o.box.mx[0] + d[0], o.box.mx[1] + d[1], o.box.mx[2] + d[2]];
        }
        delete o._map;
      }
      refreshXform();
    }

    function shiftObjectsAxis(objs, axis, step) {
      const k = axis === 0 ? 'x' : axis === 1 ? 'y' : 'z';
      for (const o of objs) {
        o.voxels.forEach((v) => { v[k] += step; });
        if (!editMode()) { o.box.mn[axis] += step; o.box.mx[axis] += step; } else { expandBoxToVoxels(o); }
        delete o._map;
      }
      refreshXform();
    }

    // 只扩不缩：编辑模式里体素被推到盒外时，把包围盒补全到能包住它们
    function expandBoxToVoxels(o) {
      if (!o.voxels.length) return;
      let mn0 = 1e9, mn1 = 1e9, mn2 = 1e9, mx0 = -1e9, mx1 = -1e9, mx2 = -1e9;
      for (const v of o.voxels) {
        mn0 = Math.min(mn0, v.x); mn1 = Math.min(mn1, v.y); mn2 = Math.min(mn2, v.z);
        mx0 = Math.max(mx0, v.x + 1); mx1 = Math.max(mx1, v.y + 1); mx2 = Math.max(mx2, v.z + 1);
      }
      o.box.mn = [Math.min(o.box.mn[0], mn0), Math.min(o.box.mn[1], mn1), Math.min(o.box.mn[2], mn2)];
      o.box.mx = [Math.max(o.box.mx[0], mx0), Math.max(o.box.mx[1], mx1), Math.max(o.box.mx[2], mx2)];
    }

    function fitBoxToVoxels(o) {
      if (!o.voxels.length) return;
      let mn0 = 1e9, mn1 = 1e9, mn2 = 1e9, mx0 = -1e9, mx1 = -1e9, mx2 = -1e9;
      for (const v of o.voxels) {
        mn0 = Math.min(mn0, v.x); mn1 = Math.min(mn1, v.y); mn2 = Math.min(mn2, v.z);
        mx0 = Math.max(mx0, v.x + 1); mx1 = Math.max(mx1, v.y + 1); mx2 = Math.max(mx2, v.z + 1);
      }
      o.box = { mn: [mn0, mn1, mn2], mx: [mx0, mx1, mx2] };
    }

    // 连续角度旋转（度）：从快照重算，避免累计漂移；编辑模式不改包围盒
    function applyRotate(base, angle, axis, pivot) {
      const rad = angle * Math.PI / 180, co = Math.cos(rad), si = Math.sin(rad);
      for (const snap of base) {
        const o = SCENE.objects.find((x) => x.id === snap.id);
        if (!o) continue;
        const map = new Map();
        for (const v of snap.voxels) {
          const px = v.x + 0.5 - pivot[0], py = v.y + 0.5 - pivot[1], pz = v.z + 0.5 - pivot[2];
          let nx = px, ny = py, nz = pz;
          if (axis === 0) { ny = py * co - pz * si; nz = py * si + pz * co; }
          else if (axis === 1) { nx = px * co + pz * si; nz = pz * co - px * si; }
          else { nx = px * co - py * si; ny = px * si + py * co; }
          const X = Math.round(pivot[0] + nx - 0.5), Y = Math.round(pivot[1] + ny - 0.5), Z = Math.round(pivot[2] + nz - 0.5);
          map.set(X + ',' + Y + ',' + Z, { x: X, y: Y, z: Z, ci: v.ci, c: v.c, n: v.n });
        }
        o.voxels = [...map.values()];
        delete o._map;
        recomputeNormals(o.voxels);
        if (!editMode()) {
          fitBoxToVoxels(o);
          // 旋转原点钉住：把整数化带来的包围盒中心漂移补回，保证 gizmo 原点不动
          const cx = (o.box.mn[0] + o.box.mx[0]) / 2, cy = (o.box.mn[1] + o.box.mx[1]) / 2, cz = (o.box.mn[2] + o.box.mx[2]) / 2;
          const dx = Math.round(pivot[0] - cx), dy = Math.round(pivot[1] - cy), dz = Math.round(pivot[2] - cz);
          if (dx || dy || dz) {
            for (const v of o.voxels) { v.x += dx; v.y += dy; v.z += dz; }
            o.box.mn = [o.box.mn[0] + dx, o.box.mn[1] + dy, o.box.mn[2] + dz];
            o.box.mx = [o.box.mx[0] + dx, o.box.mx[1] + dy, o.box.mx[2] + dz];
          }
        } else {
          expandBoxToVoxels(o);
        }
      }
      refreshXform();
    }

    function scaleEdit(objs, base, factor, axes, pivot) {
      for (const snap of base) {
        const o = SCENE.objects.find((x) => x.id === snap.id);
        if (!o) continue;
        const map = new Map();
        for (const v of snap.voxels) {
          const px = v.x + 0.5 - pivot[0], py = v.y + 0.5 - pivot[1], pz = v.z + 0.5 - pivot[2];
          const nx = axes.includes(0) ? px * factor : px;
          const ny = axes.includes(1) ? py * factor : py;
          const nz = axes.includes(2) ? pz * factor : pz;
          const X = Math.round(pivot[0] + nx - 0.5), Y = Math.round(pivot[1] + ny - 0.5), Z = Math.round(pivot[2] + nz - 0.5);
          map.set(X + ',' + Y + ',' + Z, { x: X, y: Y, z: Z, ci: v.ci, c: v.c, n: v.n });
        }
        o.voxels = [...map.values()];
        delete o._map;
        recomputeNormals(o.voxels);
        expandBoxToVoxels(o);
      }
      refreshXform();
    }

    function scaleObjectsTo(base, factor, axes) {
      for (const snap of base) {
        const o = SCENE.objects.find((x) => x.id === snap.id);
        if (!o) continue;
        const mn = snap.box.mn.slice();
        const size = [snap.box.mx[0] - mn[0], snap.box.mx[1] - mn[1], snap.box.mx[2] - mn[2]];
        const n = [0, 1, 2].map((i) => (axes.includes(i) ? Math.max(1, Math.min(200, Math.round(size[i] * factor))) : size[i]));
        const mx = [mn[0] + n[0], mn[1] + n[1], mn[2] + n[2]];
        o.box = { mn, mx };
        o.voxels = snap.voxels
          .filter((v) => v.x >= mn[0] && v.x < mx[0] && v.y >= mn[1] && v.y < mx[1] && v.z >= mn[2] && v.z < mx[2])
          .map(cloneVox);
        delete o._map;
        recomputeNormals(o.voxels);
      }
      refreshXform();
    }

    function scaleObjects(objs, step) {
      if (editMode()) {
        for (const o of objs) {
          const f = Math.max(0.1, Math.min(10, 1 + step * 0.1));
          const map = new Map();
          for (const v of o.voxels) {
            const X = Math.round(v.x * f), Y = Math.round(v.y * f), Z = Math.round(v.z * f);
            map.set(X + ',' + Y + ',' + Z, { x: X, y: Y, z: Z, ci: v.ci, c: v.c, n: v.n });
          }
          o.voxels = [...map.values()];
          delete o._map;
          recomputeNormals(o.voxels);
        }
        refreshXform();
        return;
      }
      for (const o of objs) {
        const size = [o.box.mx[0] - o.box.mn[0], o.box.mx[1] - o.box.mn[1], o.box.mx[2] - o.box.mn[2]];
        const ns = size.map((s) => Math.max(1, Math.min(200, s + step)));
        o.box.mx = [o.box.mn[0] + ns[0], o.box.mn[1] + ns[1], o.box.mn[2] + ns[2]];
        o.voxels = o.voxels.filter((v) => v.x >= o.box.mn[0] && v.x < o.box.mx[0] && v.y >= o.box.mn[1] && v.y < o.box.mx[1] && v.z >= o.box.mn[2] && v.z < o.box.mx[2]);
        delete o._map;
        recomputeNormals(o.voxels);
      }
      refreshXform();
    }

    let xform = null;
    function finishXform(cancel) {
      if (!xform) return;
      const x = xform;
      xform = null;
      state.rotLabel = null;
      canvas.removeEventListener('pointermove', onXformMove, true);
      canvas.removeEventListener('pointerup', endXform, true);
      canvas.removeEventListener('pointercancel', endXform, true);
      try { if (canvas.hasPointerCapture(x.id)) canvas.releasePointerCapture(x.id); } catch (_) {}
      setToolCursor();
      if (cancel) { if (x.snaps) restoreSnapshot(x.snaps); toast('已取消变换'); return; }
      if (!x.moved || !x.snaps) return;
      const nowObjs = selObjs();
      const same = nowObjs.length === x.snaps.length && nowObjs.every((o) => {
        const b = x.snaps.find((sn) => sn.id === o.id);
        return b && snapSig(b) === snapSig(o);
      });
      if (same) return;
      const after = snapshotObjs(nowObjs);
      const label = { move: '移动物体', rotate: '旋转物体', scale: '缩放物体' }[x.tool] || '变换物体';
      pushHistory({ label, undo: () => restoreSnapshot(x.snaps), redo: () => restoreSnapshot(after) });
    }
    function endXform() { finishXform(false); }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && xform) { e.preventDefault(); finishXform(true); }
    });

    function onXformMove(e) {
      if (!xform || e.pointerId !== xform.id) return;
      e.preventDefault();
      if (!xform.started) {
        if (Math.hypot(e.clientX - xform.sx, e.clientY - xform.sy) < 3) return;
        xform.started = true;
      }
      const dx = e.clientX - xform.x, dy = e.clientY - xform.y;
      xform.x = e.clientX; xform.y = e.clientY;
      const objs = selObjs();
      if (!objs.length) return;
      if (!xform.snaps) xform.snaps = snapshotObjs(objs);
      const cam = canvas._cam || {};
      const s = cam.s || cam.scale || 20;
      if (xform.tool === 'move') {
        if (xform.axis != null && xform.dir) {
          const d = (dx * xform.dir[0] + dy * xform.dir[1]) / s;
          xform.accX = (xform.accX || 0) + d;
          const st = Math.round(xform.accX);
          if (st) { xform.accX -= st; xform.moved = true; shiftObjectsAxis(objs, xform.axis, st); }
        } else {
          const fr = cameraFrame(state.yaw, state.pitch);
          const fx = -fr.view[0], fy = -fr.view[1];
          const len = Math.hypot(fx, fy) || 1;
          const fwd = [fx / len, fy / len];
          xform.accX = (xform.accX || 0) + fr.right[0] * (dx / s) + fwd[0] * (-dy / s);
          xform.accY = (xform.accY || 0) + fr.right[1] * (dx / s) + fwd[1] * (-dy / s);
          const stepX = Math.round(xform.accX), stepY = Math.round(xform.accY);
          if (stepX || stepY) { xform.accX -= stepX; xform.accY -= stepY; xform.moved = true; shiftObjects(objs, [stepX, stepY, 0]); }
        }
      } else if (xform.tool === 'rotate') {
        let da = 0;
        if (xform.axis != null) {
          const g = canvas._gizmo;
          const rr = canvas.getBoundingClientRect();
          const cx = g ? rr.left + g.screen[0] : xform.x, cy = g ? rr.top + g.screen[1] : xform.y;
          const ang = Math.atan2(e.clientY - cy, e.clientX - cx);
          da = ang - (xform.lastAng == null ? ang : xform.lastAng);
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          xform.lastAng = ang;
          da = da * 180 / Math.PI;
        } else {
          da = dx * 0.45;
        }
        xform.angle = (xform.angle || 0) + da;
        let angShown = xform.angle;
        if (state.snap) angShown = Math.round(angShown / 15) * 15;
        xform.angleShown = angShown;
        state.rotLabel = Math.round(angShown) + '°' + (state.snap ? ' · 15°吸附' : '');
        xform.moved = xform.moved || Math.abs(angShown) > 0.05;
        applyRotate(xform.snaps, angShown, xform.axis == null ? 2 : xform.axis, xform.pivot);
      } else if (xform.tool === 'scale') {
        const d = xform.axis != null && xform.dir
          ? (dx * xform.dir[0] + dy * xform.dir[1]) / 40
          : -dy / 40;
        xform.accX = (xform.accX || 0) + d;
        const steps = Math.round(xform.accX);
        if (steps !== (xform.steps || 0)) {
          xform.steps = steps;
          xform.moved = true;
          const factor = Math.pow(1.1, steps);
          const axes = xform.axis != null ? [xform.axis] : [0, 1, 2];
          if (editMode()) scaleEdit(selObjs(), xform.snaps, factor, axes, xform.pivot);
          else scaleObjectsTo(xform.snaps, factor, axes);
        }
      }
    }

    function beginXform(e, handle) {
      const objs = selObjs();
      if (!objs.length) { toast('先用选择光标选中物体'); return; }
      const hk = handle ? handle.kind : null;
      const g = canvas._gizmo;
      xform = {
        tool: state.tool,
        axis: handle && handle.axis != null ? handle.axis : null,
        handle: hk,
        dir: handle && handle.dx != null ? [handle.dx, handle.dy] : null,
        lastAng: hk === 'ring' && g ? (() => { const rr = canvas.getBoundingClientRect(); return Math.atan2(e.clientY - (rr.top + g.screen[1]), e.clientX - (rr.left + g.screen[0])); })() : null,
        id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY,
        accX: 0, accY: 0, moved: false, started: false, snaps: null,
        pivot: g ? g.pivot.slice() : unionBox(objs).c, angle: 0, steps: 0
      };
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      canvas.style.cursor = 'grabbing';
      canvas.addEventListener('pointermove', onXformMove, true);
      canvas.addEventListener('pointerup', endXform, true);
      canvas.addEventListener('pointercancel', endXform, true);
    }

    state.tool = TOOL_BY_MODE[toolModeKey()];
    syncToolButtons();

    // ---- 变换光标的三轴 Gizmo（Blender 风格） ----
    const AXIS_RGB = [[240, 106, 106], [95, 211, 141], [98, 199, 255]];
    let gizmoHits = [];

    function unionBox(objs) {
      const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
      for (const o of objs) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], o.box.mn[i]); mx[i] = Math.max(mx[i], o.box.mx[i]); }
      return { mn, mx, c: [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2] };
    }

    function drawToolGizmo() {
      gizmoHits = [];
      if (state.tool === 'select') return;
      const objs = selObjs();
      if (!objs.length) return;
      const proj = canvas._project;
      if (!proj) return;
      const ctx = canvas.getContext('2d');
      const ub = unionBox(objs);
      const piv = (xform && xform.tool === 'rotate' && xform.pivot) ? xform.pivot : ub.c;
      const pc = proj(piv);
      if (!pc) return;
      const L = 60;
      const ends = [];
      const FALL = [[1, 0.15], [0.45, -0.9], [-0.55, -0.85]];
      for (let a = 0; a < 3; a++) {
        const d = [0, 0, 0]; d[a] = 14;
        const q = proj([piv[0] + d[0], piv[1] + d[1], piv[2] + d[2]]);
        let dx = q ? q[0] - pc[0] : 0, dy = q ? q[1] - pc[1] : 0;
        let len = Math.hypot(dx, dy);
        if (len < 8) { dx = FALL[a][0]; dy = FALL[a][1]; len = Math.hypot(dx, dy); }
        dx /= len; dy /= len;
        ends[a] = { dx, dy, ex: pc[0] + dx * L, ey: pc[1] + dy * L };
      }
      ctx.save();
      ctx.lineCap = 'round';
      const hov = lastMouse ? hitGizmo(lastMouse.px, lastMouse.py) : null;
      const isHi = (axis) => !!(hov && hov.axis === axis);
      if (state.tool === 'rotate') {
        // 三个环分别位于各自轴垂直的平面内；屏幕尺寸固定为 76/64/52（红>绿>蓝）
        const RING_R = [76, 64, 52];
        const UI = [[0, 1, 0], [1, 0, 0], [1, 0, 0]];
        const VI = [[0, 0, 1], [0, 0, 1], [0, 1, 0]];
        for (let a = 0; a < 3; a++) {
          const rgb = AXIS_RGB[a].join(',');
          ctx.strokeStyle = `rgba(${rgb},${isHi(a) ? 1 : 0.86})`;
          ctx.lineWidth = isHi(a) ? 3.4 : 2;
          ctx.beginPath();
          const u = UI[a], v = VI[a];
          const rel = [];
          let maxR = 0;
          for (let t = 0; t <= 48; t++) {
            const ang = (t / 48) * Math.PI * 2;
            const q = proj([
              piv[0] + u[0] * Math.cos(ang) + v[0] * Math.sin(ang),
              piv[1] + u[1] * Math.cos(ang) + v[1] * Math.sin(ang),
              piv[2] + u[2] * Math.cos(ang) + v[2] * Math.sin(ang)
            ]);
            if (!q) { rel.push(null); continue; }
            const rx = q[0] - pc[0], ry = q[1] - pc[1];
            maxR = Math.max(maxR, Math.hypot(rx, ry));
            rel.push([rx, ry]);
          }
          const k = maxR > 6 ? RING_R[a] / maxR : RING_R[a];
          const pts = [];
          let started = false;
          for (const r of rel) {
            if (!r) { started = false; continue; }
            const x = pc[0] + r[0] * k, y = pc[1] + r[1] * k;
            if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
            pts.push([x, y]);
          }
          ctx.stroke();
          gizmoHits.push({ kind: 'ring', axis: a, cx: pc[0], cy: pc[1], pts, r: RING_R[a] });
        }
        ctx.strokeStyle = 'rgba(226,233,241,.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pc[0], pc[1], 88, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        for (let a = 0; a < 3; a++) {
          const e = ends[a];
          if (!e) continue;
          const rgb = AXIS_RGB[a].join(',');
          ctx.strokeStyle = `rgba(${rgb},${isHi(a) ? 1 : 0.95})`;
          ctx.lineWidth = isHi(a) ? 3.4 : 2.2;
          ctx.beginPath();
          ctx.moveTo(pc[0], pc[1]);
          ctx.lineTo(e.ex, e.ey);
          ctx.stroke();
          ctx.fillStyle = rgb.startsWith('rgb') ? rgb : `rgb(${rgb})`;
          if (state.tool === 'move') {
            const s = isHi(a) ? 1.25 : 1;
            const hx = e.ex + e.dx * 5, hy = e.ey + e.dy * 5;
            ctx.beginPath();
            ctx.moveTo(hx + e.dx * 8 * s, hy + e.dy * 8 * s);
            ctx.lineTo(hx - e.dy * 4.5 * s, hy + e.dx * 4.5 * s);
            ctx.lineTo(hx + e.dy * 4.5 * s, hy - e.dx * 4.5 * s);
            ctx.closePath();
            ctx.fill();
            gizmoHits.push({ kind: 'moveAxis', axis: a, x: e.ex, y: e.ey, dx: e.dx, dy: e.dy, cx: pc[0], cy: pc[1] });
          } else {
            const s = isHi(a) ? 11 : 9;
            ctx.fillRect(e.ex - s / 2, e.ey - s / 2, s, s);
            gizmoHits.push({ kind: 'scaleAxis', axis: a, x: e.ex, y: e.ey, dx: e.dx, dy: e.dy, cx: pc[0], cy: pc[1] });
          }
        }
      }
      if (state.tool === 'move') {
        const planes = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
        for (const [a, b, n] of planes) {
          if (!ends[a] || !ends[b]) continue;
          const qx = pc[0] + (ends[a].dx + ends[b].dx) * 26;
          const qy = pc[1] + (ends[a].dy + ends[b].dy) * 26;
          const rgb = AXIS_RGB[n].join(',');
          ctx.fillStyle = `rgba(${rgb},.55)`;
          ctx.fillRect(qx - 4, qy - 4, 8, 8);
          ctx.strokeStyle = `rgba(${rgb},.9)`;
          ctx.lineWidth = 1;
          ctx.strokeRect(qx - 4, qy - 4, 8, 8);
          gizmoHits.push({ kind: 'movePlane', axis: null, x: qx, y: qy, cx: pc[0], cy: pc[1], plane: [a, b] });
        }
      }
      ctx.fillStyle = '#f0a63c';
      ctx.beginPath();
      ctx.arc(pc[0], pc[1], 3, 0, Math.PI * 2);
      ctx.fill();
      if (state.tool === 'scale') {
        ctx.strokeStyle = 'rgba(226,233,241,.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(pc[0], pc[1], 76, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (state.rotLabel) {
        ctx.font = '11px ui-monospace, monospace';
        ctx.fillStyle = 'rgba(240,166,60,.95)';
        ctx.fillText(state.rotLabel, pc[0] + 84, pc[1] - 46);
      }
      ctx.restore();
      canvas._gizmo = { pivot: piv, screen: pc, hits: gizmoHits.slice() };
    }

    function hitGizmo(px, py) {
      const g = canvas._gizmo;
      if (!g) return null;
      let best = null;
      for (const h of g.hits) {
        if (h.kind === 'ring') {
          if (!h.pts || h.pts.length < 2) continue;
          let dmin = 1e9;
          for (let i = 1; i < h.pts.length; i++) {
            const p0 = h.pts[i - 1], p1 = h.pts[i];
            const vx = p1[0] - p0[0], vy = p1[1] - p0[1];
            const t = Math.max(0, Math.min(1, ((px - p0[0]) * vx + (py - p0[1]) * vy) / (vx * vx + vy * vy || 1)));
            const d = Math.hypot(px - (p0[0] + vx * t), py - (p0[1] + vy * t));
            if (d < dmin) dmin = d;
          }
          if (dmin < 9 && (!best || dmin < best.score)) best = { ...h, score: dmin };
        } else if (h.kind === 'movePlane') {
          const d = Math.hypot(px - h.x, py - h.y);
          if (d < 9 && (!best || d < best.score)) best = { ...h, score: d };
        } else {
          // 点到线段的距离
          const vx = h.x - h.cx, vy = h.y - h.cy;
          const t = Math.max(0, Math.min(1, ((px - h.cx) * vx + (py - h.cy) * vy) / (vx * vx + vy * vy || 1)));
          const d = Math.hypot(px - (h.cx + vx * t), py - (h.cy + vy * t));
          if (d < 10 && (!best || d < best.score)) best = { ...h, score: d };
        }
      }
      return best;
    }

    function scaleObjectsAxis(objs, axis, step) {
      for (const o of objs) {
        const mn = o.box.mn.slice(), mx = o.box.mx.slice();
        if (editMode()) {
          const f = Math.max(0.2, Math.min(5, 1 + step * 0.1));
          const map = new Map();
          for (const v of o.voxels) {
            const p = [v.x, v.y, v.z];
            p[axis] = Math.round(p[axis] * f);
            map.set(p.join(','), { x: p[0], y: p[1], z: p[2], ci: v.ci, c: v.c, n: v.n });
          }
          o.voxels = [...map.values()];
          delete o._map;
          recomputeNormals(o.voxels);
          expandBoxToVoxels(o);
          continue;
        }
        const n = Math.max(1, Math.min(200, mx[axis] - mn[axis] + step));
        mx[axis] = mn[axis] + n;
        o.box.mx = mx;
        o.voxels = o.voxels.filter((v) => v.x >= mn[0] && v.x < mx[0] && v.y >= mn[1] && v.y < mx[1] && v.z >= mn[2] && v.z < mx[2]);
        delete o._map;
        recomputeNormals(o.voxels);
      }
      refreshXform();
    }

    let stroke = null;
    let painting = false;
    let strokeStart = null;
    let strokeHit = null;
    let strokeMode = null;
    const effMode = () => strokeMode || brush.mode;
    const strokeIgnore = new Set();
    const strokeGhosts = [];
    // 删除后“假装体素还在”：把它朝向相机的所有面都记为 ghost，光标在这块的任何一侧都保持高亮
    const ghostFacesOf = (h) => {
      if (h.wall) return [];
      const fr = cameraFrame(state.yaw, state.pitch);
      const cx = h.x + 0.5, cy = h.y + 0.5, cz = h.z + 0.5;
      const toEye = state.eye
        ? [state.eye[0] - cx, state.eye[1] - cy, state.eye[2] - cz]
        : fr.view;
      const out = [];
      FACES.forEach((f, fi) => {
        const dot = f.n[0] * toEye[0] + f.n[1] * toEye[1] + f.n[2] * toEye[2];
        if (dot <= 0.02) return;
        const poly = f.v.map((q) => canvas._project([h.x + q[0], h.y + q[1], h.z + q[2]]));
        if (poly.some((p) => !p)) return;
        out.push({ x: h.x, y: h.y, z: h.z, face: fi, part: h.part, poly });
      });
      return out;
    };

    function beginStroke() { stroke = new Map(); strokeIgnore.clear(); strokeGhosts.length = 0; }

    function recordChange(obj, x, y, z) {
      if (!stroke) return;
      const k = obj.id + ':' + voxKey(x, y, z);
      if (stroke.has(k)) return;
      const cur = objIndex(obj).get(voxKey(x, y, z));
      stroke.set(k, { objId: obj.id, x, y, z, before: cur ? { ...cur } : null });
    }

    window.__brush = () => ({ undo: undoStack.length, redo: redoStack.length, voxels: SCENE.all.length, brush: JSON.parse(JSON.stringify(brush)) });

    function commitStroke() {
      if (!stroke) return;
      if (!stroke.size) { stroke = null; return; }
      const changes = [...stroke.values()];
      changes.forEach((c) => {
        const v = objIndex(objById(c.objId)).get(voxKey(c.x, c.y, c.z));
        c.after = v ? { ...v } : null;
      });
      pushHistory({
        label: `笔刷 · ${changes.length} 体素`,
        undo: () => { for (let i = changes.length - 1; i >= 0; i--) applyChange(changes[i], 'before'); },
        redo: () => { for (const c of changes) applyChange(c, 'after'); }
      });
      stroke = null;
      refreshScene();
      toast(`笔刷 · ${changes.length} 体素`);
    }

    function pushHistory(cmd) {
      undoStack.push(cmd);
      if (undoStack.length > 120) undoStack.shift();
      redoStack.length = 0;
      syncUndoButtons();
      const st = document.getElementById('docState');
      if (st) { st.textContent = '未保存'; st.classList.add('warn'); st.classList.remove('good'); }
    }

    function applyChange(c, which) {
      const obj = objById(c.objId);
      const v = c[which];
      putVoxel(obj, c.x, c.y, c.z, v ? { ...v, part: v.part || obj.parts[0] } : null);
    }

    function syncUndoButtons() {
      const u = document.getElementById('undoBtn'), r = document.getElementById('redoBtn');
      if (u) u.disabled = undoStack.length === 0;
      if (r) r.disabled = redoStack.length === 0;
    }

    function markDirty() {
      const st = document.getElementById('docState');
      if (!st) return;
      st.textContent = '未保存';
      st.classList.add('warn');
      st.classList.remove('good');
    }

    function undo() {
      const cmd = undoStack.pop();
      if (!cmd) { toast('没有可撤销的操作'); return; }
      cmd.undo();
      redoStack.push(cmd);
      refreshScene();
      syncUndoButtons();
      markDirty();
      toast((cmd.label || '操作') + ' · 已撤销');
    }

    function redo() {
      const cmd = redoStack.pop();
      if (!cmd) { toast('没有可重做的操作'); return; }
      cmd.redo();
      undoStack.push(cmd);
      refreshScene();
      syncUndoButtons();
      markDirty();
      toast((cmd.label || '操作') + ' · 已重做');
    }

    function faceNormal(idx) { return FACES[idx] ? FACES[idx].n : [0, 0, 1]; }

    function mirrorCells(cells, bb) {
      const out = cells.slice();
      if (!bb) { const ob = activeObj(); bb = ob ? ob.box : SCENE.box; }
      const cx = (bb.mn[0] + bb.mx[0]) / 2, cy = (bb.mn[1] + bb.mx[1]) / 2, cz = (bb.mn[2] + bb.mx[2]) / 2;
      cells.forEach(([x, y, z]) => {
        if (brush.sym.x) out.push([Math.round(2 * cx - x - 1), y, z]);
        if (brush.sym.y) out.push([x, Math.round(2 * cy - y - 1), z]);
        if (brush.sym.z) out.push([x, y, Math.round(2 * cz - z - 1)]);
      });
      return out;
    }

    function brushCells(h) {
      const n = faceNormal(h.face);
      const base = (effMode() === 'add' && !h.wall)
        ? [h.x + n[0], h.y + n[1], h.z + n[2]]
        : [h.x, h.y, h.z];
      if (brush.axis !== 'free' && strokeStart) {
        const ai = { x: 0, y: 1, z: 2 }[brush.axis];
        for (let i = 0; i < 3; i++) if (i !== ai) base[i] = strokeStart[i];
      }
      const s = Math.max(1, Math.min(12, brush.size));
      const half = (s - 1) / 2;
      const cells = [];
      if (brush.shape === 'line') {
        const a = strokeStart || base;
        const steps = Math.max(Math.abs(base[0] - a[0]), Math.abs(base[1] - a[1]), Math.abs(base[2] - a[2]), 1);
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          cells.push([
            Math.round(a[0] + (base[0] - a[0]) * t),
            Math.round(a[1] + (base[1] - a[1]) * t),
            Math.round(a[2] + (base[2] - a[2]) * t)
          ]);
        }
      } else if (brush.shape === 'plane') {
        const ai = n[0] ? 0 : n[1] ? 1 : 2;
        for (let du = Math.floor(-half); du <= Math.ceil(half); du++)
          for (let dv = Math.floor(-half); dv <= Math.ceil(half); dv++) {
            const c = base.slice();
            const axes = [0, 1, 2].filter((i) => i !== ai);
            c[axes[0]] += du; c[axes[1]] += dv;
            cells.push(c);
          }
      } else if (brush.shape === 'sphere') {
        const r = s / 2;
        for (let dx = -r; dx <= r; dx++)
          for (let dy = -r; dy <= r; dy++)
            for (let dz = -r; dz <= r; dz++) {
              if (dx * dx + dy * dy + dz * dz > r * r + 0.01) continue;
              cells.push([Math.round(base[0] + dx), Math.round(base[1] + dy), Math.round(base[2] + dz)]);
            }
      } else {
        const lo = -Math.floor(s / 2), hi = Math.floor((s - 1) / 2);
        for (let dx = lo; dx <= hi; dx++)
          for (let dy = lo; dy <= hi; dy++)
            for (let dz = lo; dz <= hi; dz++)
              cells.push([base[0] + dx, base[1] + dy, base[2] + dz]);
      }
      const seen = new Set();
      const mbox = (objById(h.obj) || activeObj() || {}).box;
      return mirrorCells(cells, mbox).filter(([x, y, z]) => {
        if (x < 0 || y < 0 || z < 0 || x > 63 || y > 63 || z > 63) return false;
        const k = voxKey(x, y, z);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    }

    // 编辑模式：射线打到包围盒内壁时，命中贴身的那一格（用于在空边界上放体素）
    function pickBoxWall(px, py) {
      const o = activeObj();
      const cm = canvas._cam;
      if (!o || !cm) return null;
      const box = o.box;
      const fr = cameraFrame(state.yaw, state.pitch);
      const w = canvas.clientWidth || 1, hh = canvas.clientHeight || 1;
      const ex = px - cm.cx, ey = py - cm.cy;
      let ox, oy, oz, dx, dy, dz;
      if (state.cam === 'persp' || state.cam === 'free') {
        const eye = canvas._eye;
        if (!eye) return null;
        const f = Math.min(w, hh) * (state.focal || 58) / 24;
        ox = eye[0]; oy = eye[1]; oz = eye[2];
        dx = -fr.view[0] + fr.right[0] * ex / f + fr.up[0] * ey / f;
        dy = -fr.view[1] + fr.right[1] * ex / f + fr.up[1] * ey / f;
        dz = -fr.view[2] + fr.right[2] * ex / f + fr.up[2] * ey / f;
      } else {
        const s = cm.scale || 1;
        const u = ex / (K_CAM * s), v = ey / (K_CAM * s);
        ox = cm.center[0] + fr.right[0] * u + fr.up[0] * v + fr.view[0] * 400;
        oy = cm.center[1] + fr.right[1] * u + fr.up[1] * v + fr.view[1] * 400;
        oz = cm.center[2] + fr.right[2] * u + fr.up[2] * v + fr.view[2] * 400;
        dx = -fr.view[0]; dy = -fr.view[1]; dz = -fr.view[2];
      }
      const org = [ox, oy, oz], dir = [dx, dy, dz];
      let t0 = -Infinity, t1 = Infinity, exitAxis = -1;
      for (let a = 0; a < 3; a++) {
        if (Math.abs(dir[a]) < 1e-9) {
          if (org[a] < box.mn[a] || org[a] > box.mx[a]) return null;
          continue;
        }
        const ta = (box.mn[a] - org[a]) / dir[a];
        const tb = (box.mx[a] - org[a]) / dir[a];
        const lo = Math.min(ta, tb), hi = Math.max(ta, tb);
        if (lo > t0) t0 = lo;
        if (hi < t1) { t1 = hi; exitAxis = a; }
      }
      // 只用“远侧”的内壁：射线从背面穿出包围盒的那一面；面向摄像机的三面不参与拾取
      if (exitAxis < 0 || t0 < 0 || t1 <= t0) return null;
      const p = [org[0] + dir[0] * t1, org[1] + dir[1] * t1, org[2] + dir[2] * t1];
      const n = [0, 0, 0];
      n[exitAxis] = dir[exitAxis] > 0 ? 1 : -1;

      const lo = [Math.ceil(box.mn[0] - 1e-6), Math.ceil(box.mn[1] - 1e-6), Math.ceil(box.mn[2] - 1e-6)];
      const hi = [Math.ceil(box.mx[0] - 1e-6) - 1, Math.ceil(box.mx[1] - 1e-6) - 1, Math.ceil(box.mx[2] - 1e-6) - 1];
      const cell = [
        Math.max(lo[0], Math.min(hi[0], Math.floor(p[0] - n[0] * 0.5))),
        Math.max(lo[1], Math.min(hi[1], Math.floor(p[1] - n[1] * 0.5))),
        Math.max(lo[2], Math.min(hi[2], Math.floor(p[2] - n[2] * 0.5)))
      ];
      const fi = FACES.findIndex((f) => f.n[0] === n[0] && f.n[1] === n[1] && f.n[2] === n[2]);
      const face = fi >= 0 ? fi : 4;
      const poly = FACES[face].v.map((q) => canvas._project([cell[0] + q[0], cell[1] + q[1], cell[2] + q[2]]));
      return { x: cell[0], y: cell[1], z: cell[2], face, part: o.parts[0], wall: true, poly };
    }

    function pickAny(px, py, ignore) {
      const h = pickFace(faceList, px, py, ignore);
      if (h && h.blocked) return null;
      if (h) return h;
      if (state.mode === 'edit') return pickBoxWall(px, py);
      return null;
    }
    function voxelAt(h) {
      if (!h) return null;
      const k = voxKey(h.x, h.y, h.z);
      for (const o of SCENE.objects) {
        const v = objIndex(o).get(k);
        if (v) return v;
      }
      return null;
    }

    function eyedrop(px, py) {
      const h = pickFace(faceList, px, py);
      const v = voxelAt(h);
      if (!v) { toast('此处没有体素'); return; }
      const ci = typeof v.ci === 'number' ? v.ci : nearestPaletteIndex(v.c);
      const grid = document.getElementById('palette');
      if (grid) selectPalette(ci, grid);
      toast('取色 IDX ' + String(ci).padStart(3, '0') + ' · ' + String(PALETTE[ci]).toUpperCase());
    }

    function applyBrush(h) {
      if (!h) return;
      const obj = objById(h.obj || SCENE.byPart[h.part] || state.active);
      if (!obj) return;
      const cells = brushCells(h);
      const n = faceNormal(h.face);
      const color = PALETTE[paletteSel] || '#b8b0a0';
      // 多选编辑：以命中物体为基准，把同一笔按各自包围盒最小角的偏移同步到其它选中物体
      const targets = state.mode !== 'edit'
        ? [obj]
        : (state.syncEdit && selObjs().length > 1 ? selObjs() : [obj]);
      const ctr = (o) => o.box ? [(o.box.mn[0] + o.box.mx[0]) / 2, (o.box.mn[1] + o.box.mx[1]) / 2, (o.box.mn[2] + o.box.mx[2]) / 2] : [0, 0, 0];
      const base = ctr(obj);
      for (const t of targets) {
        const tc = ctr(t);
        const off = [Math.round(tc[0] - base[0]), Math.round(tc[1] - base[1]), Math.round(tc[2] - base[2])];
        const part = t.parts.includes(h.part) ? h.part : t.parts[0];
        cells.forEach(([x0, y0, z0]) => {
          const x = x0 + off[0], y = y0 + off[1], z = z0 + off[2];
          recordChange(t, x, y, z);
          if (effMode() === 'add') {
            putVoxel(t, x, y, z, { c: color, ci: paletteSel, n: n.slice(), part });
            if (painting) strokeIgnore.add(x + ',' + y + ',' + z);
          } else if (effMode() === 'remove') {
            putVoxel(t, x, y, z, null);
          } else {
            const cur = objIndex(t).get(voxKey(x, y, z));
            if (cur) putVoxel(t, x, y, z, { c: color, ci: paletteSel, n: cur.n, part });
          }
        });
      }
      refreshScene();
    }

    /* 笔刷面板绑定（设定持久化到 localStorage['vf.brush']） */
    const brushPanel = document.querySelector('.area-brush');
    if (brushPanel) {
      const modes = [...brushPanel.querySelectorAll('.tool-col .tool')];
      const modeKeys = ['add', 'remove', 'paint'];
      modes.forEach((b, i) => b.addEventListener('click', () => {
        if (state.mode === 'edit' && state.tool !== 'select') return;
        brush.mode = modeKeys[i];
        modes.forEach((x) => x.classList.toggle('on', x === b));
        saveBrush();
      }));
      // 增加/移除：只在“按住”时显示暗色描边（其余按钮不显示焦点黑框）
      modes.forEach((b) => {
        const on = () => b.classList.add('pressing');
        const off = () => b.classList.remove('pressing');
        b.addEventListener('pointerdown', on);
        b.addEventListener('pointerup', off);
        b.addEventListener('pointercancel', off);
        b.addEventListener('pointerleave', off);
        b.addEventListener('blur', off);
      });
      const shapes = [...brushPanel.querySelectorAll('.tool-grid.c2 .tool')];
      const shapeKeys = ['box', 'sphere', 'line', 'plane'];
      shapes.forEach((b, i) => b.addEventListener('click', () => {
        brush.shape = shapeKeys[i];
        shapes.forEach((x) => x.classList.toggle('on', x === b));
        saveBrush();
      }));
      const size = brushPanel.querySelector('#brushSize');
      const sizeVal = size && size.parentElement && size.parentElement.querySelector('.val');
      if (size) {
        size.value = String(brush.size);
        if (sizeVal) sizeVal.textContent = String(brush.size);
        size.addEventListener('input', () => {
          brush.size = Number(size.value) || 1;
          if (sizeVal) sizeVal.textContent = size.value;
          saveBrush();
        });
      }
      const sym = [...brushPanel.querySelectorAll('.check input')];
      ['x', 'y', 'z'].forEach((ax, i) => {
        if (!sym[i]) return;
        sym[i].checked = !!brush.sym[ax];
        sym[i].addEventListener('change', () => {
          brush.sym[ax] = sym[i].checked;
          saveBrush();
        });
      });
      const axisBtns = [...brushPanel.querySelectorAll('.seg button')];
      const axisKeys = ['free', 'x', 'y', 'z'];
      axisBtns.forEach((b, i) => b.addEventListener('click', () => {
        brush.axis = axisKeys[i] || 'free';
        axisBtns.forEach((x) => x.classList.toggle('on', x === b));
        saveBrush();
      }));
      // 回填上次的选中态
      modes.forEach((b, i) => b.classList.toggle('on', modeKeys[i] === brush.mode));
      shapes.forEach((b, i) => b.classList.toggle('on', shapeKeys[i] === brush.shape));
      axisBtns.forEach((b, i) => b.classList.toggle('on', axisKeys[i] === brush.axis));
    }

    const undoBtn = document.getElementById('undoBtn');
    const redoBtn = document.getElementById('redoBtn');
    if (undoBtn) undoBtn.addEventListener('click', undo);
    if (redoBtn) redoBtn.addEventListener('click', redo);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Alt') { e.preventDefault(); canvas.style.cursor = 'copy'; }
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
    });
    document.addEventListener('keyup', (e) => {
      if (e.key === 'Alt') canvas.style.cursor = '';
    });

    // ---- Ctrl + 左键拖动体素：按判定轴整格移动，包围盒不变，越界从对侧绕回 ----
    let voxDrag = null;
    const wrapIdx = (v, mn, n) => (n <= 0 ? v : mn + (((v - mn) % n) + n) % n);

    function beginVoxelDrag(e) {
      const o = activeObj();
      if (!o || !hover) return false;
      const cell = o.voxels.find((v) => v.x === hover.x && v.y === hover.y && v.z === hover.z);
      if (!cell) return false;
      const rect = canvas.getBoundingClientRect();
      voxDrag = {
        o, id: e.pointerId, x: e.clientX, y: e.clientY,
        cell: { ...cell },
        base: o.voxels.map(cloneVox),
        px: e.clientX - rect.left, py: e.clientY - rect.top,
        axis: null, steps: 0, moved: false
      };
      canvas.style.cursor = 'move';
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
      canvas.addEventListener('pointermove', onVoxDragMove, true);
      canvas.addEventListener('pointerup', endVoxDrag, true);
      canvas.addEventListener('pointercancel', endVoxDrag, true);
      return true;
    }

    function applyVoxDrag() {
      const d = voxDrag;
      if (!d) return;
      const o = d.o, b = o.box;
      const size = [b.mx[0] - b.mn[0], b.mx[1] - b.mn[1], b.mx[2] - b.mn[2]];
      const map = new Map();
      for (const v of d.base) {
        if (v.x === d.cell.x && v.y === d.cell.y && v.z === d.cell.z) continue;
        map.set(v.x + ',' + v.y + ',' + v.z, v);
      }
      let tx = d.cell.x, ty = d.cell.y, tz = d.cell.z;
      if (d.steps) {
        if (d.axis === 0) tx = wrapIdx(d.cell.x + d.steps, b.mn[0], size[0]);
        else if (d.axis === 1) ty = wrapIdx(d.cell.y + d.steps, b.mn[1], size[1]);
        else tz = wrapIdx(d.cell.z + d.steps, b.mn[2], size[2]);
      }
      // 目标格被占用时不覆盖，保持原格（环绕路径被挡住）
      if (map.has(tx + ',' + ty + ',' + tz)) { tx = d.cell.x; ty = d.cell.y; tz = d.cell.z; }
      map.set(tx + ',' + ty + ',' + tz, { x: tx, y: ty, z: tz, ci: d.cell.ci, c: d.cell.c, n: d.cell.n });
      o.voxels = [...map.values()];
      delete o._map;
      recomputeNormals(o.voxels);
      d.moved = tx !== d.cell.x || ty !== d.cell.y || tz !== d.cell.z;
      refreshXform();
    }

    function onVoxDragMove(e) {
      const d = voxDrag;
      if (!d || e.pointerId !== d.id) return;
      e.preventDefault();
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      const proj = canvas._project;
      if (!proj) return;
      const piv = [d.cell.x + 0.5, d.cell.y + 0.5, d.cell.z + 0.5];
      const p0 = proj(piv);
      if (!p0) return;
      let best = null;
      for (let a = 0; a < 3; a++) {
        const u = [0, 0, 0];
        u[a] = 1;
        const p1 = proj([piv[0] + u[0], piv[1] + u[1], piv[2] + u[2]]);
        if (!p1) continue;
        const ex = p1[0] - p0[0], ey = p1[1] - p0[1];
        const len = Math.hypot(ex, ey);
        if (len < 1.5) continue;
        const steps = (dx * ex + dy * ey) / (len * len);
        if (!best || Math.abs(steps) > Math.abs(best.steps)) best = { axis: a, steps: Math.round(steps) };
      }
      if (!best) return;
      if (best.axis !== d.axis || best.steps !== d.steps) {
        d.axis = best.axis;
        d.steps = best.steps;
        applyVoxDrag();
      }
    }

    function endVoxDrag(e) {
      const d = voxDrag;
      if (!d || (e && e.pointerId !== d.id)) return;
      voxDrag = null;
      canvas.style.cursor = '';
      canvas.removeEventListener('pointermove', onVoxDragMove, true);
      canvas.removeEventListener('pointerup', endVoxDrag, true);
      canvas.removeEventListener('pointercancel', endVoxDrag, true);
      try { if (canvas.hasPointerCapture(d.id)) canvas.releasePointerCapture(d.id); } catch (_) {}
      if (!d.moved) return;
      const before = [{ id: d.o.id, box: cloneBox(d.o.box), voxels: d.base }];
      const after = snapshotObjs([d.o]);
      pushHistory({ label: '移动体素', undo: () => restoreSnapshot(before), redo: () => restoreSnapshot(after) });
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || state.mode !== 'edit') return;
      // 变换光标优先：移动/旋转/缩放的拾取与 Gizmo 操作优先于增加/移除/上色
      if (state.tool !== 'select') return;
      if (e.ctrlKey || e.metaKey) { beginVoxelDrag(e); e.preventDefault(); return; }
      const rect = canvas.getBoundingClientRect();
      if (e.altKey) {
        eyedrop(e.clientX - rect.left, e.clientY - rect.top);
        e.preventDefault();
        return;
      }
      const h = pickAny(e.clientX - rect.left, e.clientY - rect.top);
      if (!h) return;
      painting = true;
      // Shift 取反：增加模式按住 Shift 即移除，反之亦然
      strokeMode = e.shiftKey
        ? (brush.mode === 'add' ? 'remove' : brush.mode === 'remove' ? 'add' : brush.mode)
        : brush.mode;
      // 冻结本次落笔的判定面：未松手前高亮不随新增/删除的体素移动
      strokeHit = h;
      hover = h;
      strokeStart = [h.x, h.y, h.z];
      beginStroke();
      applyBrush(h);
      if (effMode() === 'remove' && !h.wall) strokeGhosts.push(...ghostFacesOf(h));
      e.preventDefault();
      schedule();
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!painting) return;
      const rect = canvas.getBoundingClientRect();
      const gx = e.clientX - rect.left, gy = e.clientY - rect.top;
      // 删除模式：本次被删掉的面按“仍然存在”参与拾取，高亮不跳到后面的面
      if (effMode() === 'remove') {
        const g = pickFace(strokeGhosts, gx, gy);
        if (g) {
          strokeHit = g;
          hover = g;
          e.preventDefault();
          schedule();
          return;
        }
      }
      // 忽略本次笔迹内新增的体素；移到别的体素面时继续高亮并落笔
      const h = pickAny(gx, gy, strokeIgnore);
      if (h) {
        strokeHit = h;
        hover = h;
        applyBrush(h);
        if (effMode() === 'remove' && !h.wall) strokeGhosts.push(...ghostFacesOf(h));
      }
      e.preventDefault();
      schedule();
    });

    window.addEventListener('pointerup', () => {
      if (!painting) return;
      painting = false;
      strokeStart = null;
      strokeHit = null;
      strokeMode = null;
      strokeIgnore.clear();
      strokeGhosts.length = 0;
      commitStroke();
    });

    attachOrbit(canvas, render, state, {
      onHover: (e) => {
        if (xform) return;
        const rect = canvas.getBoundingClientRect();
        lastMouse = { px: e.clientX - rect.left, py: e.clientY - rect.top, e };
        schedule();
      },
      onDragStart: () => {
        dragAnchor = canvas._project ? canvas._project(activePivot()) : null;
        justPanned = false;
        lastMouse = null; hover = null; if (tip) tip.hidden = true; schedule();
      },
      onPan: (dx, dy) => {
        // 所有视角：Shift+中键都平移“摄像机坐标”，不做屏幕 2D 偏移
        const fr = cameraFrame(state.yaw, state.pitch);
        const cw = canvas.clientWidth || 800, ch = canvas.clientHeight || 600;
        const persp = state.cam === 'persp' || state.cam === 'free';
        const k = persp
          ? (state.dist || 150) / (Math.min(cw, ch) * 2.4)
          : 1 / (canvas._cam && canvas._cam.scale ? canvas._cam.scale : 10);
        const ox = -fr.right[0] * dx * k - fr.up[0] * dy * k;
        const oy = -fr.right[1] * dx * k - fr.up[1] * dy * k;
        const oz = -fr.right[2] * dx * k - fr.up[2] * dy * k;
        if (state.cam === 'free' && state.eye) {
          state.eye = [state.eye[0] + ox, state.eye[1] + oy, state.eye[2] + oz];
        } else {
          // 透视/正交/等轴：平移枢轴；透视的相机与枢轴一起平移，保持朝向与距离
          state.pivot = [state.pivot[0] + ox, state.pivot[1] + oy, state.pivot[2] + oz];
          if (state.cam === 'persp' && state.eye) {
            state.eye = [state.eye[0] + ox, state.eye[1] + oy, state.eye[2] + oz];
          }
        }
        lastMouse = null;
        hover = null;
        if (tip) tip.hidden = true;
      },
      onDragEnd: () => { dragAnchor = null; },
      onViewChange: () => {
        lastMouse = null; hover = null; if (tip) tip.hidden = true;
        if (justPanned) { justPanned = false; return; }
        // 透视：相机保持在以枢轴为心的球面上（旋转视线而不是甩出画面）
        if (state.cam === 'persp' && state.eye) {
          const fr = cameraFrame(state.yaw, state.pitch);
          const d = Math.hypot(
            state.eye[0] - state.pivot[0],
            state.eye[1] - state.pivot[1],
            state.eye[2] - state.pivot[2]
          ) || 150;
          state.eye = [
            state.pivot[0] + fr.view[0] * d,
            state.pivot[1] + fr.view[1] * d,
            state.pivot[2] + fr.view[2] * d
          ];
        }
        render();
      },
      onWheel: (e) => {
        const fr = cameraFrame(state.yaw, state.pitch);
        if (state.cam === 'persp' || state.cam === 'free') {
          if (!state.eye) {
            const d0 = state.cam === 'free' ? 72 : state.dist || 150;
            state.eye = [
              state.pivot[0] + fr.view[0] * d0,
              state.pivot[1] + fr.view[1] * d0,
              state.pivot[2] + fr.view[2] * d0
            ];
          }
          // 滚轮 = 摄像机沿镜头方向前进/后退，四种模式同一套语义
          const step = (e.deltaY < 0 ? 1 : -1) * (state.cam === 'free' ? 12 : 10);
          state.eye = [
            state.eye[0] - fr.view[0] * step,
            state.eye[1] - fr.view[1] * step,
            state.eye[2] - fr.view[2] * step
          ];
          const d = Math.hypot(
            state.eye[0] - state.pivot[0],
            state.eye[1] - state.pivot[1],
            state.eye[2] - state.pivot[2]
          );
          state.dist = Math.max(16, Math.min(600, d));
          console.log('[cam] dolly(eye) ->', Math.round(state.dist));
          render();
        } else {
          // 正交/等轴没有透视视差，等效的“前进”表现为投影缩放
          state.dist = Math.min(600, Math.max(24, state.dist * (e.deltaY < 0 ? 0.82 : 1.22)));
          state.zoom = 150 / state.dist;
          console.log('[cam] dolly(ortho) ->', Math.round(state.dist));
          render();
        }
      },
      onPick: (e) => {
        const rect = canvas.getBoundingClientRect();
        if (e.altKey) { eyedrop(e.clientX - rect.left, e.clientY - rect.top); return; }
        if (state.tool !== 'select') {
          const px0 = e.clientX - rect.left, py0 = e.clientY - rect.top;
          const gh = hitGizmo(px0, py0);
          if (gh) { beginXform(e, gh); return; }
          const hh0 = pickFace(faceList, px0, py0);
          if (hh0) {
            const id0 = hh0.obj;
            const cur = selIds();
            if (e.shiftKey) {
              if (cur.includes(id0)) { const next = cur.filter((x) => x !== id0); setSel(next, next[next.length - 1] || null); }
              else setSel([...cur, id0], id0);
            } else if (!cur.includes(id0)) {
              setSel([id0], id0);
            }
            beginXform(e, null);
            return;
          }
          if (state.mode === 'object') beginMarquee(e);
          return;
        }
        const h = pickFace(faceList, e.clientX - rect.left, e.clientY - rect.top);
        if (!h) {
          if (state.mode === 'object') beginMarquee(e);
          else toast('未点中');
          return;
        }
        if (state.mode === 'object') {
          const oid = h.obj || SCENE.byPart[h.part];
          const obj = SCENE.objects.find((o) => o.id === oid);
          if (obj) {
            if (e.shiftKey) {
              const ids = selIds();
              if (obj.id === state.selected) {
                // Shift 点活动项：从选择中移除
                const next = ids.filter((x) => x !== obj.id);
                setSel(next, next[next.length - 1]);
                toast(`取消加选：${obj.name}（${selIds().length} 个）`);
              } else {
                // Shift 点其它（含已选中的非活动项）：加选并转为活动项
                const next = ids.includes(obj.id) ? ids : ids.concat(obj.id);
                setSel(next, obj.id);
                toast(`加选并设为活动项：${obj.name}（${selIds().length} 个）`);
              }
            } else {
              setSel([obj.id], obj.id);
              toast(`选中物体：${obj.name}`);
            }
            render();
            return;
          }
        }
        if (state.mode === 'edit') return; // 编辑模式由笔刷处理
        toast(`选中体素 ${h.x}, ${h.y}, ${h.z} · 面 ${FACE_LABEL[h.face]}`);
      }
    });

    // ——— 框选：物体模式左键在空白处拖动 ———
    const marquee = { active: false, x0: 0, y0: 0, x1: 0, y1: 0, shift: false, el: null };
    function updateMarquee() {
      if (!marquee.el) return;
      const x = Math.min(marquee.x0, marquee.x1), y = Math.min(marquee.y0, marquee.y1);
      const w = Math.abs(marquee.x1 - marquee.x0), h = Math.abs(marquee.y1 - marquee.y0);
      marquee.el.style.left = x + 'px';
      marquee.el.style.top = y + 'px';
      marquee.el.style.width = w + 'px';
      marquee.el.style.height = h + 'px';
    }
    function beginMarquee(e) {
      const box = canvas.closest('.vp');
      if (!box) return;
      const r = canvas.getBoundingClientRect();
      marquee.active = true;
      marquee.shift = !!e.shiftKey;
      marquee.x0 = marquee.x1 = e.clientX - r.left;
      marquee.y0 = marquee.y1 = e.clientY - r.top;
      if (!marquee.el) {
        marquee.el = document.createElement('div');
        marquee.el.className = 'marquee';
        box.appendChild(marquee.el);
      }
      marquee.el.style.display = 'block';
      updateMarquee();
    }
    function endMarquee() {
      if (!marquee.active) return;
      marquee.active = false;
      if (marquee.el) marquee.el.style.display = 'none';
      const minX = Math.min(marquee.x0, marquee.x1), maxX = Math.max(marquee.x0, marquee.x1);
      const minY = Math.min(marquee.y0, marquee.y1), maxY = Math.max(marquee.y0, marquee.y1);
      if (maxX - minX < 4 && maxY - minY < 4) {
        // Shift+点空白：保留当前选择（不清空）；普通点空白才清空
        if (!marquee.shift || !selIds().length) { setSel([], null); render(); }
        return;
      }
      if (!canvas._project) { render(); return; }
      const hits = [];
      for (const o of SCENE.objects) {
        const b = o.box;
        let a = Infinity, c = -Infinity, d = Infinity, f = -Infinity;
        for (let i = 0; i < 8; i++) {
          const q = canvas._project([i & 1 ? b.mx[0] : b.mn[0], i & 2 ? b.mx[1] : b.mn[1], i & 4 ? b.mx[2] : b.mn[2]]);
          a = Math.min(a, q[0]); c = Math.max(c, q[0]); d = Math.min(d, q[1]); f = Math.max(f, q[1]);
        }
        if (c < minX || a > maxX || f < minY || d > maxY) continue;
        hits.push(o.id);
      }
      const base = marquee.shift ? selIds() : [];
      setSel(base.concat(hits), hits[0] || base[0]);
      render();
      toast(`框选：${selIds().length} 个物体`);
    }
    document.addEventListener('pointermove', (e) => {
      if (!marquee.active) return;
      const r = canvas.getBoundingClientRect();
      marquee.x1 = e.clientX - r.left;
      marquee.y1 = e.clientY - r.top;
      updateMarquee();
    });
    document.addEventListener('pointerup', () => { if (marquee.active) endMarquee(); });

    const vpBox = canvas.closest('.vp');
    if (vpBox) {
      vpBox.addEventListener('wheel', (e) => {
        if (e.target === canvas || e.target.closest('input, select, textarea, button')) return;
        e.preventDefault();
        canvas.dispatchEvent(new WheelEvent('wheel', {
          deltaY: e.deltaY, clientX: e.clientX, clientY: e.clientY, bubbles: false, cancelable: true
        }));
      }, { passive: false });
    }
    const setMode = (m) => {
      stopMove();
      state.cam = m;
      if (m === 'iso') state.pitch = Math.PI / 6;
      const fr = cameraFrame(state.yaw, state.pitch);
      // 透视与自由都持有一个真实摄像机位置；正交/等轴没有透视视差，回到枢轴取景
      if (m === 'persp' || m === 'free') {
        const d0 = m === 'free' ? 72 : state.dist || 150;
        state.eye = [
          state.pivot[0] + fr.view[0] * d0,
          state.pivot[1] + fr.view[1] * d0,
          state.pivot[2] + fr.view[2] * d0
        ];
        state.dist = d0;
      } else {
        state.eye = null;
        state.zoom = 150 / (state.dist || 150);
      }
      $$('.cam-btn').forEach((b) => b.classList.toggle('on', b.dataset.cam === m));
      lastMouse = null; hover = null;
      if (tip) tip.hidden = true;
      render();
    };
    $$('.cam-btn').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.cam)));

    const focalInput = document.getElementById('camFocal');
    if (focalInput) {
      focalInput.value = String(Math.round(state.focal));
      const applyFocal = () => {
        const v = Math.max(12, Math.min(200, Number(focalInput.value) || 58));
        state.focal = v;
        try { localStorage.setItem('vf.focal', String(v)); } catch (_) {}
        render();
      };
      focalInput.addEventListener('input', applyFocal);
      focalInput.addEventListener('change', () => {
        focalInput.value = String(Math.round(state.focal));
        applyFocal();
      });
    }

    /* 更换调色板后重绘（颜色索引已重新对齐） */
    window.addEventListener('vf-palette', () => {
      const grid = document.getElementById('palette');
      if (grid && typeof paintPaletteGrid === 'function') paintPaletteGrid(grid);
      render();
    });

    /* 打开 / 保存 / 导出 .vex */
    const openBtn = document.getElementById('openBtn');
    const saveBtn = document.getElementById('saveBtn');
    const exportBtn = document.getElementById('exportBtn');
    const vexFile = document.getElementById('vexFile');
    let fileHandle = null;
    let currentName = 'demo-world.vex';

    const VEX_TYPES = [{ description: 'VEX 工程', accept: { 'application/json': ['.vex', '.json'] } }];

    const setDocState = (txt, ok) => {
      const st = document.getElementById('docState');
      if (!st) return;
      st.textContent = txt;
      st.classList.toggle('good', !!ok);
      st.classList.toggle('warn', !ok);
    };

    const loadVexText = async (text, name) => {
      const doc = JSON.parse(text);
      const objects = importVex(doc);
      SCENE = buildScene(objects);
      
      if (doc.palette && doc.palette.source) PALETTE_NAME = doc.palette.source;
      const pgrid = document.getElementById('palette');
      if (pgrid && typeof paintPaletteGrid === 'function') paintPaletteGrid(pgrid);
      state.pivot = SCENE.center.slice();
      state.fitBox = SCENE.box;
      state.eye = null;
      state.active = SCENE.objects[0].id;
      state.selected = SCENE.objects[0].id;
      setSel([SCENE.objects[0].id], SCENE.objects[0].id);
      lastMouse = null; hover = null;
      if (tip) tip.hidden = true;
      currentName = name;
      undoStack.length = 0; redoStack.length = 0; syncUndoButtons();
      const dn = document.getElementById('docName');
      const dm = document.getElementById('docMeta');
      if (dn) dn.textContent = name;
      if (dm) dm.textContent = objects.length + ' 物体 · ' + SCENE.all.length + ' 体素';
      const tr = document.getElementById('treeRoot');
      const tm = document.getElementById('treeMeta');
      const sf = document.getElementById('statusFile');
      if (tr) tr.textContent = '世界 · ' + name;
      if (tm) tm.textContent = objects.length + ' 物体';
      if (sf) sf.textContent = name;
      render();
      setDocState('已打开', true);
      toast('已打开 ' + name + ' · ' + objects.length + ' 物体 / ' + SCENE.all.length + ' 体素');
    };

    const saveVex = async () => {
      const doc = exportVex();
      const json = JSON.stringify(doc, null, 2);
      const name = currentName || 'project.vex';
      try {
        if (fileHandle && typeof fileHandle.createWritable === 'function') {
          const w = await fileHandle.createWritable();
          await w.write(json);
          await w.close();
          setDocState('已保存', true);
          toast('已保存到 ' + fileHandle.name + '（' + (doc.integrity ? doc.integrity.voxelCount : 0) + ' 体素）');
          return;
        }
        if (window.showSaveFilePicker) {
          fileHandle = await window.showSaveFilePicker({ suggestedName: name, types: VEX_TYPES });
          const w = await fileHandle.createWritable();
          await w.write(json);
          await w.close();
          currentName = fileHandle.name;
          const dn = document.getElementById('docName');
          if (dn) dn.textContent = currentName;
          const sf = document.getElementById('statusFile');
          if (sf) sf.textContent = currentName;
          const tr = document.getElementById('treeRoot');
          if (tr) tr.textContent = '世界 · ' + currentName;
          setDocState('已保存', true);
          toast('已保存到 ' + currentName);
          return;
        }
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        console.warn('[vf] save failed', err);
      }
      downloadText(name, json);
      setDocState('已下载', true);
      toast('当前浏览器不支持写回文件，已下载 ' + name);
    };

    if (saveBtn) saveBtn.addEventListener('click', saveVex);
    if (exportBtn) exportBtn.addEventListener('click', () => {
      const doc = exportVex();
      const name = (currentName || 'project').replace(/\.vex$/i, '') + '-export.vex';
      downloadText(name, JSON.stringify(doc, null, 2));
      toast('已导出副本 ' + name);
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveVex(); }
    });

    if (openBtn) {
      openBtn.addEventListener('click', async () => {
        if (window.showOpenFilePicker) {
          try {
            const [h] = await window.showOpenFilePicker({ types: VEX_TYPES, multiple: false });
            fileHandle = h;
            const f = await h.getFile();
            await loadVexText(await f.text(), f.name);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        if (vexFile) vexFile.click();
      });
    }
    if (vexFile) {
      vexFile.addEventListener('change', async () => {
        const f = vexFile.files && vexFile.files[0];
        if (!f) return;
        try {
          fileHandle = null;
          await loadVexText(await f.text(), f.name);
        } catch (err) {
          toast('打开失败：' + err.message);
        } finally {
          vexFile.value = '';
        }
      });
    }

    const setEditMode = (m) => {
      state.mode = m;
      syncToolForMode();
      if (m === 'edit') {
        if (!selIds().length) setSel([SCENE.objects[0].id], SCENE.objects[0].id);
        state.active = state.selected;
      }
      document.body.classList.toggle('mode-object', m === 'object');
      document.body.classList.toggle('mode-edit', m === 'edit');
      $$('.mode-btn').forEach((b) => b.classList.toggle('on', b.dataset.mode === m));
      syncObjButtons();
      syncBoxInputs();
      const hm = document.getElementById('hudMode');
      if (hm) hm.textContent = m === 'object' ? '物体' : '编辑';
      lastMouse = null; hover = null;
      if (tip) tip.hidden = true;
      render();
    };
    $$('.mode-btn').forEach((b) => b.addEventListener('click', () => setEditMode(b.dataset.mode)));
    const syncBtn = $('#syncEditBtn');
    if (syncBtn) {
      syncBtn.classList.toggle('on', !!state.syncEdit);
      syncBtn.addEventListener('click', () => {
        state.syncEdit = !state.syncEdit;
        syncBtn.classList.toggle('on', state.syncEdit);
        localStorage.setItem('vf.syncEdit', state.syncEdit ? '1' : '0');
        toast('同步编辑多物体：' + (state.syncEdit ? '开' : '关'));
      });
    }
    // 吸附：按钮常开/常关 + 按住 Ctrl 临时强制开启（Ctrl 优先），图标始终反映最终状态
    state.snapToggle = localStorage.getItem('vf.snap') === '1';
    const snapVal = document.getElementById('hudSnap');
    const snapBtn = document.getElementById('snapBtn');
    let snapCtrl = false;
    const syncSnap = () => {
      state.snap = !!(state.snapToggle || snapCtrl);
      if (snapVal) snapVal.textContent = state.snap ? '1 格' : '关';
      if (snapBtn) snapBtn.classList.toggle('on', state.snap);
      document.body.classList.toggle('snap-on', state.snap);
    };
    if (snapBtn) snapBtn.addEventListener('click', () => {
      state.snapToggle = !state.snapToggle;
      localStorage.setItem('vf.snap', state.snapToggle ? '1' : '0');
      syncSnap();
      toast('吸附：' + (state.snap ? '开' : '关'));
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Control' && !snapCtrl) { snapCtrl = true; syncSnap(); } });
    document.addEventListener('keyup', (e) => { if (e.key === 'Control' && snapCtrl) { snapCtrl = false; syncSnap(); } });
    window.addEventListener('blur', () => { if (snapCtrl) { snapCtrl = false; syncSnap(); } });
    syncSnap();
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && !e.target.closest('input, textarea, select, [contenteditable]')) {
        e.preventDefault();
        setEditMode(state.mode === 'object' ? 'edit' : 'object');
      }
    });
    $$('[data-obj]').forEach((row) => row.addEventListener('click', (e) => {
      const id = row.dataset.obj;
      if (e.shiftKey) {
        const ids = selIds();
        if (id === state.selected) {
          const next = ids.filter((x) => x !== id);
          setSel(next, next[next.length - 1]);
        } else {
          setSel(ids.includes(id) ? ids : ids.concat(id), id);
        }
      } else {
        setSel([id], id);
      }
      render();
    }));
    document.body.classList.add('mode-object');

    // —— 物体管理：+ / − / 裁到内容大小 / 包围盒尺寸 ——
    const addBtn = document.getElementById('addObjBtn');
    const delBtn = document.getElementById('delObjBtn');
    const cropBtn = document.getElementById('cropObjBtn');
    const boxInput = document.getElementById('boxSizeInput');

    function activeObj() {
      return SCENE.objects.find((o) => o.id === state.active) || SCENE.objects[0];
    }

    function syncObjButtons() {
      const editing = state.mode === 'edit';
      if (addBtn) addBtn.disabled = editing;
      if (delBtn) delBtn.disabled = editing || SCENE.objects.length <= 1;
    }

    function syncBoxInputs() {
      const o = activeObj();
      if (!o || !boxInput) return;
      const sz = [o.box.mx[0] - o.box.mn[0], o.box.mx[1] - o.box.mn[1], o.box.mx[2] - o.box.mn[2]];
      if (document.activeElement !== boxInput) {
        boxInput.value = sz.map((v) => Math.round(v)).join(' ');
      }
      const bs = document.getElementById('boxSize');
      if (bs) bs.title = '物体包围盒：' + sz.map((v) => Math.round(v)).join(' × ');
    }

    function applyBoxSize() {
      const o = activeObj();
      if (!o || !boxInput) return;
      const nums = boxInput.value.split(/[^\d]+/).filter((s) => s !== '').map((s) => parseInt(s, 10));
      if (nums.length !== 3 || nums.some((n) => !Number.isFinite(n))) {
        syncBoxInputs();
        toast('格式：宽 高 深，例如 40 40 40');
        return;
      }
      const sz = nums.map((n) => Math.max(1, Math.min(200, n)));
      const before = {
        box: { mn: o.box.mn.slice(), mx: o.box.mx.slice() },
        voxels: o.voxels.map((v) => ({ ...v }))
      };
      // 对齐到整数体素边界，并固定最小角：尺寸 ±1 只伸缩最大侧，来回切换不会漂移
      const x0 = Math.round(o.box.mn[0]);
      const y0 = Math.round(o.box.mn[1]);
      const z0 = Math.round(o.box.mn[2]);
      o.box = {
        mn: [x0, y0, z0],
        mx: [x0 + sz[0], y0 + sz[1], z0 + sz[2]]
      };
      // 包围盒即编辑边界：盒外的体素直接裁掉
      const lo = [Math.ceil(o.box.mn[0] - 1e-6), Math.ceil(o.box.mn[1] - 1e-6), Math.ceil(o.box.mn[2] - 1e-6)];
      const hi = [Math.ceil(o.box.mx[0] - 1e-6) - 1, Math.ceil(o.box.mx[1] - 1e-6) - 1, Math.ceil(o.box.mx[2] - 1e-6) - 1];
      const keep = o.voxels.filter((v) =>
        v.x >= lo[0] && v.y >= lo[1] && v.z >= lo[2] &&
        v.x <= hi[0] && v.y <= hi[1] && v.z <= hi[2]);
      const unchangedBox = before.box.mn.every((n, i) => Math.abs(n - o.box.mn[i]) < 1e-6) &&
        before.box.mx.every((n, i) => Math.abs(n - o.box.mx[i]) < 1e-6);
      if (unchangedBox && keep.length === before.voxels.length) {
        refreshScene();
        syncBoxInputs();
        syncObjButtons();
        return;
      }
      let cut = 0;
      if (keep.length !== o.voxels.length) {
        cut = o.voxels.length - keep.length;
        o.voxels = keep;
        delete o._map;
        recomputeNormals(o.voxels);
      }
      const after = {
        box: { mn: o.box.mn.slice(), mx: o.box.mx.slice() },
        voxels: o.voxels.map((v) => ({ ...v }))
      };
      const restore = (snap) => {
        o.box = { mn: snap.box.mn.slice(), mx: snap.box.mx.slice() };
        o.voxels = snap.voxels.map((v) => ({ ...v }));
        delete o._map;
        recomputeNormals(o.voxels);
        refreshScene();
        syncBoxInputs();
        syncObjButtons();
      };
      pushHistory({
        label: '包围盒 · ' + sz.join('×') + (cut ? `（裁 ${cut}）` : ''),
        undo: () => restore(before),
        redo: () => restore(after)
      });
      if (cut) toast('已裁掉包围盒外的 ' + cut + ' 个体素');
      refreshScene();
      syncBoxInputs();
      syncObjButtons();
    }
    if (boxInput) {
      boxInput.addEventListener('change', applyBoxSize);
      boxInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); boxInput.blur(); }
      });
    }

    if (addBtn) addBtn.addEventListener('click', () => {
      if (state.mode === 'edit') return;
      const n = SCENE.objects.length + 1;
      const id = 'obj' + Date.now().toString(36);
      const o = {
        id, name: '新物体 ' + n, kind: 'model', parts: [id + '-a'],
        voxels: [], box: { mn: [-20, -20, 0], mx: [20, 20, 40] }
      };
      SCENE.objects.push(o);
      state.selected = id;
      state.active = id;
      state.fitBox = null;
      refreshScene();
      state.fitBox = SCENE.box;
      render();
      syncObjButtons();
      syncBoxInputs();
      const meta = document.getElementById('treeMeta');
      if (meta) meta.textContent = SCENE.objects.length + ' 物体';
      const extra = document.getElementById('treeExtra');
      if (extra) {
        const row = document.createElement('div');
        row.className = 'tree-row';
        row.dataset.obj = id;
        row.style.setProperty('--d', 1);
        row.innerHTML = '<span class="tw"></span><span class="tlabel"></span><span class="tmeta">0 节段</span>';
        row.querySelector('.tlabel').textContent = o.name + ' · ' + id;
        row.addEventListener('click', () => {
          state.selected = id;
          $$('[data-obj]').forEach((r) => r.classList.toggle('active', r.dataset.obj === id));
          if (state.mode === 'edit') state.active = id;
          render();
        });
        extra.appendChild(row);
        const myIdx = SCENE.objects.indexOf(o);
        pushHistory({
          label: '添加物体 · ' + o.name,
          undo: () => {
            const i = SCENE.objects.findIndex((x) => x.id === id);
            if (i >= 0) SCENE.objects.splice(i, 1);
            if (row.parentElement) row.remove();
            const nx = SCENE.objects[Math.max(0, i - 1)];
            if (nx) { state.selected = nx.id; state.active = nx.id; }
            refreshAll();
          },
          redo: () => {
            if (!SCENE.objects.some((x) => x.id === id)) SCENE.objects.splice(Math.min(myIdx, SCENE.objects.length), 0, o);
            if (!row.parentElement && extra) extra.appendChild(row);
            state.selected = id; state.active = id;
            refreshAll();
          }
        });
      }
      toast('已添加物体 · 40 × 40 × 40');
    });

    function deleteActiveObject() {
      if (state.mode === 'edit') return;
      const ids = selIds().length ? selIds() : [state.selected || state.active].filter(Boolean);
      const gone = ids.map((id) => SCENE.objects.find((o) => o.id === id)).filter(Boolean);
      if (!gone.length) return;
      if (SCENE.objects.length - gone.length < 1) { toast('至少保留一个物体'); return; }
      const entries = gone.map((o) => ({
        o, idx: SCENE.objects.indexOf(o), row: document.querySelector('[data-obj="' + o.id + '"]')
      }));
      for (const e of entries) SCENE.objects.splice(SCENE.objects.indexOf(e.o), 1);
      const next = SCENE.objects[0];
      setSel([next.id], next.id);
      state.fitBox = null;
      refreshScene();
      state.fitBox = SCENE.box;
      render();
      syncObjButtons();
      syncBoxInputs();
      const extra = document.getElementById('treeExtra');
      for (const e of entries) if (e.row) e.row.remove();
      pushHistory({
        label: '删除物体 · ' + gone.map((o) => o.name).join('、'),
        undo: () => {
          entries.sort((a, b) => a.idx - b.idx);
          for (const e of entries) {
            if (!SCENE.objects.some((x) => x.id === e.o.id)) SCENE.objects.splice(Math.min(e.idx, SCENE.objects.length), 0, e.o);
            if (e.row && !e.row.parentElement && extra) extra.parentElement.insertBefore(e.row, extra);
          }
          setSel([entries[0].o.id], entries[0].o.id);
          refreshAll();
        },
        redo: () => {
          for (const e of entries) {
            const i = SCENE.objects.findIndex((x) => x.id === e.o.id);
            if (i >= 0) SCENE.objects.splice(i, 1);
            if (e.row && e.row.parentElement) e.row.remove();
          }
          if (SCENE.objects[0]) setSel([SCENE.objects[0].id], SCENE.objects[0].id);
          refreshAll();
        }
      });
      const meta = document.getElementById('treeMeta');
      if (meta) meta.textContent = SCENE.objects.length + ' 物体';
      toast('已删除物体 · ' + gone.map((o) => o.name).join('、'));
    }
    if (delBtn) delBtn.addEventListener('click', deleteActiveObject);

    // 物体模式：退格删除当前选中的物体
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Backspace') return;
      if (state.mode !== 'object') return;
      if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault();
      deleteActiveObject();
    });

    // 物体模式：Shift + D 复制选中物体（副本偏移到旁边，选择仍留在原物体）
    function duplicateSelected() {
      if (state.mode !== 'object') return;
      const ids = selIds().length ? selIds() : [state.selected || state.active].filter(Boolean);
      const srcs = ids.map((id) => SCENE.objects.find((o) => o.id === id)).filter(Boolean);
      if (!srcs.length) return;
      const extra = document.getElementById('treeExtra');
      const beforeSel = ids.slice();
      const made = [];
      for (const src of srcs) {
        const id = 'obj' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        const dx = 0;
        const copy = {
          id,
          name: src.name + ' 副本',
          kind: src.kind,
          parts: (src.parts || [id + '-a']).slice(),
          hva: src.hva ? src.hva.slice() : src.hva,
          voxels: src.voxels.map((v) => ({ x: v.x + dx, y: v.y, z: v.z, ci: v.ci, c: v.c, n: v.n })),
          box: { mn: [src.box.mn[0] + dx, src.box.mn[1], src.box.mn[2]], mx: [src.box.mx[0] + dx, src.box.mx[1], src.box.mx[2]] }
        };
        const idx = SCENE.objects.length;
        SCENE.objects.push(copy);
        let row = null;
        if (extra) {
          row = document.createElement('div');
          row.className = 'tree-row';
          row.dataset.obj = id;
          row.style.setProperty('--d', 1);
          row.innerHTML = '<span class="tw"></span><span class="tlabel"></span><span class="tmeta"></span>';
          row.querySelector('.tlabel').textContent = copy.name + ' · ' + id;
          row.querySelector('.tmeta').textContent = copy.voxels.length + ' 体素';
          row.addEventListener('click', () => setSel([id], id));
          extra.appendChild(row);
        }
        made.push({ copy, idx, row });
      }
      refreshAll();
      pushHistory({
        label: '复制物体 · ' + srcs.map((o) => o.name).join('、'),
        undo: () => {
          for (const m of made) {
            const i = SCENE.objects.indexOf(m.copy);
            if (i >= 0) SCENE.objects.splice(i, 1);
            if (m.row && m.row.parentElement) m.row.remove();
          }
          setSel(beforeSel, state.active);
          refreshAll();
        },
        redo: () => {
          for (const m of made) {
            if (SCENE.objects.includes(m.copy)) continue;
            SCENE.objects.splice(Math.min(m.idx, SCENE.objects.length), 0, m.copy);
            if (m.row && !m.row.parentElement && extra) extra.appendChild(m.row);
          }
          setSel(beforeSel, state.active);
          refreshAll();
        }
      });
      toast('已复制 ' + made.length + ' 个物体（与原物体重合，仍选中原物体）');
    }
    document.addEventListener('keydown', (e) => {
      if (!e.shiftKey || e.ctrlKey || e.metaKey) return;
      if (String(e.key).toLowerCase() !== 'd') return;
      if (state.mode !== 'object') return;
      if (e.target && e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault();
      duplicateSelected();
    });

    if (cropBtn) cropBtn.addEventListener('click', () => {
      const o = activeObj();
      if (!o) return;
      if (!o.voxels.length) { toast('当前物体没有体素，无法裁剪'); return; }
      const b = aabbOf(o.voxels);
      const beforeBox = { mn: o.box.mn.slice(), mx: o.box.mx.slice() };
      o.box = { mn: b.mn.slice(), mx: b.mx.slice() };
      const afterBox = { mn: o.box.mn.slice(), mx: o.box.mx.slice() };
      const same = beforeBox.mn.every((n, i) => Math.abs(n - afterBox.mn[i]) < 1e-6) &&
        beforeBox.mx.every((n, i) => Math.abs(n - afterBox.mx[i]) < 1e-6);
      if (!same) {
        const setBox = (bx) => {
          o.box = { mn: bx.mn.slice(), mx: bx.mx.slice() };
          refreshAll();
        };
        pushHistory({
          label: '裁到内容 · ' + o.name,
          undo: () => setBox(beforeBox),
          redo: () => setBox(afterBox)
        });
      }
      refreshScene();
      syncBoxInputs();
      syncObjButtons();
      toast('包围盒已贴合内容 · ' + (b.mx[0] - b.mn[0]) + ' × ' + (b.mx[1] - b.mn[1]) + ' × ' + (b.mx[2] - b.mn[2]));
    });

    syncObjButtons();
    syncBoxInputs();

    refreshScene();
    syncUndoButtons();
    canvas._getScene = () => SCENE;
    canvas._getState = () => state;
    canvas._getBrush = () => brush;
    canvas._pickBoxWall = pickBoxWall;
    canvas._pickAny = pickAny;
    $$('.mini canvas').forEach((c) => drawOrtho(c, c.dataset.axis));
    const ro = new ResizeObserver(() => { render(); $$('.mini canvas').forEach((c) => drawOrtho(c, c.dataset.axis)); });
    ro.observe(canvas.parentElement);
    document.addEventListener('vf:repaint', render);
  }

  function initNormalsViewport() {
    const canvas = $('#normalsCanvas');
    if (!canvas) return;
    const state = { yaw: -0.625, zoom: 1, drag: false, x: 0 };
    const render = () => drawModel(canvas, { yaw: state.yaw, pitch: state.pitch, panX: state.panX, panY: state.panY, zoom: state.zoom, mode: 'normal', edges: false });
    attachOrbit(canvas, render, state);
    render();
    new ResizeObserver(render).observe(canvas.parentElement);
  }

  function initHvaViewport() {
    const canvas = $('#hvaCanvas');
    if (!canvas) return;
    const state = { yaw: -0.62, zoom: 1, drag: false, x: 0 };
    const playBtn = $('#hvaPlay');
    let pose = { turret: 0.42, barrel: -0.2 };
    let raf = 0;
    let playing = false;
    let t0 = 0;

    const render = () => drawModel(canvas, { yaw: state.yaw, pitch: state.pitch, panX: state.panX, panY: state.panY, zoom: state.zoom, pose, edges: true, pivots: true });
    const frameLabel = $('#hvaFrame');
    const playhead = $('#hvaPlayhead');

    const tick = (t) => {
      if (!playing) return;
      if (!t0) t0 = t;
      const sec = (t - t0) / 1000;
      pose = { turret: Math.sin(sec * 1.1) * 0.62 + 0.15, barrel: -0.12 + Math.sin(sec * 1.7 + 0.8) * 0.16 };
      render();
      const frame = Math.floor((sec * 15) % 48);
      if (frameLabel) frameLabel.textContent = String(frame).padStart(2, '0');
      if (playhead) playhead.style.left = `calc(92px + (100% - 92px) * ${frame / 48})`;
      raf = requestAnimationFrame(tick);
    };

    playBtn?.addEventListener('click', () => {
      playing = !playing;
      playBtn.classList.toggle('on', playing);
      playBtn.innerHTML = playing ? icon('pause') : icon('play');
      if (playing) { t0 = 0; raf = requestAnimationFrame(tick); }
      else { cancelAnimationFrame(raf); }
    });

    attachOrbit(canvas, render, state);
    render();
    new ResizeObserver(render).observe(canvas.parentElement);
  }

  function initRenderViewport() {
    const canvas = $('#renderCanvas');
    if (!canvas) return;
    drawModel(canvas, {
      yaw: -0.62,
      zoom: 0.68,
      sky: true,
      edges: true,
      pose: { turret: 0.35, barrel: -0.16 },
      shadow: true
    });
    new ResizeObserver(() => drawModel(canvas, {
      yaw: -0.62, zoom: 0.68, sky: true, edges: true,
      pose: { turret: 0.35, barrel: -0.16 }, shadow: true
    })).observe(canvas.parentElement);
  }

  function initFilmstrip() {
    $$('canvas[data-yaw]').forEach((c) => {
      drawModel(c, { yaw: Number(c.dataset.yaw) * Math.PI / 180 - 0.35, zoom: 0.94, edges: false, shadow: true });
    });
    $$('.film').forEach((f) => {
      f.addEventListener('click', () => {
        $$('.film').forEach((o) => o.classList.remove('active'));
        f.classList.add('active');
        $('#filmLabel') && ($('#filmLabel').textContent = f.dataset.dir || '');
      });
    });
  }

  function initHubPreviews() {
    $$('canvas[data-preview]').forEach((c) => {
      const kind = c.dataset.preview;
      if (kind === 'model') drawModel(c, { yaw: -0.62, zoom: 1, edges: true });
      if (kind === 'normal') drawModel(c, { yaw: -0.62, zoom: 1, mode: 'normal', edges: false });
      if (kind === 'hva') drawModel(c, { yaw: -0.62, zoom: 0.98, pose: { turret: 0.5, barrel: -0.18 }, edges: false });
      if (kind === 'render') drawModel(c, { yaw: -0.62, zoom: 0.96, sky: true, pose: { turret: 0.3, barrel: -0.15 } });
    });
  }

  /* --------------------------------------------------------------- normal UI */

  function initNormalTable() {
    const grid = $('#normalTable');
    if (!grid) return;
    const cells = [];
    for (let i = 0; i < 256; i++) {
      const n = NORMALS[i];
      const b = document.createElement('button');
      b.className = 'nt-cell' + (n ? '' : ' empty');
      b.dataset.idx = i;
      if (n) {
        b.style.background = normalRGB([n.x, n.y, n.z]);
        b.title = `#${i}  (${n.x.toFixed(2)}, ${n.y.toFixed(2)}, ${n.z.toFixed(2)})`;
      } else {
        b.style.background = 'repeating-linear-gradient(45deg,#15181d 0 3px,#1b1f25 3px 6px)';
        b.title = '未使用 / 保留';
        b.disabled = true;
      }
      grid.appendChild(b);
      cells.push(b);
    }

    const sphere = $('#normalSphere');
    const dot = $('#nsDot');
    const vecEl = $('#nVec');
    const idxEl = $('#nIdx');
    const selLabel = $('#nSel');

    const select = (i) => {
      const n = NORMALS[i];
      if (!n) return;
      cells.forEach((c) => c.classList.toggle('sel', Number(c.dataset.idx) === i));
      if (dot) {
        dot.style.left = (50 + n.x * 34) + '%';
        dot.style.top = (50 - n.z * 34) + '%';
      }
      if (vecEl) vecEl.textContent = `${n.x.toFixed(2)}, ${n.y.toFixed(2)}, ${n.z.toFixed(2)}`;
      if (idxEl) idxEl.textContent = String(i);
      if (selLabel) selLabel.textContent = '#' + i;
      if (sphere) drawNormalSphere(sphere, n);
    };
    grid.addEventListener('click', (e) => {
      const b = e.target.closest('.nt-cell');
      if (b) select(Number(b.dataset.idx));
    });
    select(132);

    $('#normalRandomize')?.addEventListener('click', () => {
      select(Math.floor(Math.random() * 245));
      toast('已随机化法线笔刷');
    });
  }

  function drawNormalSphere(canvas, n) {
    const { ctx, w, h } = fitCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.36;
    const g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#3a4654');
    g.addColorStop(1, '#10141a');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.09)';
    ctx.lineWidth = 1;
    for (let k = 1; k <= 3; k++) {
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * (k / 3.4), 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx, cy, r * (k / 3.4), r, 0, 0, Math.PI * 2); ctx.stroke();
    }
    const s = 0.5;
    const p = [n.x * r * s + n.y * 0.35 * r * s * 0.4, -n.z * r * s + n.y * 0.2 * r * s];
    ctx.strokeStyle = '#f0a63c';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + p[0], cy + p[1]); ctx.stroke();
    ctx.fillStyle = '#ffc266';
    ctx.beginPath(); ctx.arc(cx + p[0], cy + p[1], 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)';
    ctx.beginPath(); ctx.arc(cx, cy, 1.6, 0, Math.PI * 2); ctx.stroke();
  }

  function initHistogram() {
    const canvas = $('#histCanvas');
    if (!canvas) return;
    const bins = 16;
    const counts = new Array(bins).fill(0);
    TANK.voxels.forEach((v) => {
      const i = NORMAL_INDEX.get(v.n.join(',')) ?? 0;
      counts[Math.min(bins - 1, Math.floor(i / 245 * bins))] += 1;
    });
    const max = Math.max(...counts, 1);
    const draw = () => {
      const { ctx, w, h } = fitCanvas(canvas);
      if (w < 4 || h < 4) return;
      ctx.clearRect(0, 0, w, h);
      const padL = 8, padB = 14, gap = 3;
      const bw = (w - padL * 2 - gap * (bins - 1)) / bins;
      const usable = h - padB - 10;
      counts.forEach((c, i) => {
        const bh = Math.max(2, (c / max) * usable);
        const x = padL + i * (bw + gap);
        const y = h - padB - bh;
        const grad = ctx.createLinearGradient(0, y, 0, h - padB);
        grad.addColorStop(0, '#f0a63c');
        grad.addColorStop(1, 'rgba(240,166,60,.18)');
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, bw, bh);
        if (i % 4 === 0) {
          ctx.fillStyle = 'rgba(154,164,178,.7)';
          ctx.font = '8px "Cascadia Mono", monospace';
          ctx.fillText(String(i * 16), x, h - 4);
        }
      });
      ctx.strokeStyle = 'rgba(255,255,255,.07)';
      ctx.beginPath(); ctx.moveTo(padL, h - padB + 0.5); ctx.lineTo(w - padL, h - padB + 0.5); ctx.stroke();
    };
    const kick = () => draw();
    requestAnimationFrame(kick);
    setTimeout(kick, 80);
    setTimeout(kick, 400);
    if (canvas.parentElement && 'ResizeObserver' in window) new ResizeObserver(kick).observe(canvas.parentElement);
    window.addEventListener('resize', kick);
    document.addEventListener('vf:repaint', kick);
  }

  /* ---------------------------------------------------------------- timeline */

  function initTimelines() {
    $$('[data-timeline]').forEach((tl) => {
      const frames = Number(tl.dataset.frames || 48);
      const ruler = $('.tl-ruler', tl);
      if (ruler) {
        let html = '';
        for (let f = 0; f <= frames; f += 4) {
          const left = (f / frames) * 100;
          const major = f % 8 === 0;
          html += `<div class="tick ${major ? 'major' : ''}" style="left:${left}%">${major ? `<span>${f}</span>` : ''}</div>`;
        }
        ruler.innerHTML = html;
      }
      $$('.tl-lane', tl).forEach((lane) => {
        const keys = (lane.dataset.keys || '').split(',').filter(Boolean).map(Number);
        const extreme = (lane.dataset.extreme || '').split(',').filter(Boolean).map(Number);
        lane.innerHTML = keys.map((k) => `
          <div class="tl-key ${extreme.includes(k) ? 'extreme' : ''} ${k === Number(tl.dataset.frame || 0) ? 'sel' : ''}"
               style="left:${(k / frames) * 100}%" title="帧 ${k}"></div>`).join('');
      });
      const fc = $('.tl-curves svg', tl);
      if (fc) {
        const keys = [0, 8, 16, 24, 32, 40, 48];
        const vals = [0.5, 0.72, 0.62, 0.88, 0.55, 0.66, 0.5];
        const pts = keys.map((k, i) => [(k / frames) * 300, 40 - vals[i] * 30]);
        let d = `M${pts[0][0]},${pts[0][1]}`;
        for (let i = 1; i < pts.length; i++) {
          const p = pts[i - 1], q = pts[i];
          d += ` C${p[0] + 18},${p[1]} ${q[0] - 18},${q[1]} ${q[0]},${q[1]}`;
        }
        fc.innerHTML = `<path d="${d}" fill="none" stroke="#f0a63c" stroke-width="1.4" opacity=".85"/>
          <path d="${d} L300,44 L0,44 Z" fill="rgba(240,166,60,.08)" stroke="none"/>
          <line x1="0" y1="44" x2="300" y2="44" stroke="#2a303a" stroke-width="1"/>`;
      }
    });
  }

  /* -------------------------------------------------------------------- misc */

  function initDockTabs() {
    $$('[data-dock]').forEach((dock) => {
      const tabs = $$('[data-tab]', dock);
      const panes = $$('[data-pane]', dock);
      tabs.forEach((t) => t.addEventListener('click', () => {
        tabs.forEach((o) => o.classList.toggle('on', o === t));
        panes.forEach((p) => p.classList.toggle('hide', p.dataset.pane !== t.dataset.tab));
        document.dispatchEvent(new CustomEvent('vf:repaint'));
      }));
    });
  }

  function initSliders() {
    $$('input[type="range"]').forEach((r) => {
      const upd = () => {
        const min = Number(r.min || 0), max = Number(r.max || 100);
        r.style.setProperty('--fill', ((Number(r.value) - min) / (max - min) * 100) + '%');
      };
      r.addEventListener('input', upd);
      upd();
    });
  }

  function initIcons() {
    $$('[data-icon]').forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
  }

  function initTabs() {
    // visual only: tabs are real links to other pages
    $$('.tab').forEach((t) => {
      if (!t.getAttribute('href')) t.addEventListener('click', () => toast('示例页：仅演示布局'));
    });
  }


  /* ---- 四页通用：可拖拽面板边界 + 布局持久化 ---- */
  function initSplitters() {
    const page = document.body.dataset.page || 'page';
    const key = 'vf.layout.' + page;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { saved = null; }

    document.querySelectorAll('.workspace').forEach((grid) => {
      const cs = getComputedStyle(grid);
      const cols0 = cs.gridTemplateColumns.split(' ').map((v) => parseFloat(v)).filter((n) => n > 0);
      const rows0 = cs.gridTemplateRows.split(' ').map((v) => parseFloat(v)).filter((n) => n > 0);
      if (cols0.length < 2 || rows0.length < 2) return;
      const gap = parseFloat(cs.gap) || 10;
      if (cs.position === 'static') grid.style.position = 'relative';

      const sum = (a) => a.reduce((x, y) => x + y, 0);
      let wc = (saved && Array.isArray(saved.cols) && saved.cols.length === cols0.length)
        ? saved.cols.slice() : cols0.map((v) => v / sum(cols0));
      let wr = (saved && Array.isArray(saved.rows) && saved.rows.length === rows0.length)
        ? saved.rows.slice() : rows0.map((v) => v / sum(rows0));

      const vhs = [], hhs = [];
      const mk = (cls) => { const d = document.createElement('div'); d.className = 'split-handle ' + cls; grid.appendChild(d); return d; };
      for (let i = 0; i < cols0.length - 1; i++) vhs.push(mk('v'));
      for (let i = 0; i < rows0.length - 1; i++) hhs.push(mk('h'));

      const layout = () => {
        const W = grid.clientWidth - gap * (cols0.length - 1);
        const H = grid.clientHeight - gap * (rows0.length - 1);
        const cx = wc.map((w) => w * W);
        const cy = wr.map((w) => w * H);
        grid.style.gridTemplateColumns = cx.map((v) => v.toFixed(1) + 'px').join(' ');
        grid.style.gridTemplateRows = cy.map((v) => v.toFixed(1) + 'px').join(' ');
        let x = 0;
        for (let i = 0; i < vhs.length; i++) {
          x += cx[i] + gap / 2;
          vhs[i].style.left = (x - 6) + 'px';
          vhs[i].style.height = cy[0] + 'px';
          x += gap / 2;
        }
        let y = 0;
        for (let i = 0; i < hhs.length; i++) {
          y += cy[i] + gap / 2;
          hhs[i].style.top = (y - 6) + 'px';
          y += gap / 2;
        }
        grid._px = cx;
        grid._py = cy;
      };

      let timer = 0;
      const save = () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          try { localStorage.setItem(key, JSON.stringify({ cols: wc, rows: wr })); } catch (_) {}
        }, 200);
      };

      const bind = (el, axis, i) => {
        el.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          try { el.setPointerCapture(e.pointerId); } catch (_) {}
          el.classList.add('drag');
          const start = (axis === 'x' ? grid._px : grid._py).slice();
          const total = sum(start);
          const from = axis === 'x' ? e.clientX : e.clientY;
          const min = axis === 'x' ? 120 : 26; // 行方向允许把控制台压到最底部
          const move = (ev) => {
            const d = (axis === 'x' ? ev.clientX : ev.clientY) - from;
            let a = start[i] + d, b = start[i + 1] - d;
            if (a < min) { b -= min - a; a = min; }
            if (b < min) { a -= min - b; b = min; }
            if (a < min || b < min) return;
            const next = start.slice();
            next[i] = a;
            next[i + 1] = b;
            const w = next.map((v) => v / total);
            if (axis === 'x') wc = w; else wr = w;
            layout();
          };
          const up = () => {
            el.classList.remove('drag');
            el.removeEventListener('pointermove', move);
            el.removeEventListener('pointerup', up);
            el.removeEventListener('pointercancel', up);
            save();
          };
          el.addEventListener('pointermove', move);
          el.addEventListener('pointerup', up);
          el.addEventListener('pointercancel', up);
        });
      };
      vhs.forEach((el, i) => bind(el, 'x', i));
      hhs.forEach((el, i) => bind(el, 'y', i));

      layout();
      new ResizeObserver(layout).observe(grid);
      window.addEventListener('resize', layout);
    });
  }
  function boot() {
    console.log('[vf] build 20261202c');
    initIcons();
    initOverlays();
    initTabs();
    initPalettes();
    initPaletteSource();
    // 演示场景保留作者设定的颜色；调色板仅用于绘制时取色
    initModelViewport();
    initNormalsViewport();
    initHvaViewport();
    initRenderViewport();
    initFilmstrip();
    initHubPreviews();
    initNormalTable();
    initHistogram();
    initTimelines();
    initDockTabs();
    initSliders();
    initSplitters();
    document.documentElement.classList.add('ready');
  }

  /* ---- .vex 导出 v2：世界 + 多物体 ---- */

  function nearestPaletteIndex(hex) {
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    let best = 0, bestD = Infinity;
    for (let i = 0; i < PALETTE.length; i++) {
      const h = PALETTE[i];
      const dr = parseInt(h.slice(1, 3), 16) - r;
      const dg = parseInt(h.slice(3, 5), 16) - g;
      const db = parseInt(h.slice(5, 7), 16) - b;
      const d = dr * dr + dg * dg + db * db;
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }
  const AXIS_NORMALS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];

  function normalIndex(n) {
    if (!Array.isArray(n)) return 255;
    let best = 255, bestDot = 0.98;
    AXIS_NORMALS.forEach((a, i) => {
      const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
      if (d > bestDot) { bestDot = d; best = i; }
    });
    return best;
  }

  function b64(bytes) {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s);
  }

  function encodeSection(part, id) {
    const vox = SCENE.all.filter((v) => v.part === part);
    const buf = new Uint8Array(4 + vox.length * 5);
    new DataView(buf.buffer).setUint32(0, vox.length, true);
    vox.forEach((v, k) => {
      const o = 4 + k * 5;
      buf[o] = v.x;
      buf[o + 1] = v.y;
      buf[o + 2] = v.z;
      buf[o + 3] = nearestPaletteIndex(v.c);
      buf[o + 4] = normalIndex(v.n);
    });
    const b = TANK.bboxes[part] || (part === 'crate' ? [SCENE.objects[1].box.mn, SCENE.objects[1].box.mx] : [[0,0,0],[1,1,1]]);
    return {
      id,
      name: part.toUpperCase(),
      kind: part,
      size: [40, 40, 40],
      bounds: { min: b[0], max: b[1] },
      pivot: (TANK.pivots && TANK.pivots[part]) || (part === 'hull' ? [20, 20, 0] : [Math.round((b[0][0] + b[1][0]) / 2), Math.round((b[0][1] + b[1][1]) / 2), 0]),
      matrix: [1,0,0,0, 0,1,0,0, 0,0,1,0],
      encoding: 'u32-count+xyzrgba5',
      voxelCount: vox.length,
      voxels: b64(buf)
    };
  }

  function exportVex() {
    const objects = SCENE.objects.map((o) => ({
      id: o.id,
      name: o.name,
      kind: o.kind,
      visible: true,
      transform: { translate: [0,0,0], rotate: [0,0,0], scale: [1,1,1], matrix: [1,0,0,0, 0,1,0,0, 0,0,1,0] },
      bounds: { min: o.box.mn, max: o.box.mx },
      sections: o.parts.map((part, i) => encodeSection(part, i))
    }));
    const dims = [Math.ceil(SCENE.box.mx[0]), Math.ceil(SCENE.box.mx[1]), Math.ceil(SCENE.box.mx[2])];
    return {
      format: { magic: 'VEX', version: 2, encoding: 'utf-8-json' },
      kind: 'scene',
      meta: {
        name: 'demo-world',
        displayName: '演示世界',
        author: 'VXL Forge',
        created: new Date().toISOString().slice(0, 10),
        units: 'voxel',
        up: 'Z',
        handedness: 'right',
        modes: ['object', 'edit'],
        note: 'VEX v2：一个世界包含多个物体；每个物体含若干节段。VXL/HVA 仅作为导出目标。'
      },
      world: {
        dims,
        grid: { dims, sparse: true, empty: 0 },
        objects: objects.length
      },
      palette: {
        kind: 'indexed-256',
        count: PALETTE.length,
        remap: REMAP,
        source: PALETTE_NAME || 'palette.pal',
        colors: PALETTE.slice()
      },
      normals: { profile: 'axis-6', count: 6, encoding: '0..5 axis, 255 auto' },
      objects,
      animation: { kind: 'none' },
      integrity: {
        objectCount: objects.length,
        sectionCount: objects.reduce((n, o) => n + o.sections.length, 0),
        voxelCount: objects.reduce((n, o) => n + o.sections.reduce((m, s) => m + s.voxelCount, 0), 0)
      }
    };
  }
  /* ---- 调色板对齐 / .vex 读取 / 下载 ---- */

  function snapSceneToPalette() {
    for (const v of SCENE.all) {
      const i = nearestPaletteIndex(v.c);
      v.ci = i;
      v.c = PALETTE[i] || v.c;
    }
  }

  function decodeSection(sec) {
    if (!sec || typeof sec.voxels !== 'string') return [];
    const bin = atob(sec.voxels);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    if (u8.length < 4) throw new Error('体素块过短');
    const dv = new DataView(u8.buffer);
    const n = dv.getUint32(0, true);
    if (u8.length !== 4 + n * 5) throw new Error('体素块长度不符：' + u8.length + ' ≠ 4 + 5×' + n);
    const out = [];
    for (let k = 0; k < n; k++) {
      const o = 4 + k * 5;
      out.push({ x: u8[o], y: u8[o + 1], z: u8[o + 2], ci: u8[o + 3], n: AXIS_NORMALS[u8[o + 4]] || [0, 0, 1] });
    }
    return out;
  }

  function importVex(doc) {
    if (!doc || !doc.format || doc.format.magic !== 'VEX') throw new Error('不是 VEX 文件（缺少 format.magic="VEX"）');
    if (!Array.isArray(doc.objects) || !doc.objects.length) throw new Error('VEX 中没有 objects');
    if (doc.palette && Array.isArray(doc.palette.colors) && doc.palette.colors.length === 256) {
      PALETTE = doc.palette.colors.slice();
      PALETTE_NAME = doc.palette.source || 'vex';
    }
    return doc.objects.map((o, oi) => {
      const sections = Array.isArray(o.sections) ? o.sections : [];
      const parts = [];
      const voxels = [];
      sections.forEach((sec, si) => {
        const part = String(sec.kind || sec.id || ('section' + si));
        if (!parts.includes(part)) parts.push(part);
        decodeSection(sec).forEach((v) => {
          voxels.push({ x: v.x, y: v.y, z: v.z, part, ci: v.ci, c: PALETTE[v.ci] || '#888888', n: v.n });
        });
      });
      if (!voxels.length) throw new Error('物体「' + (o.name || o.id || oi) + '」没有体素');
      return { id: String(o.id || ('obj' + oi)), name: o.name || o.id || ('对象 ' + (oi + 1)), kind: o.kind || 'object', parts, voxels, box: aabbOf(voxels) };
    });
  }

  function downloadText(name, text) {
    const blob = new Blob([text], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  window.VF = { icon, toast, drawModel, TANK, NORMALS, copyText, applyPalette, paletteFromBytes, exportVex, importVex, snapSceneToPalette, nearestPaletteIndex, get PALETTE() { return PALETTE; }, get paletteName() { return PALETTE_NAME; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
