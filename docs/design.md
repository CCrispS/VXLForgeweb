# VXL Forge · 设计文档

> **C&C 体素模型编辑器** —— 面向《命令与征服：泰伯利亚之日 / 红色警戒 2》资产（VXL / HVA / PAL / VPL）的可视化创作工具。
>
> 本文档是**唯一设计基线**：只定义产品结构、领域模型、模块边界、UI 布局与区域代号，**不包含具体业务逻辑实现**。
> 后续开发由其他 agent 按本文档与 `ui/` 下的静态示例逐步落地。

- 版本：v0.1（设计稿）
- 日期：2026-12
- 状态：架构 / UI 设计完成，逻辑未实现
- 参考实现：[ThomasSneddon/vxl-renderer](https://github.com/ThomasSneddon/vxl-renderer)（Direct3D 12 只读查看器，用于确认格式语义）

---

## 0. 如何使用本文档（给后续 agent）

1. **先读第 1–2 章**，建立领域模型；格式细节以第 2 章为准，不要凭印象写 codec。
2. **UI 以 `ui/*.html` 为准**。每个可视区域都带 `data-region` 代号；打开页面右上角「区域代号」可高亮全部代号，`?` 或「索引」可查看完整列表。
3. 用户会按 **「代号 + 位置 + 功能」** 追加需求，例如：
   > “在 `M-EDIT.TOOLS` 的「填充」下面加一个「按法线选面」工具”
   新增面板必须复用区域代号体系（第 3 章），不得自造前缀。
4. 需要新增能力时，优先走插件注册点（第 7 章），不要改核心包。
5. 任何会改变文档数据的操作，必须是 **Command + Patch**（第 6 章），保证可撤销、可脚本化、可批处理。
6. 不要在仓库内分发游戏原始数据（见第 14 章「版权」）。

---

## 1. 产品定位与范围

### 1.1 一句话

**一个能“看见游戏里最终长什么样”的体素资产工作台**：建模 → 上色 → 画法线 → 调动画 → 出 8 向 sprite，全流程闭环。

### 1.2 目标用户

| 用户 | 诉求 |
| --- | --- |
| 模组作者 | 改现成单位、做新单位，直接产出可进游戏的文件 |
| 像素 / 体素美术 | 精确控制体素颜色、法线朝向、动画姿态 |
| 技术美术 | 批量渲染、脚本化处理、接入自有管线 |

### 1.3 做什么

- 读写 `.vxl` `.hva` `.pal` `.vpl`，字节级兼容原版游戏。
- 体素级编辑：增删、上色、选区、镜像、旋转、阵列、布尔、平滑。
- **法线绘制**：245 项法线表、笔刷、投射、平滑、可视化与校验（这是原版工具链最缺的一环）。
- **HVA 动画**：节段矩阵、关键帧曲线、洋葱皮、实时预览。
- **游戏还原渲染**：256×256、8 方向、VPL 查表、PAL 量化、像素级预览。
- 导出：PNG 序列 / SHP / 8 向图集 / 工程文件 / 校验报告。
- 插件化：格式、面板、工具、渲染通道、校验器均可扩展。

### 1.4 不做什么（v1 边界）

- 不做关卡 / 地图编辑（那是 FinalAlert 的领域）。
- 不做 SHP 内部帧编辑（只做“渲染生成 SHP”，不做逐帧手绘）。
- 不做 3D 打印 / 通用体素模型交换（`vox` 导入仅作为辅助）。
- 不做游戏内实时注入或运行时 hook。

---

## 2. 领域知识：格式与渲染语义

> 本章是 codec 与渲染器的**事实来源**。所有偏移、字节数、公式均来自对 vxl-renderer 源码的核对。

### 2.1 文件类型

```cpp
enum class file_type { shp = 0, vxl = 1, tmp = 2, pal = 3, vpl = 4, hva = 5 };
enum class normal_type : uint8_t { tiberian_sun = 2, red_alert = 4 };
```

### 2.2 VXL（体素模型）

**文件布局**

```
[ header 802 B ]
[ limb header × limb_count ]        28 B each
[ body  body_size B ]               span 数据
[ tailer × limb_count ]             92 B each
```

**header（802 字节，`#pragma pack(1)`）**

| 偏移 | 类型 | 字段 | 说明 |
| --- | --- | --- | --- |
| 0 | char[16] | signature | 通常为 `"Voxel Animation"` |
| 16 | uint32 | _reserved | |
| 20 | uint32 | limb_count | 节段数 |
| 24 | uint32 | _limb_count | 私有副本，写盘时与上一致 |
| 28 | uint32 | body_size | body 字节数 |
| 32 | uint8 | remap_start | 通常 `0xFF`；常见值 16 |
| 33 | uint8 | remap_end | 通常 `0xFF`；常见值 32 |
| 34 | color[256] | internal_palette | 768 B，**6-bit 每通道** |

**limb header（28 B）**：`char name[16]; int32 limb_number; uint32 _reserved1; uint32 _reserved2;`

**limb tailer（92 B）**

| 偏移 | 类型 | 字段 |
| --- | --- | --- |
| 0 | uint32 | span_start_offset（相对 body 起点） |
| 4 | uint32 | span_end_offset |
| 8 | uint32 | span_data_offset |
| 12 | float | scale |
| 16 | vxlmatrix | matrix（3×4，48 B） |
| 64 | float[3] | min_bounds |
| 76 | float[3] | max_bounds |
| 88 | uint8 | xsize |
| 89 | uint8 | ysize |
| 90 | uint8 | zsize |
| 91 | normal_type | 2 = TS，4 = RA2 |

**voxel**：`{ uint8 color; uint8 normal; }`，2 字节。`color == 0` 表示空体素。

**body / span RLE**

- 每个 limb 的 body：
  - `span_starts[xsize*ysize]`（uint32）
  - `span_ends[xsize*ysize]`（uint32）
  - `span_data`：每个列（column）一段 RLE
- 列索引：`idx = y * xsize + x`
- 单列 RLE：`skip(byte) → voxel_count(byte) → voxel[count] (2 B each) → end(byte，应等于 count)`
- `0xFFFFFFFF` 表示该列为空。
- 读取右手系：`voxel_rh(x,y,z) = span_data_blocks[y*xsize + x].voxels[z]`
- 左手系（编辑器内部建议）：`voxel_lh(x,y,z) = voxel_rh(y,x,z)` —— **x/y 转置**，务必在 codec 层一次性处理，UI 层不再关心。

**调色板**：header 内的 256 色每通道 6-bit，读入时 `<< 2` 扩展到 8-bit；写盘时 `>> 2`。

### 2.3 HVA（动画）

```
char signature[16]          // "Voxel Animation"
uint32 frame_count
uint32 section_count
char section_names[section_count][16]
vxlmatrix matrices[frame_count * section_count]   // 48 B each
```

- 矩阵索引：`frame * section_count + section`。
- **帧是稠密的**：不存在稀疏关键帧，每一帧都写满所有节段。
- 每个节段独立矩阵，无父子引用（层级关系由编辑器自己维护，写盘时烘焙）。

`vxlmatrix`：3×4 行主序，48 字节：

```cpp
struct vxlmatrix {
  union {
    struct { float _11,_12,_13,_14, _21,_22,_23,_24, _31,_32,_33,_34; };
    float _data[3][4];
  };
};
```

### 2.4 PAL（调色板）

- 恰好 **768 字节** = 256 × RGB，6-bit，加载时 `<< 2`。
- 游戏常用 `unittem.pal`（单位）/ `temperat.pal` 等，按项目配置。

### 2.5 VPL（体素光照表）

```
uint32 remap_start      // 0xFFFFFFFF
uint32 remap_end        // 0xFFFFFFFF
uint32 section_count    // 固定 32
uint32 _reserved
color  internal_pal[256]        // 768 B
uint8  sections[section_count][256]
```

- 文件大小：`16 + 768 + 32*256 = 8976` 字节。
- **section 索引 = 光照强度**，理论范围 0..32：

```
n  = normalize(transform * normal_table[voxel.normal])
l  = normalize(light_dir)
u  = (0,0,1)
l2 = normalize(l + u)
f1 = dot(n, l)
f2 = dot(n, l2) / (3 - 2*dot(n, l2))
i  = 16 * (clamp01(f1) + clamp01(f2))     // 0..32
color_index = vpl_data[i*256 + voxel.color]
rgb = pal_data[color_index]
```

> ⚠️ **越界风险**：`i` 最大为 32，但文件只有 32 段（0..31）。原版渲染器在 `i == 32` 时会读到下一行。编辑器预览必须 `clamp(i, 0, 31)`，并在校验器里报告“该光照角度存在越界采样”。

### 2.6 法线表

- `normal_table[245]`：245 个 `float4` 方向向量，来自游戏 exe 偏移 `0x446f78`（245 × 3 float）。
- 索引 245..255 填充 `(0,0,1)`。
- 体素只存 **1 字节法线索引**（0..244 有效，245..255 为保留/默认）。
- 该表**属于游戏资源**，仓库不得内置；启动时要求用户提供 `normals.bin` 或从已安装游戏导入（见 14 章）。

### 2.7 渲染语义（游戏还原）

- 正交等轴投影，8 个方向，步长 `2π/8 = 45°`，起始角 `-0.75 × 2π`。
- 投影常量：

```
sx = (x - y) / √2
sy = (x + y) / √8 - z * √3 / 2
depth = √3/2 / f * (4000*√2/3 - (x+y)/√2 - z/√3),  f = 5000
```

- 每个体素一个立方体实例；输出 256×256。
- 房屋色重映射：若最终颜色索引落在 `[remap_start, remap_end)`（通常 `[16,32)`），
  把 `remap.rgb` 转 HSV，对 g/b 通道做 sin/cos 调制后转回 RGB，模拟玩家色。
- 资产命名约定（原版）：
  - 车体：`<base>.vxl` + `<base>.hva`
  - 炮塔：`<base>tur.vxl` + `<base>tur.hva`
  - 炮管：`<base>bar.vxl` + `<base>bar.hva`
- 帧数对齐：多组 HVA 同时播放时取**最小公倍数**；导出 8 向时逐帧 × 逐方向。

### 2.8 术语表

| 术语 | 含义 |
| --- | --- |
| limb / 节段 | VXL 内的独立体素块，对应 HVA 的一个 section |
| span / 列 | 沿 z 轴的一列体素，RLE 压缩单位 |
| remap | 玩家色替换区间 |
| VPL | 体素光照表，按光照强度重映射调色板索引 |
| normal_type | TS=2 / RA2=4，仅存于 tailer，影响法线解释 |
| 8 向 | 游戏 sprite 的 8 个朝向 |

---

### 2.9 VEX（项目原生世界格式）

`.vex` 是 VXL Forge 自己的编辑期格式，**不依赖游戏资产**；VXL / HVA 只是后续导出目标（暂不实现）。

- **v2 起描述“一个世界”**：`objects[]` 里放多个物体，每个物体再含若干 `sections[]`。这直接对应软件的「物体模式 / 编辑模式」：物体模式操作 `objects[].transform`，编辑模式只改当前物体内部的体素。
- 扩展名 `.vex`，UTF-8 JSON，`format.magic = "VEX"`、`format.version = 2`。
- 坐标右手系、Z 向上、单位体素；稀疏存储，`colorIndex = 0` 语义为“空”。
- 顶层：`format / kind / meta / world / palette / normals / objects / animation / integrity`。
- 物体：`id / name / kind / visible / transform{translate,rotate,scale,matrix} / bounds / sections[]`。
- 节段：`id / name / kind / size / bounds / pivot / matrix(3×4) / encoding / voxelCount / voxels`。
- 体素块：Base64(`uint32 小端数量` + N × 5 字节 `x, y, z, colorIndex, normal`)。
- 法线 `axis-6`（0..5 轴，255 自动）；调色板 256 色 + `remap` 玩家色区间，全世界共享。
- v1（单模型）读取时按文档 §8 自动升级为 v2；编辑器只写 v2。

完整规范、迁移规则、不变式与导出映射见 **`docs/vex-format.md`**。

示例世界：`models/demo-world.vex`（2 物体：`grizzly` = HULL/TURRET/BARREL，`crate` = 补给箱，共 2855 体素），由 `ui/model.html` 经 `VF.exportVex()` 生成。
## 3. 四个工作区与区域代号

### 3.1 顶层结构

```
┌───────────────────────────────────────────────┐
│ S-TOP    文档 / 撤销 / 保存 / 导出 / 区域代号   │ 40px
├───────────────────────────────────────────────┤
│ S-TABS   01 形体与上色 · 02 法线 · 03 HVA · 04 渲染 │ 44px
├───────────────────────────────────────────────┤
│                                               │
│  工作区（四选一，路由切换，状态常驻）           │
│                                               │
├───────────────────────────────────────────────┤
│ S-STATUS 坐标 / 选区 / 体素数 / 缩放 / 就绪     │ 26px
└───────────────────────────────────────────────┘
```

全局浮层：`S-MODAL`（区域索引、设置、导入导出）、`S-TOAST`（提示/错误）、`S-CMD`（命令面板，`Ctrl+K`）。

### 3.2 代号规则

- 前缀 = 工作区：`S-` 全局、`M-` 形体与上色、`N-` 法线、`A-` HVA、`R-` 渲染器。
- 面板 = 一级代号，如 `M-EDIT`。
- 面板内子区域用点号：`M-VP.TOOLBAR`、`M-PAL.GRID`、`A-TIMELINE.TRACKS`。
- 插件新增面板必须声明：`area`（工作区）+ `region`（锚点代号）+ `order`（排序）。见 7.3。

### 3.3 区域码总表

| 代号 | 名称 | 所在位置 | 职责 |
| --- | --- | --- | --- |
| **S-TOP** | 顶栏 | 全局 | 工程名、撤销/重做、打开/保存、导出、设置、区域代号开关 |
| **S-MODE** | 模式切换 | 全局 | 物体模式 / 编辑模式（Tab），物体模式下 M-BRUSH/M-EDIT 降权 |
| **S-TABS** | 工作区选项卡 | 全局 | 四个工作区切换（含未保存标记） |
| **S-STATUS** | 状态栏 | 全局 | 坐标/选区/体素数/缩放/脏标记/错误计数 |
| **S-MODAL** | 模态层 | 全局 | 区域索引、设置、关于、导入导出向导 |
| **S-TOAST** | 通知层 | 全局 | 成功/警告/错误浮层（可堆叠） |
| **S-CMD** | 命令面板 | 全局 | 搜索并执行任意命令（`Ctrl+K`） |
| **M-PAL** | 调色板 | 形体 | 256 色网格、选中色、remap 区间、导入 PAL |
| M-PAL.GRID | 色板网格 | 同上 | 8 列 × 32 行，列优先索引 |
| M-PAL.CURRENT | 当前色 | 同上 | 索引 / HEX / 名称 |
| M-PAL.REMAP | 玩家色区间 | 同上 | 16–31 高亮与替换预览 |
| **M-BRUSH** | 笔刷 | 形体 | 笔刷模式（几何 / 方盒 / 体素 / 面，2×2）、「编辑模式」增删上色、形状（尺寸滑条并入标题行，仅体素模式显示）、对称轴向（X/Y/Z 三键多选）、轴向约束 |
| **M-VP** | 编辑视口 | 形体 | 体素画布 + 悬浮工具条 + HUD + 三视图 |
| M-VP.TOOLBAR | 视口工具条 | 同上 | 选择/移动/旋转/缩放、吸附、物体增删、包围盒尺寸/裁剪 |
| M-VP.HUD | 视口 HUD | 同上 | 当前节段、体素数、选区、吸附 |
| M-VP.MINI | 三视图 | 同上 | 顶/前/侧小视图（点击跳转） |
| **M-EDIT** | 编辑 | 形体 | 工具、变换、重复、选区、光标坐标 |
| M-EDIT.TOOLS | 工具组 | 同上 | 填充/填色/删除/负向 |
| M-EDIT.TRANSFORM | 变换组 | 同上 | 旋转 90°/翻转/循环移动/缩放/切变/自由旋转 |
| M-EDIT.SELECT | 选区 | 同上 | 全选/反选/清除、选区信息 |
| **M-PROJ** | 工程 | 形体 | 资产树、节段、调色板、法线表、HVA、装配、预设 |
| **M-CONSOLE** | 控制台 | 形体 | 命令、日志、问题（校验）三个页签 |
| **N-TOOLS** | 法线工具 | 法线 | 节段、笔刷、半径/强度、视图开关、法线表 |
| N-TOOLS.TABLE | 法线表 | 同上 | 245+11 格法线调色板 |
| **N-SECTIONS** | 节段列表 | 法线 | 按节段切换编辑范围（与 A-SECTIONS 呼应） |
| **N-VP** | 法线视口 | 法线 | 法线着色预览、笔刷光标、图例 |
| **N-INSPECT** | 检查器 | 法线 | 方向球、索引/向量、体素信息、健康检查 |
| **N-VALIDATE** | 校验 | 法线 | 零向量/孤立方向/未使用项统计（可并入 N-INSPECT） |
| **N-HIST** | 法线分布 | 法线 | 16 桶直方图 |
| **A-CLIPS** | 动画片段 | HVA | 片段列表（idle/attack/die…）与新建 |
| **A-SECTIONS** | 节段列表 | HVA | TURRET/BARREL/HULL、关键帧数、轴向 |
| **A-VP** | 动画视口 | HVA | 姿态预览、播放、帧号、枢轴显示 |
| **A-INSPECT** | 变换检查器 | HVA | 欧拉/矩阵/枢轴三种模式、关键帧操作 |
| **A-TIMELINE** | 时间轴 | HVA | 传输控制、标尺、轨道、曲线 |
| A-TIMELINE.TRACKS | 轨道区 | 同上 | 每节段一行关键帧 |
| A-TIMELINE.CURVES | 曲线区 | 同上 | 数值曲线与插值手柄 |
| **R-SCENE** | 场景 | 渲染器 | 资产树（body/tur/bar + hva）、方向、开关、环境 |
| **R-VP** | 渲染视口 | 渲染器 | 256×256 安全框、像素级预览 |
| **R-SETTINGS** | 渲染设置 | 渲染器 | 灯光 / 相机 / 后处理 / 输出的容器 |
| R-LIGHT | 灯光 | 同上 | 方位/俯仰/环境/阴影 |
| R-CAMERA | 相机 | 同上 | 等轴/正交/透视、焦距、目标 Z、8 向对齐 |
| R-POST | 后处理 | 同上 | 最近邻、描边、调色、背景、抖动 |
| R-OUTPUT | 输出 | 同上 | 尺寸、格式（PNG/序列/SHP）、命名 |
| **R-FILMSTRIP** | 8 向序列 | 渲染器 | 8 个方向缩略图，点击切换 |
| **R-QUEUE** | 渲染队列 | 渲染器 | 批量任务、进度、失败重试 |

> `N-SECTIONS`、`N-VALIDATE`、`A-TIMELINE.TRACKS/CURVES` 为预留代号，v0.1 示例中暂未单独渲染（节段在 N-TOOLS 顶部，校验在 N-INSPECT 内，轨道/曲线在 A-TIMELINE 内部），保留代号以便后续拆分。

### 3.4 UI 示例文件 ↔ 区域

| 文件 | 工作区 | 主要区域 |
| --- | --- | --- |
| `ui/index.html` | 总览 | 四个入口卡、骨架说明、代号表 |
| `ui/model.html` | 01 形体与上色 | S-TOP / M-PAL / M-BRUSH / M-VP / M-EDIT / M-PROJ / M-CONSOLE |
| `ui/normals.html` | 02 法线 | N-TOOLS / N-VP / N-INSPECT / N-HIST |
| `ui/hva.html` | 03 HVA 动画 | A-CLIPS / A-SECTIONS / A-VP / A-INSPECT / A-TIMELINE |
| `ui/renderer.html` | 04 渲染器 | R-SCENE / R-VP / R-SETTINGS / R-FILMSTRIP / R-QUEUE |

### 3.5 预览截图
，放在 `docs/screenshots/`；开发期的临时截图不入库。

| 截图 | 内容 |
| --- | --- |
| `docs/screenshots/index.png` | 总览页：四个入口 + 骨架说明 |
| `docs/screenshots/model.png` | 形体与上色工作区 · 物体模式（世界含 2 个物体，选中包围盒） |
| `docs/screenshots/normals.png` | 法线工作区（法线着色、法线表、方向球、直方图） |
| `docs/screenshots/hva.png` | HVA 工作区（节段、视口、检查器、时间轴） |
| `docs/screenshots/renderer.png` | 渲染器（安全框、设置、8 向序列） |
| `docs/screenshots/gmove.png` | 变换光标 · 移动（三轴箭头 + 平面手柄） |
| `docs/screenshots/grotate.png` | 变换光标 · 旋转（三色环，红环在 YZ 面、绿环在 ZX 面、蓝环在 XY 面） |
| `docs/screenshots/gscale.png` | 变换光标 · 缩放（轴端方块 + 外圈） |

---

## 4. 技术栈与仓库结构

### 4.1 技术选型（推荐，待最终确认）

| 层 | 选择 | 理由 |
| --- | --- | --- |
| 壳 | **Electron**（备选 Tauri） | 需要本地文件系统、批量导出、Worker、GPU；Electron 生态成熟 |
| 构建 | Vite + TypeScript | 快速 HMR，四工作区按路由分包 |
| UI | React 18 + 自建设计系统 | 面板多、状态复杂；不引入重型组件库 |
| 编辑视口 | WebGL2（可先用 Canvas2D 软件光栅） | 百万体素需要实例化/贪心网格 |
| 游戏还原渲染 | 自研软件光栅（CPU/Worker） | 必须像素级确定、可无 GPU 批处理 |
| 状态 | Zustand / 自研 store + 不可变补丁 | 与 Command/History 对齐 |
| 测试 | Vitest（单测）+ Playwright（UI 冒烟） | codec 必须有字节级回环测试 |

> 若最终选 Tauri：文件 IO 与批处理更轻，但 WebGL 与 Node 生态需重写桥接层；**core / codec / render 包必须保持零平台依赖**，以便随时切换。

### 4.2 Monorepo

```
vxl-forge/
├─ apps/
│  ├─ desktop/                 Electron 主进程 + 预加载
│  └─ web/                     （可选）纯浏览器版，只读预览
├─ packages/
│  ├─ core/                    领域模型、命令、补丁、历史、校验（无 DOM）
│  ├─ formats-vxl/             vxl / hva / pal / vpl 编解码
│  ├─ render-core/             软件等轴光栅器、调色板/VPL 采样
│  ├─ render-webgl/            编辑器视口渲染（实例化立方体 / 贪心网格 / 拾取）
│  ├─ ui-kit/                  设计系统、面板宿主、图标、区域代号
│  ├─ workspace-model/         M-* 工作区
│  ├─ workspace-normals/       N-* 工作区
│  ├─ workspace-hva/           A-* 工作区
│  ├─ workspace-renderer/      R-* 工作区
│  ├─ plugin-api/              插件契约与注册表类型
│  └─ plugin-example/          示例插件（噪声生成 + 自定义渲染通道）
├─ docs/                       设计文档、格式笔记、参考图
└─ ui/                         静态 UI 示例（本仓库当前形态）
```

**依赖方向（严格单向）**

```
apps → workspaces → ui-kit → core
                  ↘ render-webgl → render-core
apps → formats-vxl → core
plugin-api ← workspaces / apps
```

- `core` 不得 import React / DOM / Node API。
- `formats-*` 不得 import UI。
- 工作区之间不得互相 import；共享逻辑下沉到 `core` 或 `ui-kit`。

### 4.3 路由

`/model` `/normals` `/hva` `/renderer` —— 切换不销毁文档状态，仅卸载视图；未保存时 `S-TABS` 显示圆点。

---

## 5. 数据模型

```ts
// ---------- 基础 ----------
type VoxelColor = number;   // 0..255，0 = 空
type NormalIndex = number;  // 0..255

interface Vec3 { x: number; y: number; z: number }

interface Matrix34 { m: Float32Array; }  // 12 floats，行主序

// ---------- 工程 ----------
interface Project {
  id: string;
  name: string;
  path?: string;
  palette: Palette;            // PAL
  vpl: VplTable;               // VPL
  normals: NormalProfile;      // 245 项法线表
  assets: AssetSet;
  settings: ProjectSettings;
  dirty: boolean;
}

interface AssetSet {
  body?: Section;      // <base>.vxl
  turret?: Section;    // <base>tur.vxl
  barrel?: Section;    // <base>bar.vxl
}

// ---------- 文档 / 节段 ----------
interface Section {
  id: string;
  name: string;                 // "HULL" 等
  limbNumber: number;
  dims: Vec3;                   // xsize, ysize, zsize（≤255）
  grid: VoxelGrid;
  restTransform: Matrix34;
  scale: number;
  minBounds: Vec3;
  maxBounds: Vec3;
  normalType: 2 | 4;
  internalPalette?: Uint8Array; // 768 B，可选
}

interface VoxelGrid {
  // 分块：chunk = 16³，每块 2 B/体素（color + normal）
  chunks: Map<string, { color: Uint8Array; normal: Uint8Array; occupied: number }>;
  size: Vec3;
}

// ---------- 调色板 / 光照 ----------
interface Palette { colors: Uint8Array; /* 768 B, 8-bit */ source: string }
interface VplTable { sections: Uint8Array; /* 32*256 */ remapStart: number; remapEnd: number }

interface NormalProfile {
  vectors: Float32Array;   // 245*3
  validCount: number;      // 245
  source: 'imported' | 'fallback';
}

// ---------- HVA ----------
interface HvaClip {
  id: string;
  name: string;                 // "grizzly.hva"
  frameCount: number;
  sections: string[];           // 与 VXL limb 对应
  frames: Matrix34[];           // frameCount * sectionCount，稠密
  fps: number;                  // 预览帧率（不写盘）
  loop: boolean;
}

// ---------- 编辑器会话 ----------
interface Session {
  project: Project;
  activeClip?: string;
  activeSection: string;
  activeFrame: number;
  selection: Selection;
  tool: ToolState;
  history: History;
  viewports: Record<WorkspaceId, ViewportState>;
}
```

**不变量**

1. `grid.size` 三个分量 ∈ [1, 255]。
2. 任何写盘前，`HvaClip.sections` 必须与 VXL limb 名单一一对应。
3. `remapStart < remapEnd`，且默认 `[16, 32)`。
4. 法线索引 `> 244` 视为“未设置”，渲染时回退 `(0,0,1)` 并计入校验问题。
5. 颜色索引 0 永远为空体素，不允许“黑色实心体素”；黑色请用索引 1 或调色板改写。

---

## 6. 命令、补丁与历史

### 6.1 原则

- **一切修改皆命令**。UI 不直接改 `grid`，而是 `session.dispatch(command)`。
- 命令只描述“做什么”，由 core 生成**补丁**（chunk 级 diff）。
- 历史记录保存补丁，不保存整份文档。
- 连续笔刷（拖拽）合并为**一个事务**，一次撤销。
- 命令必须可被命令面板、脚本、插件调用。

### 6.2 接口

```ts
interface CommandContext {
  session: Session;
  selection: Selection;
  params: Record<string, unknown>;
  emit(change: Change): void;
}

interface Command {
  id: string;                 // "model.mirror.x"
  title: string;              // "沿 X 轴镜像"
  category: string;           // "变换"
  shortcuts?: string[];
  canRun?(ctx: CommandContext): boolean;
  run(ctx: CommandContext): Patch[] | void;
}

interface Patch {
  sectionId: string;
  chunkKey: string;           // "cx,cy,cz"
  before: Uint8Array;         // color+normal 交错
  after: Uint8Array;
}

class History {
  begin(label: string): Transaction;
  commit(tx: Transaction): void;   // 合并为一条记录
  undo(): void;
  redo(): void;
  canUndo: boolean;
  canRedo: boolean;
}
```

### 6.3 事务合并规则

| 操作 | 合并策略 |
| --- | --- |
| 笔刷拖拽 | 从 pointerdown 到 pointerup 为一个事务 |
| 连续调色 | 同色 500ms 内合并 |
| 滑块拖动 | 从 focus 到 blur 为一个事务 |
| 文件导入 / 批处理 | 单条记录，附带摘要 |

### 6.4 历史 UI

- `S-TOP` 撤销/重做按钮已接 `undoStack/redoStack`（`Ctrl+Z` / `Ctrl+Y`），历史面板（`Ctrl+Shift+H`）待实现。
- 每条记录显示：图标、标题、影响体素数、时间。
- 支持“跳转到某一步”（重放补丁，不做快照回滚）。

---

## 7. 插件与扩展点

### 7.1 设计目标

用户明确要求“模块化、强扩展性”。插件必须能：

- 加**面板**（指定工作区 + 区域代号 + 顺序）；
- 加**工具**（笔刷、选择、变换）；
- 加**文件格式**（导入/导出）；
- 加**渲染通道**（后处理、调试视图）；
- 加**检查器**（选中体素时显示自定义信息）；
- 加**校验器**；
- 加**设置项**；
- 加**命令**与快捷键；
- 加**i18n 词条**。

### 7.2 插件清单

```ts
export interface VxlForgePlugin {
  id: string;            // "com.example.noise"
  name: string;
  version: string;
  apiVersion: '1';
  activate(ctx: PluginContext): void | Promise<void>;
  deactivate?(): void;
}
```

`manifest.json` 声明 `id / name / version / apiVersion / entry / permissions`。
权限：`fs:project`、`fs:export`、`render:gpu`、`clipboard`。

### 7.3 面板注册（与“加在哪”直接对应）

```ts
ctx.panels.register({
  area: 'model',              // 工作区
  region: 'M-EDIT.TOOLS',     // 锚点区域代号
  order: 200,                 // 同区域内排序，数值小的靠前
  title: '噪声生成',
  icon: 'wave',
  component: NoisePanel,      // React 组件
  when: (s) => s.activeSection != null,
});
```

渲染宿主按 `area → region → order` 挂载；未知 `region` 回退到该工作区默认列并在控制台警告。

### 7.4 其他注册点

```ts
ctx.commands.register(cmd);
ctx.tools.register({ id, title, icon, cursor, onPointerDown, onPointerMove, onPointerUp });
ctx.formats.register({ ext: '.vxl', read, write, detect });
ctx.renderPasses.register({ id: 'posterize', stage: 'post', apply(pixels, opts) });
ctx.inspectors.register({ region: 'M-VP.HUD', match: (sel) => ..., render });
ctx.validators.register({ id: 'vpl.bounds', run(doc): Issue[] });
ctx.settings.register({ key: 'noise.scale', type: 'number', default: 8 });
ctx.i18n.add({ 'zh-CN': { 'noise.title': '噪声生成' } });
```

### 7.5 示例插件（`plugin-example`）

1. **噪声生成器**：在 `M-EDIT.TOOLS` 末尾加按钮，选中区域后填充 value noise。
2. **法线调试通道**：在 `R-POST` 注册 `normal-debug` 渲染通道，输出法线 RGB。
3. **导出 CSV 统计**：注册导出格式 `.csv`，输出每节段体素数/颜色分布。

### 7.6 插件隔离

- 插件运行在独立 Worker 或 iframe（v2）；v1 先做同进程 + 权限网关。
- 插件抛错只影响自身面板，不崩溃主进程；错误进 `M-CONSOLE`。

---

## 8. 渲染架构

### 8.1 两条管线

| 管线 | 用途 | 要求 |
| --- | --- | --- |
| **编辑视口** | 建模时实时看 | 60 fps、可拾取、可叠加网格/法线/选区 |
| **游戏还原渲染** | 出图、对齐游戏 | 像素级确定、256×256、8 向、VPL/PAL 精确 |

两者共享 `render-core` 的几何与光照数学，但**不共享光栅路径**：
编辑视口允许近似与 GPU；游戏还原必须软件光栅 + 查表。

### 8.2 编辑视口

- 数据：分块 16³，每块生成实例化立方体或贪心网格。
- 剔除：视锥剔除 + 空块跳过；背面剔除。
- 拾取：从鼠标发射射线，DDA 遍历体素网格，返回首个非空体素 + 命中面。
- 叠加层：
  - 网格（可调间距）
  - 节段边界（不同颜色描边）
  - 法线指示（面法线短刺）
  - 选区高亮 / 半透明外壳
  - 对称面
- 相机：**中键拖动**旋转、**Shift + 中键**平移、滚轮缩放；快捷键 `1/3/7` 切前/右/顶。

### 8.3 游戏还原渲染器

- 输入：Section[] + HvaClip（当前帧）+ Palette + VplTable + NormalProfile + RenderSettings。
- 步骤：
  1. 对每个体素求世界变换（节段矩阵 × restTransform）。
  2. 求面法线 → 查 `normal_table` → 世界法线。
  3. 按 2.5 公式算 `i`，`clamp(0,31)`，查 VPL → 调色板索引 → RGB。
  4. 正交等轴投影（2.7 常量），画家算法或 z-buffer。
  5. 后处理：最近邻、描边、调色、背景、抖动。
  6. 输出 256×256 RGBA。
- 确定性：同一输入必须逐像素一致（用于回归测试：哈希比对）。
- 性能：单帧 < 30ms（Worker），8 向 < 300ms。

### 8.4 艺术渲染（可选，后续）

- 支持 PBR/描边/景深，仅用于宣传图；与游戏还原渲染分开入口，避免混淆。

---

## 9. 工作区详细设计

### 9.0 物体模式 / 编辑模式

这是整个编辑器的一级状态，放在 `S-MODE`（顶栏中部），快捷键 **Tab**。

| 维度 | 物体模式（Object） | 编辑模式（Edit） |
| --- | --- | --- |
| 视口内容 | 世界里所有可见物体 | 仅当前物体（active object） |
| 左键 | 选中物体（包围盒高亮 + 名称） | 选中/绘制体素，高亮到单个面 |
| 变换对象 | `objects[].transform` | 体素/节段 |
| 可用面板 | M-PAL、M-PROJ、M-VP | M-PAL、M-BRUSH、M-EDIT、M-VP |
| 不可用面板 | M-BRUSH、M-EDIT 降权（opacity 0.5） | — |
| 数据写入 | `.vex` 的 `objects[]` 元数据 | 该物体的 `sections[].voxels` |

- 进入编辑模式时，只显示 `active` 物体的体素；其他物体在视觉上隐藏，避免误编辑。
- 退出编辑模式时，视口恢复整个世界并保留刚才编辑的结果。
- 物体模式下点击物体即把 `selected` 与 `active` 同步；`Shift+点击` 物体或工程树行：未选中的加选并成为活动项，已选中但非活动的提升为活动项，只有点到活动项本身才取消选择；在视口空白处按住左键拖出矩形即框选（`Shift+拖` 为追加）。`Backspace` 删除所有选中物体（进历史，可 Ctrl+Z 撤销）；`Tab` 切换模式。
- 模式属于**会话状态**，不写进 `.vex`；`.vex` 通过 `meta.modes` 声明文件支持的模式。
- **切换模式不移动相机**：取景与投影中心始终按整个世界计算（`fitBox = world bounds`），编辑模式只是不再绘制其他物体，因此坦克在屏幕上的位置、大小、角度完全不变。
- **光标模式**（工具条最左五个图标）：`选择/绘制`（默认）、`放置 3D 游标`、`移动`、`旋转`、`缩放`。这五个按钮与笔刷面板的「增加 / 移除 / 上色」共用一个激活态——任何时刻只有一个按钮亮起并生效：编辑模式 + 选择光标时点亮当前笔刷模式（此时左键即落笔），其余情况点亮对应光标；点任一编辑模式会自动切回“选择/绘制”。后三种在选中物体上显示 Blender 风格的三轴 Gizmo：
  - 移动：三根轴箭头（X 红 / Y 绿 / Z 蓝）+ 三个平面手柄（小方块，颜色取平面法线轴）；点轴只沿该轴平移，点平面按该平面拖拽，点物体本体则自由平移（世界 XY）。轴长固定 60px，不随视角或缩放变化。
  - 旋转：三个环分别位于与 X / Y / Z 轴垂直的平面上（透视投影为椭圆），屏幕最大半径固定为 76 / 64 / 52px（红 > 绿 > 蓝）；拖动按指针绕枢轴扫过的角度连续累计 0–360°，拖动中显示角度标签，按住 Ctrl（或开启吸附）按 15° 量化。物体模式下枢轴固定在拖拽起点处的包围盒中心，每帧重算后把整数化造成的中心偏移补回，Gizmo 原点在屏幕上保持不动。
  - 缩放：三根轴（同样固定 60px）+ 轴端方块 + 外圈；点轴只缩放该轴，否则三轴同比例缩放；编辑模式对体素重采样，物体模式按新包围盒裁剪越界体素。
  - 这些光标共用同一套选择逻辑：点物体选中（Shift 加选/取消、点空白取消并框选），选中后才出现 Gizmo；拖拽期间不触发悬停拾取，Esc 取消本次拖拽并回滚。
  - 编辑模式：Gizmo 原点固定在模型包围盒中心（不跟随鼠标），变换直接作用在体素坐标上；包围盒不随变换缩回，但体素被推到盒外时会自动扩张补全（只扩不缩，expandBoxToVoxels）；此时不再高亮悬停面。变换光标与 Gizmo 手柄的拾取/拖拽**优先于笔刷**：画布左键在变换光标下只做选择/变换、不落笔；但笔刷面板不再冻结——点任一「增加/移除/上色」会立刻切回“选择/绘制”并点亮该模式，随后即可正常落笔。
  - 编辑模式 `Ctrl+左键拖动`：抓住当前高亮体素，**只在高亮面内的两根轴**之间判定方向（面法线方向不参与），令**物体内全部体素**一起按整格平移；包围盒尺寸与原点不变，各轴越界后从对侧循环出现（整组绕回，不会互相覆盖）。物体模式 `Shift+D` 复制选中物体，副本与原物体重合但**选择仍留在原物体**，可从工程树点选副本后移动。
  - 每次拖拽只产生一条历史（`移动物体/旋转物体/缩放物体`），`Ctrl+Z` 一次回滚；**物体模式与编辑模式各自记忆**一套光标选择（`localStorage['vf.tool.object']` / `vf.tool.edit`），切换 `Tab` 时读取对应模式的那一套，互不干扰，重开页面也各自恢复。- **多选**：`state.sel` 保存选中物体 id 列表（可为空，空选时不画包围盒）；物体模式给每个选中物体画虚线框，编辑模式给每个选中物体画实线包围盒；其中**最后选中的“活动项”用亮橙色**（`#FFAC40`，描边更粗），**其余选中项用橙红**（`#E0623C`），工程树里活动行也更亮——与 Blender 的 Active Object / Object Selected 配色一致。框选按物体包围盒的屏幕投影与矩形求交；`Shift` 点选/框选为加选，已选中的再点一次即取消。
- **多物体编辑**：编辑模式把所有选中物体一起拉进画布，默认**只编辑光标命中的那一个**；视口工具条左侧的链条按钮（`#syncEditBtn`）可开启“同步编辑”，开启后同一笔会按“各物体包围盒中心对齐”的偏移复制到其它选中物体（各按自己的包围盒裁剪，越界丢弃），整笔仍只产生一条历史，`Ctrl+Z` 一次全部回滚。开关状态记在 `localStorage['vf.syncEdit']`。- **包围盒**：物体模式用橙色**虚线**框出选中物体；编辑模式画 active 物体的**实线**包围盒：离相机最近的三条棱（相邻两面都朝相机）不画，其余 9 条照常画——其中背面 3 条先于模型绘制、会被模型自然遮住，轮廓 6 条最后绘制，因此不会有任何棱边压在物体表面。
- **包围盒即编辑边界**：包围盒始终对齐整数体素网格，改尺寸时固定最小角（X/Y 只向最大侧伸缩，来回 ±1 不漂移、不会出现半格）；改尺寸会立刻裁掉盒外体素（toast 提示裁掉数量并重算法线）；镜像/对称以包围盒中心为参考系；落笔被钳制在盒内。改尺寸/裁剪/增删物体/笔刷笔迹都进统一历史，`Ctrl+Z` 可逐条撤销并在 toast 显示操作名。
- **内壁拾取**：编辑模式下光标只落在**远侧三面**的内壁上（射线穿出盒子的那面），面对摄像机的近侧三面不参与拾取；高亮贴身一格、tooltip 追加「边界」，可直接在该格放体素（盒外不会长出体素）。
### 9.1 形体与上色（M-*）

**布局**：`196 | 152 | 1fr | 184 | 196`，底部控制台 124px。

#### M-PAL · 调色板

- **8 列 × 32 行**，列优先：索引 0 在左上角，向下排到 31，再排第 2 列第 1 行（索引 32），依此类推，索引 = 列 × 32 + 行。
- 索引 0 为透明；索引 16–31 为玩家色，正好占据第 1 列的下半段；其余 7 列每列两组色系（棕/沙、橄榄/绿、深绿/青、天/蓝、靛/紫罗兰、紫/玫、橙/黄），每组 16 级明度。
- 点击选中；Shift+点击 设为 remap 颜色。
- 选中色显示：索引、HEX、名称（若 PAL 带名称表）。
- remap 区间 `[16,32)` 高亮，切换“玩家色预览”时实时替换。
- 底部：导入 PAL、重映射、复制色表、生成渐变。

**真实 PAL 载入（v0.1 已接入）**

- 仓库**不内置任何游戏调色板**：启动默认使用 `ui/assets/unittem.pal`（作者原创，768 B，6-bit VGA，读取时 `<<2`，按 8×32 列优先显示）；用户也可通过调色板面板导入自己的 `.pal`。
- 面板头部 ↑ 按钮可导入任意 768 B 的 `.pal`（如 `unitdes.pal` 沙漠、`unitsno.pal` 雪地、`uniturb.pal` 城市、`unitlun.pal` 月球），导入后即时重绘，不做量化或重排。
- 实测该调色板：索引 0–15 为 UI/基础色，16–31 为红色玩家色渐变（`#FC0000 → #200000`），与 remap 区间语义一致；32 起为灰阶与单位用色。
- 该文件为作者原创、随仓库分发；若替换为自己持有的游戏原版 .pal，请勿提交到公开仓库。
- 扩展点：`M-PAL.FOOT` 允许插件加按钮。

#### M-BRUSH · 笔刷

- 顺序：笔刷模式（几何 / 方盒 / 体素 / 面，2×2 按顺时针）→ 编辑模式（增/移/上色）→ 形状（标题行右侧即尺寸滑条，**仅体素模式显示**）→ 对称轴向（X/Y/Z 三键多选，与轴向约束同一套按钮样式）→ 轴向约束（增/移/上色为整行竖排）。目前只有**体素模式**接入现有笔刷逻辑，几何 / 方盒 / 面模式各有独立组件，待定义。
- 模式：增加 / 移除 / 上色（互斥）。
- 形状：方块 / 球 / 线段 / 平面；线段从按下点连到当前点。
- 尺寸：1..12，拖动滑块调整。
- 增加模式只补空格：单元格已被占据就跳过，绝不覆盖已有体素的颜色；笔刷尺寸为 1 时严格取高亮面外侧一格（h + 面法线），并按包围盒与 0..255 坐标裁剪（与上游 7d5fa54 的 applyBrush() 行为一致，仅去掉「已占用就改色」这一处）；镜像/同步编辑命中同一格只处理一次；移除/上色只处理已存在的格，空操作不进历史。
- 对称轴向：X / Y / Z 多选，跨世界中心镜像落笔。
- 轴向约束：自由 / X / Y / Z（拖拽时锁在其他轴）。\n- 持久化：模式、形状、尺寸、对称、轴向约束全部写入 `localStorage['vf.brush']`，下次打开自动回填（含按钮选中态、滑块数值与勾选）。

**编辑操作（v0.1 已实现）**

- 编辑模式下**左键按下即落笔**，拖动连续落笔；一次按下→抬起合并为一条历史。
- 增加：沿命中面的法线方向外扩一格；移除：删除命中体素；上色：只改已有体素颜色。
- 颜色：取调色板当前选中索引（`PALETTE[paletteSel]`），体素同时记录 `ci`。
- 撤销 / 重做：顶栏按钮、`Ctrl+Z` / `Ctrl+Y`（`Ctrl+Shift+Z` 也可），历史上限 120 条。
- 悬停仍精确到单个体素的单个面并高亮，方便确认落笔位置。

#### M-VP · 编辑视口

- 画布：体素模型 + 世界网格底 + 世界坐标轴；网格为 **8×8 格、每格 10 体素**（80×80）。世界坐标轴只保留 **X/Y 两条，双向无限延长**（透视下自动裁到相机前方）；网格范围内（±40）加亮、范围外变淡，不再画 Z 轴；网格与坐标轴一起**只在物体模式显示**，编辑模式隐藏。接触阴影只在渲染器预览/胶片条出现。
- 悬浮工具条（`M-VP.TOOLBAR`）：左段：选择/移动/旋转/缩放 | 镜像/同步编辑/适配/吸附；中段相机模式与焦距；右段物体操作——一个文本框 `宽 高 深`（空格分隔，仅编辑模式）、裁到内容大小、添加/删除物体（仅物体模式）。
- HUD（`M-VP.HUD`）：当前节段、体素数、选区数、吸附步长、当前视角（yaw° / pitch°，俯仰为真实仰角，±90°）。
- 三视图（`M-VP.MINI`）：顶/前/侧，点击切换主视角。
- 右上轴向仪：随相机旋转的线框正方体，标 X/Y/Z。
- 左下轴指示器：已移除（由右上轴向仪取代）。

**视口操作（v0.1 已实现）**

| 操作 | 行为 |
| --- | --- |
| **中键拖动** | 轨道旋转：水平改 yaw，垂直改俯仰（±90°；向下拖升高视角，向上拖看到底面） |
| **Shift + 中键拖动** | 平移摄像机坐标：自由模式移 `eye`，透视移 `pivot`，正交/等轴移投影中心 |
| 滚轮 | 透视/自由：相机沿视线前后移动（步长 10，`eye -= view·step`）；正交/等轴：`dist × 0.82 / 1.22`（24–600） |
| 左键单击 | 物体模式选中物体；编辑模式落笔（见 M-BRUSH） |
| 悬停 | 命中测试精确到**单个体素的单个面**，该面用橙色高亮 + 亮边描边，并在光标旁显示 `x, y, z · +Y` |

- 命中测试不靠 GPU 拾取：渲染时按绘制顺序记录每个可见面的屏幕多边形，悬停时从近到远做点-凸四边形测试，因此与像素完全一致。
- 高亮直接重绘命中的多边形，避免“画到相邻体素”的错位。
- 视角变化（旋转/平移/缩放）会清空悬停状态，避免残影。
- 三个小视图与 `N-VP`、`A-VP` 共用同一套相机；中键旋转规则一致。
- **Shift+中键在所有视角都是“平移摄像机坐标”**：自由模式移动 `state.eye`；透视/正交/等轴移动 `state.pivot`（透视的 `eye = pivot + view·dist` 随之移动），不再使用 2D `panX/panY` 偏移。

**相机模式（`M-VP.TOOLBAR` 中段）**

| 模式 | 行为 |
| --- | --- |
| 透视（默认） | 真透视：`eye = center + view·dist`，滚轮改 `dist`（相机沿视线前后），旋转时绕枢轴自动换位；逐顶点除以深度（近大远小），远→近排序、按视线方向背面剔除 |
| 自由 | 第一人称：**W/S 沿视线前后**、**A/D 横移**、**Q 下 / E 上**（世界 Z）；中键绕摄像机自身旋转（转头）；滚轮沿视线前后推拉 |
| 正交 | 正交投影，yaw / pitch 都可调 |
| 等轴 | 正交 + **俯角固定 30°**，只允许绕 Z 旋转 |
| 焦距 | 工具栏 `焦距` 数值框（12–200 mm，35mm 等效，默认 58mm）：只影响透视与自由视角，`focal = min(w,h) · mm / 24`；正交/等轴忽略；值写入 `localStorage['vf.focal']`，下次打开自动恢复 |
| 俯仰限制 | `state.pitch` 就是**仰角/俯角**（不是绕右轴的滚转角）：透视 / 自由 / 正交的俯仰上限均为 **±90°**；中键**向下**拖升高仰角（俯视顶面），**向上**拖降低仰角（看到底面）；等轴固定 30° |

- 平移后枢轴跟着内容走：旋转与缩放都围绕「当前 active 物体的中心」，拖动前后该点在屏幕上的位置保持不变（`anchorFix()`），不会绕场景原点甩动。

- **旋转时模型大小恒定**：取景比例 `fitScale()` 只在初始化/画布尺寸变化时用固定参考视角计算一次，不再按每帧包围盒重算，消除了“机械缩放感”。
- **坐标系**：物体模式显示世界网格与 X/Y 世界轴（编辑模式隐藏）；轴色 X 红 / Y 绿；网格 ±40 范围内轴加亮加粗，范围外变淡变细但双向无限延伸。
- **右上角轴向仪**（`#axisGizmo`）：随相机实时旋转的**线框正方体**，三条棱上标出 X / Y / Z 颜色与字母；无边框、无底色，取代原来的 viewcube；左下角静态轴图标已移除。
- 相机模式按钮带 `.cam-btn.on` 状态，HUD 显示当前模式、俯角/角度。
**面板边界（四个工作区通用）**

- 任意两块相邻面板之间的分隔线都可以拖动；拖动**只改变这条边界两侧的两块**，其余面板尺寸不变。
- 松手后去抖 200 ms 写入 `localStorage`：键为 `vf.layout.model` / `vf.layout.normals` / `vf.layout.hva` / `vf.layout.renderer`，值为各轨道占总尺寸的比例（`{ cols: [...], rows: [...] }`），重开页面自动恢复。
- 窗口尺寸变化时按保存的比例重新分配像素，不会回到默认值。
- 竖向边界只覆盖上方主区，不横穿底部控制台 / 序列条；横向边界横贯整个工作区（含控制台上沿、序列条上沿），鼠标靠近即显示橙色高亮线。最小尺寸：竖向 120 px、横向 84 px；命中带宽 12 px。
- 实现：`initSplitters()` 读取每个 `.workspace` 的 `grid-template-columns/rows`，生成透明手柄（`.split-handle.v/.h`），拖动时把两侧像素尺寸换算成权重写回 CSS 变量式的内联模板。

#### M-EDIT · 编辑

- 工具（`M-EDIT.TOOLS`）：填充、填色、删除、负向（选中区域取反）。
- 变换（`M-EDIT.TRANSFORM`）：旋转 90°、翻转、循环移动、缩放、切变、自由旋转。
- 重复/镜像：矩形重复、镜像、对角镜像。
- 选区（`M-EDIT.SELECT`）：全选、反选、清除、保存选区、选区转节段。
- 光标坐标：X/Y/Z 数字输入，可跳转。

#### M-PROJ · 工程

- 资产树：工程 → body/turret/barrel → limb → 属性。
- 调色板、法线表、HVA、装配、渲染预设节点。
- 右键菜单：重命名、复制、删除、导出、设为当前。
- 底部状态：文件格式、大小、节段数。

#### M-CONSOLE · 控制台

- 页签：命令（可输入）、日志（分级）、问题（校验结果，点击跳转）。
- 日志格式：`[时间] [模块] 消息`，支持过滤与复制。
- 校验问题：错误/警告/信息三级，双击定位到体素/节段/帧。

### 9.2 法线（N-*）

**布局**：`288 | 1fr | 320`，底部 142px。

#### N-TOOLS · 法线工具

- 节段切换（HULL / TURRET / BARREL）。
- 笔刷：涂抹 / 平滑 / 投射 / 旋转。
  - 涂抹：把笔刷范围内体素的法线设为当前选中法线。
  - 平滑：邻域平均后最近邻查表。
  - 投射：从当前视角沿射线，把可见面法线设为“朝向相机”。
  - 旋转：三个环分别位于与 X / Y / Z 轴垂直的平面上（透视投影为椭圆），屏幕最大半径固定为 76 / 64 / 52px（红 > 绿 > 蓝）；拖动按指针绕枢轴扫过的角度连续累计 0–360°，拖动中显示角度标签，按住 Ctrl（或开启吸附）按 15° 量化。物体模式下枢轴固定在拖拽起点处的包围盒中心，每帧重算后把整数化造成的中心偏移补回，Gizmo 原点在屏幕上保持不动。
- 半径 1..8，强度 0..100。
- 视图：按法线着色、显示节段边界、背面剔除。
- 法线表（`N-TOOLS.TABLE`）：16 列网格，245 有效 + 11 禁用；点击选中，悬停显示索引与向量。
- 随机化、从几何重算（按体素邻接关系推导面法线）。

#### N-VP · 法线视口

- 默认“按法线着色”：RGB = (n*0.5+0.5)，直观显示朝向。
- 可切换“按光照”：用当前灯光预览实际明暗。
- 笔刷光标显示法线方向箭头。
- 图例：+X 红、+Y 绿、+Z 蓝。

#### N-INSPECT · 检查器

- 方向球：当前法线在球面上的位置（可拖拽改方向）。
- 字段：法线索引、方向向量、使用次数、所属节段。
- 选中体素：坐标、颜色、法线、朝向、区块、可见面数。
- 健康检查：方向归一化、零向量、孤立方向、未使用项。
- 应用 / 重置。

#### N-HIST · 法线分布

- 16 桶直方图（按索引区间），显示使用量。
- 悬停高亮对应法线表中的格子。

### 9.3 HVA 动画（A-*）

**布局**：`256 | 1fr | 312`，底部时间轴 246px。

#### A-CLIPS · 动画片段

- 片段列表：`grizzly.hva`、`idle_loop`、`新建`。
- 每项显示帧数、循环标记、是否绑定到当前资产。
- 操作：新建、复制、删除、导入、导出。

#### A-SECTIONS · 节段列表

- TURRET / BARREL / HULL，显示关键帧数与轴向。
- 点击选中，右侧检查器与时间轴同步。
- 支持“仅显示有动画的节段”。

#### A-VP · 动画视口

- 显示当前帧姿态；播放/暂停、上一帧/下一帧、帧号。
- 枢轴标记（TURRET/BARREL）可拖拽调整。
- 洋葱皮：上一帧/下一帧半透明叠加。
- 拖拽旋转、滚轮缩放；`Space` 播放。

#### A-INSPECT · 变换检查器

- 三种模式：欧拉角 / 矩阵 / 枢轴。
- 欧拉：Yaw/Pitch/Roll 滑块 + 数字输入。
- 矩阵：12 个数值，只读显示 + 可粘贴。
- 枢轴：局部枢轴偏移。
- 关键帧：当前帧是否为关键帧、插值方式（线性/阶梯/平滑）、设关键帧、删除。
- 提示：HVA 写盘为稠密矩阵，关键帧只是编辑器概念。

#### A-TIMELINE · 时间轴

- 传输控制：跳到开头/结尾、播放、当前帧、FPS、循环、自动关键帧。
- 标尺：帧号，主刻度每 8 帧。
- 轨道（`A-TIMELINE.TRACKS`）：每节段一行，菱形关键帧，极值帧高亮。
- 曲线（`A-TIMELINE.CURVES`）：选中通道的数值曲线，可拖拽手柄。
- 播放头贯穿标尺、轨道、曲线。
- 交互：点击标尺跳帧、拖拽关键帧移动、框选多个关键帧、右键菜单（复制/粘贴/删除/插值）。

### 9.4 渲染器（R-*）

**布局**：`288 | 1fr | 328`，底部 150px。

#### R-SCENE · 场景

- 资产树：`grizzly` → body / turret / barrel + hva，显示只读标记。
- 8 个方向按钮（000°–315°），当前方向高亮。
- 开关：地面与接触阴影、玩家色重映射、VPL 光照查表、参考网格。
- 环境：战场·黄昏 / 白天 / 夜晚 / 室内。
- 说明：本节只输出游戏可用的 8 向 sprite。

#### R-VP · 渲染视口

- 256×256 安全框，框内为最终输出范围。
- 像素级预览，禁止平滑缩放（`image-rendering: pixelated`）。
- HUD：帧号、方向、尺寸、格式、耗时。
- VPL 段图例：0–7 / 8–15 / 16–23 / 24–31，当前采样段高亮。

#### R-SETTINGS · 渲染设置

- **R-LIGHT**：方位 0–360°、俯仰 0–90°、环境 0–100、投影阴影、光源类型（太阳/补光/环境）。
- **R-CAMERA**：等轴/正交/透视、焦距、目标 Z、8 向对齐、1/8 步进；等轴常量说明。
- **R-POST**：最近邻、描边、调色（无/暖化/冷化/高对比）、背景（天空/纯黑/透明）、抖动。
- **R-OUTPUT**：尺寸（默认 256×256）、格式（PNG / 序列 / SHP）、命名模板、色彩空间。

#### R-FILMSTRIP / R-QUEUE · 底部 dock

- 8 向序列：8 个缩略图（000°–315°），点击切换主视口方向。
- 渲染队列：任务表（资产、帧范围、方向、格式、进度、状态），支持取消/重试/打开输出目录。

---

## 10. 文件 IO 与导出

### 10.0 工程文件 `.vex` 读写（v0.1 已实现）\n\n任何改动（笔刷、包围盒、裁剪、增删物体、撤销/重做）都会把 `S-TOP` 的文档状态标成「未保存」，保存成功后才回到「已保存」。

| 动作 | 入口 | 说明 |
| --- | --- | --- |
| 打开 | `S-TOP` 的「打开」按钮 | 优先 File System Access `showOpenFilePicker`（保留 `FileSystemFileHandle`）→ `JSON.parse` → `VF.importVex()` 校验 `format.magic="VEX"`、`objects[]`、每个体素块 `4 + 5×count` 字节 → 重建场景、采纳文件内 256 色盘、重置相机枢轴 → 顶栏/工程树/状态栏同步文件名；不支持时回退隐藏 `<input type="file" accept=".vex,.json">` |
| 保存 | 顶栏「保存」按钮、`Ctrl+S` | **写回当前打开的文件**：有 `fileHandle` 时 `createWritable()` 直接覆盖；否则 `showSaveFilePicker` 选一次并记住 handle；再不支持才 `download` 回退。保存后 `#docState` 显示「已保存」 |
| 导出 | 顶栏「导出」按钮 | 始终下载 `命名-export.vex` 副本，不覆盖当前文件（后续接 PNG/SHP 导出时改为菜单） |

- **体素颜色以调色板索引为准**：启动和切换 PAL 时 `snapSceneToPalette()` 把每个体素颜色落到最近的 256 色索引（`v.ci`），渲染取 `PALETTE[ci]`；导出写 `ci`，读入时按文件内色盘还原。
- 打开后相机枢轴重置到新世界包围盒中心，`state.eye` 清空，活动物体取第一个。
- 校验结果：`demo-world.vex` 导出 → 读回，物体 2 / 节段 4 / 体素 2855 完全一致，包围盒一致，颜色全部命中调色板。

### 10.1 读取

1. 选择资产目录或文件；按 `<base>` 自动发现 `tur` / `bar`。
2. 读取 PAL（必需）、VPL（必需）、法线表（必需或回退）。
3. 解析 VXL：校验 header、limb 数、body 大小、tailer 偏移。
4. 解析 HVA：校验 frame/section 数与 VXL 匹配。
5. 失败时进 `M-CONSOLE` 问题页，不阻塞打开其余资产。

### 10.2 写入

- **原样保留**未知字段与 padding，避免破坏原版兼容性。
- 写盘前运行全部校验器；有 error 时禁止保存（可“另存为”并标记）。
- 原子写：临时文件 + rename；保留 `.bak`。
- 编码：文件名、limb 名使用 ASCII/CP1252，避免中文。

### 10.3 导出

| 格式 | 说明 |
| --- | --- |
| PNG | 单帧单方向 |
| PNG 序列 | `{name}_{frame:03}_{dir:02}.png` |
| 图集 | 8 向横排 + JSON 元数据 |
| SHP | 8 向、帧数、调色板；需实现 SHP 头与帧压缩 |
| 工程包 | `.vfxproj`（zip：vxl/hva/pal/vpl + project.json） |
| 校验报告 | JSON / Markdown |

### 10.4 自动保存

- 编辑操作后 5s 防抖写入 `%APPDATA%/VXLForge/autosave/`。
- 崩溃恢复：启动时提示“恢复上次会话”。

---

## 11. 校验规则

| ID | 级别 | 规则 | 处理 |
| --- | --- | --- | --- |
| VXL001 | error | signature 非空且长度 16 | 拒绝加载 |
| VXL002 | error | limb_count ∈ [1, 255] | 拒绝加载 |
| VXL003 | error | body_size 与文件长度匹配 | 拒绝加载 |
| VXL004 | error | tailer offset 落在 body 内 | 拒绝加载 |
| VXL005 | error | `span_starts` 长度 = xsize*ysize | 修正并警告 |
| VXL006 | warn | span 的 `end != count` | 按 count 读取并警告 |
| VXL007 | error | xsize/ysize/zsize ∈ [1,255] | 拒绝加载 |
| VXL008 | warn | 体素颜色 0 但 normal 非 0 | 归一化为空 |
| VXL009 | info | 全空节段 | 提示删除 |
| HVA001 | error | frame_count ≥ 1 | 拒绝加载 |
| HVA002 | error | section_count 与 VXL limb 数一致 | 阻止保存 |
| HVA003 | warn | 矩阵非正交（行列式偏离 1） | 提示烘焙 |
| HVA004 | warn | 节段名与 VXL limb 名不匹配（大小写） | 提示 |
| PAL001 | error | 长度 = 768 | 拒绝加载 |
| PAL002 | info | 6-bit 量化导致 ±3 色差 | 提示 |
| VPL001 | error | 长度 = 16 + 768 + 32*256 | 拒绝加载 |
| VPL002 | warn | section_count ≠ 32 | 按 32 读取并警告 |
| VPL003 | warn | 光照采样 i=32 越界 | 预览 clamp，导出时提示 |
| NRM001 | error | 法线索引 > 244 | 回退 (0,0,1) |
| NRM002 | warn | 零向量 / 非归一化 | 归一化 |
| NRM003 | info | 未使用法线项 > 50% | 提示清理 |
| AST001 | warn | body 存在但 tur/bar 缺失 | 允许，提示 |
| AST002 | warn | HVA 帧数与播放设置冲突 | 以 HVA 为准 |
| PERF001 | info | 体素总数 > 2M | 提示分块/简化 |

校验器可被插件扩展；结果统一 `{ id, level, message, target: { sectionId?, frame?, voxel? } }`。

---

## 12. 性能预算

| 指标 | 目标 |
| --- | --- |
| 打开 40³ 单节段 | < 100 ms |
| 打开 3 节段 + HVA 48 帧 | < 400 ms |
| 编辑视口 | 60 fps @ 500k 体素，≥ 30 fps @ 2M |
| 笔刷延迟 | < 16 ms（含拾取与重绘） |
| 撤销/重做 | < 50 ms |
| 游戏还原单帧 256² | < 30 ms |
| 8 向 × 48 帧导出 | < 15 s（Worker 并行） |
| 内存 | 2M 体素 < 300 MB（含历史） |

**策略**

- 体素网格分块（16³），只上传脏块。
- 拾取用 DDA，不遍历全部体素。
- 历史保存 chunk diff，超过阈值（如 200 条）合并为快照。
- 导出走 Worker 池，主线程只收进度。
- 大模型渲染用贪心网格合并同色面。

---

## 13. UI 设计系统

### 13.1 色彩

| Token | 值 | 用途 |
| --- | --- | --- |
| `--bg` | `#0b0e12` | 窗口底 |
| `--panel` | `#11151a` | 面板 |
| `--panel-2` | `#161a20` | 面板内卡片 |
| `--line` | `#252b34` | 分隔线 |
| `--text` | `#e6e9ee` | 主文字 |
| `--text-dim` | `#aab3c0` | 次文字 |
| `--accent` | `#f0a63c` | 主强调（选中、播放头、区域代号） |
| `--cyan` / `--violet` / `--good` / `--bad` |  | 通道/节段/成功/错误 |

### 13.2 排版与尺寸

- 字体：`Segoe UI` / `Microsoft YaHei UI`；等宽 `Cascadia Mono`。
- 字号：10 / 10.5 / 11 / 12 / 13；标题 15。
- 圆角：4 / 6 / 8；间距：4 / 6 / 8 / 12。
- 顶栏 40、选项卡 44、面板头 30、状态栏 26。

### 13.3 面板解剖（所有面板统一）

```
.panel
├─ .panel-head   标题 + 计数/状态 + 动作图标（30px，可拖拽停靠）
├─ .panel-body   内容（唯一允许滚动）
└─ .panel-foot   主操作/状态摘要（可选）
```

子区域用点号代号：`M-VP.TOOLBAR`、`M-VP.HUD`、`M-PAL.GRID`。

### 13.4 区域代号工作流

- 顶栏「区域代号」开关：给所有 `[data-region]` 加虚线框 + 角标。
- `?` 打开区域索引（`S-MODAL`），点击任意代号复制。
- HTML 中 `.code` 徽标同样可点击复制。
- 预览页支持 `#annotate`（或 localStorage `vf.annotate=1`）默认高亮。

### 13.5 交互约定

- 所有滑块有数值输入与双击重置。
- 所有列表支持键盘上下与多选（`Ctrl`/`Shift`）。
- 所有破坏性操作可撤销；不可撤销的需二次确认。
- 悬停 400ms 显示 tooltip（含快捷键）。
- 禁用态降低对比度但不隐藏，附原因。

### 13.6 快捷键（全局）

| 键 | 功能 |
| --- | --- |
| `1`–`4` | 切换工作区 |
| `Ctrl+Z` / `Ctrl+Shift+Z` | 撤销 / 重做 |
| `Ctrl+S` | 保存 |
| `Ctrl+Shift+S` | 另存为 |
| `Ctrl+K` | 命令面板 |
| `Space` | 播放/暂停（HVA） |
| `F` | 适配视图 |
| `?` | 区域索引 |
| `B` / `E` / `G` | 笔刷增加 / 移除 / 上色 |
| `[` / `]` | 笔刷尺寸 |
| `Alt+点击` | 拾取体素颜色 |
| `Shift+D` | 物体模式：原地复制选中物体（副本与原物体重合，**原物体保持选中**；一次一条历史，可撤销） |
| `Ctrl+左键拖动` | 编辑模式：抓住高亮体素，只在高亮面内的两根轴中判定方向，物体内**全部体素**一起整格移动；包围盒大小不变，越界从对侧整组绕回（一条历史） |
| `Shift+右键` | 非游标光标下快捷放置 3D 游标（吸附规则、历史记录与游标工具左键放置一致） |
| `Shift+左键` | 反向笔刷：增加模式临时改为移除，移除模式临时改为增加 |
| 按住 `Ctrl` | 临时强制吸附（优先级高于磁铁按钮；状态与 HUD 同步） |
| `Ctrl` 松开 | 回到磁铁按钮自身的常开/常关状态（按钮状态持久化到 `localStorage['vf.snap']`） |
| `Del` | 删除选区 |

---

## 14. 风险与待确认

### 14.1 版权（最高优先级）

- 原版 `.vpl` / `.vxl` / `.hva`、245 项法线表**均属游戏资产**，仓库与安装包都不分发；使用者需自备并自行确认授权。
- `ui/assets/unittem.pal` 是本项目作者自行绘制的原创调色板（并非游戏原始文件），随仓库以 CC BY-NC-SA 4.0 分发，作为启动默认色板。
- 方案：
  1. 首次启动要求用户指定游戏安装目录，从本地读取；
  2. 或提供“导入资源包”对话框，用户自备；
  3. 无资源时进入“只读演示模式”，使用程序生成的占位调色板与法线表，并在界面明确标注“非游戏数据”。
- 文档、截图、测试夹具都不得包含原版资源；测试用自造 8×8×8 小模型。

### 14.2 技术未决

| 问题 | 现状 | 需要确认 |
| --- | --- | --- |
| `normal_type` 语义 | 仅存于 tailer，查看器忽略 | TS=2 / RA2=4 是否影响法线解释或渲染斜率 |
| VPL 段数 | 文件固定 32 段，`i` 可达 32 | 原版是否越界读下一行；导出是否应 clamp |
| HVA 层级 | 查看器逐节段独立应用 | 游戏内 turret→barrel 是否有父子合成；枢轴定义 |
| VXL 坐标 | 右手系读、左手系转置 | 编辑器内部统一左手系是否正确 |
| 6-bit 量化 | `<<2` / `>>2` | 是否需要抖动以保留渐变 |
| remap 区间 | 常见 [16,32) | 不同资产是否不同；UI 是否允许改 |
| Electron vs Tauri | 推荐 Electron | 包体、内存、GPU 兼容性 |
| SHP 编码 | 未实现 | 是否需要支持 TS 的 SHP 压缩与色键 |
| 大模型 | 未压测 | 2M 体素是否需 LOD/贪心网格 |

### 14.3 产品未决

- 是否支持 `.vox`（MagicaVoxel）导入作为建模起点。
- 是否需要多人协作 / 版本 diff（v2）。
- 是否需要节点式材质（艺术渲染）。
- 是否内置教程工程（用自造资产）。

---

## 15. 里程碑

| 阶段 | 内容 | 验收 |
| --- | --- | --- |
| **M0 骨架** | monorepo、壳、路由、设计系统、面板宿主、区域代号 | 四工作区可切换，面板可注册 |
| **M1 读** | VXL/HVA/PAL/VPL 解析、资产树、视口渲染、法线着色 | 打开真实资产无崩溃，像素级接近查看器 |
| **M2 写** | 命令/补丁/历史、笔刷、调色、保存回环 | 改一个体素→保存→重开一致；字节级 diff 可解释 |
| **M3 法线** | 法线表、笔刷、投射、平滑、校验、直方图 | 245 项可编辑，导出通过校验 |
| **M4 动画** | HVA 时间轴、关键帧、曲线、播放、洋葱皮 | 48 帧编辑流畅，写盘正确 |
| **M5 渲染** | 游戏还原渲染器、8 向、PNG/序列导出 | 输出与游戏 sprite 对齐（人工比对） |
| **M6 插件** | 插件 API、示例插件、设置、i18n | 第三方插件可加面板与格式 |

---

## 16. 给后续 agent 的工作协议

### 16.1 开工前

1. 读本文档第 2、5、6、9 章。
2. 打开对应 `ui/*.html`，用「区域代号」确认落点。
3. 在 `packages/` 找现有实现，**不要**在 `apps/` 里写业务逻辑。
4. 新建分支：`feat/<area>-<short>`。

### 16.2 加一个功能的标准步骤

1. **定位区域**：确定 `area` 与 `region`（如 `M-EDIT.TOOLS`）。
2. **定义命令**：`id / title / category / run`，在 core 注册。
3. **实现补丁**：只改受影响的 chunk，附带 before/after。
4. **接 UI**：面板组件通过 `ctx.panels.register` 或直接挂在区域占位。
5. **加校验**：必要时新增 validator。
6. **测试**：
   - codec：字节回环；
   - command：apply → undo → 状态一致；
   - UI：Playwright 冒烟（打开、点击、截图）。
7. **更新文档**：区域码、命令表、快捷键表。

### 16.3 硬性约束

- 不得引入第二套状态管理；统一 `Session` + `History`。
- 不得在 UI 层直接读写文件；走 `formats-*` 与平台桥。
- 不得改变现有区域代号；新增用新代号并在第 3 章登记。
- 不得把游戏资源提交进仓库（CI 检查文件名与哈希）；示例场景 `models/demo-world.vex` 为程序生成的原创数据。
- 不得用 `any` 绕过类型（如需，局部 `unknown` + 类型守卫）。
- 所有面向用户的字符串走 i18n，不硬编码中文。

### 16.4 提交规范

```
<area>: <what>

- why
- how
- test
```

例：`model: add normal-aware fill tool`

### 16.5 交付物清单

- [ ] 源码 + 测试
- [ ] 区域码变更记录
- [ ] 截图（编辑前后）
- [ ] 性能数据（若涉及渲染/大模型）

---

## 17. 附录

### 17.1 VXL 字段偏移速查

| 结构 | 大小 | 关键偏移 |
| --- | --- | --- |
| header | 802 | signature 0、limb_count 20、body_size 28、remap 32/33、palette 34 |
| limb header | 28 | name 0、limb_number 16 |
| limb tailer | 92 | span offsets 0/4/8、scale 12、matrix 16、min 64、max 76、dims 88/89/90、normal_type 91 |
| voxel | 2 | color 0、normal 1 |
| vxlmatrix | 48 | 12 × float |

### 17.2 HVA 布局

```
0   signature[16]
16  frame_count
20  section_count
24  section_names[n][16]
24+16n  matrices[frame*section]
```

### 17.3 术语对照

| 中文 | 英文 | 备注 |
| --- | --- | --- |
| 节段 | limb / section | VXL 用 limb，HVA 用 section |
| 体素 | voxel | 颜色 + 法线 |
| 法线表 | normal table | 245 项 |
| 玩家色 | house color / remap | 索引 16–31 |
| 光照表 | VPL | 32 段 |
| 8 向 | 8 facings | 45° 步进 |

### 17.4 参考

- [ThomasSneddon/vxl-renderer](https://github.com/ThomasSneddon/vxl-renderer)：格式与渲染语义的对照实现。
- 形体与上色工作区的布局参考 MagicaVoxel 的公开界面，仓库不附带其截图。

---

## 18. 当前状态（v0.1）

### 2026-12-03：体素选区实现补充

- 建模页顶部缩放工具右侧新增体素选区入口；左侧对称轴向与轴向约束之间为矩形、笔刷、三维盒三种模式。物体模式维持原有整物体框选。
- 选区以物体 ID、部件 ID、局部坐标为键，独立于颜色与体素数据。矩形按中心投影穿透选择；笔刷复用形状、尺寸、对称及轴约束；三维盒以命中同一物体的两个局部角点限定 XYZ 范围。
- Shift 追加、Shift+Alt 减选、Esc 清空或取消当前手势；蓝色高亮和三处计数同步。选区手势不写模型历史，模型操作快照会携带对应的选区。
- 编辑模式的变换工具使用选中体素，未选择时保持原有全物体体素操作；选区变换覆盖同物体同部件的目标格，取消或撤销恢复原内容，不产生超出字节范围的坐标。Ctrl 拖动按实际命中物体执行；删除、批量上色及移除/上色笔刷遵守选区范围。
- 选区支持页面内复制粘贴（按钮或 Ctrl/Command+C、V），粘贴至活动物体，世界位置转为目标局部坐标并逐次沿 X/Y 偏移一格；粘贴结果自动选中，覆盖目标格且可撤销。剪贴板不写入 VEX，不跨页面保留。
- 同标签页工作区暂存保留选区；VEX 文件只保存完整模型与已有编辑器设置，不序列化选区。重新打开工程清空选区。
- 纯集合与范围判断位于 `ui/voxel-selection.js`，交互与历史整合位于 `ui/app.js`；验证见 `tests/voxel-selection.cjs` 与 `tests/voxel-selection-math.cjs`。

### 原始里程碑记录

2026-12-03 补充：建模页底部控制台已接真实日志、命令输入与工程/运行问题列表。实现位于 `ui/editor-console.js`，通过受限命令表调用现有编辑按钮；具体操作、范围与验证见 README 和检查报告第 11 节。

- ✅ 领域知识、格式语义、渲染公式已核对。
- ✅ 四工作区 UI 静态示例完成（ui/），含区域代号、标注模式、区域索引、可复制徽标。
- ✅ 调色板支持导入任意 `.pal`（768 B / 6-bit / `<<2`），8 列 × 32 行列优先显示；无导入时使用程序生成的演示色板。
- ✅ 确立原生世界格式 `.vex` v2（一个世界多个物体），规范见 `docs/vex-format.md`，示例 `models/demo-world.vex`；软件区分物体模式 / 编辑模式（`S-MODE`，Tab）。`- ✅ 顶栏「打开 / 保存 / 导出」已接 `.vex` 读写（`Ctrl+S`），体素颜色改为 256 色盘索引驱动；导出→读回往返校验通过（2855 体素、包围盒一致）。\n- ✅ 编辑模式笔刷已可用：左键落笔、增加/移除/上色、方块/球/线段/平面、尺寸 1–12、X/Y/Z 对称、轴向约束；每次按下→抬起合并为一条历史，`Ctrl+Z` / `Ctrl+Y` 撤销重做（上限 120 条）。
- ✅ 设计系统（深色、面板解剖、网格布局、响应式）。
- ✅ 本文档。
- ⬜ 代码骨架、codec、命令/历史、渲染器、插件宿主。
- ⬜ 真实资产接入与回归基线。

> 下一步建议：先做 M0（骨架 + 面板宿主）与 M1（只读加载），用真实资产验证格式假设，再进入编辑与写盘。UI 示例可直接作为组件拆分与样式基线。
