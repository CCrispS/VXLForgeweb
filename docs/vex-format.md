# VEX 世界格式 v2

`.vex` 是 VXL Forge 的原生工程格式。v2 的核心变化：**文件描述“一个世界”，世界里有多个物体，每个物体包含若干节段**。VXL / HVA / PAL / VPL 仍是导出目标，不是本格式的依赖。

- 扩展名：`.vex`
- 容器：UTF-8 JSON（`format.magic = "VEX"`，`format.version = 2`）
- 坐标：右手系、**Z 轴向上**、单位 = 体素；体素坐标在物体局部网格中，`(x, y, z)` 占据 `[x, x+1)³`，再经物体矩阵映射到世界空间
- 空体素不存储；`colorIndex = 0` 保留为「空」语义
- 两种编辑模式共享同一份数据：**物体模式**改变物体级变换，**编辑模式**只改当前物体内部体素

示例文件：`models/demo-world.vex`（2 个物体：`grizzly` 3 节段 + `crate` 1 节段，共 2855 体素）。

---

## 1. 顶层结构

```json
{
  "format": { "magic": "VEX", "version": 2, "encoding": "utf-8-json" },
  "kind": "scene",
  "meta": { ... },
  "world": { "dims": [54,30,32], "grid": {...}, "objects": 2 },
  "palette": { ... },
  "normals": { ... },
  "objects": [ ... ],
  "animation": { "kind": "none" },
  "integrity": { "objectCount": 2, "sectionCount": 4, "voxelCount": 2855 }
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `format.magic` | string | 固定 `"VEX"` |
| `format.version` | int | 当前 `2`；v1 为单模型，见 §8 |
| `format.encoding` | string | 固定 `"utf-8-json"` |
| `kind` | string | 固定 `"scene"` |
| `meta` | object | 见 §2，含 `modes` |
| `world` | object | 世界尺寸与网格；`bounds` 为世界 AABB（允许负数）；`dims` 保留兼容网格尺寸，覆盖局部体素范围及世界跨度 |
| `palette` | object | 全世界共享，见 §4 |
| `normals` | object | 全世界共享，见 §5 |
| `objects` | array | **多个物体**，见 §3 |
| `animation` | object | 见 §7；v1 允许 `kind: "none"` |
| `integrity` | object | 汇总校验 |

## 2. `meta` 与模式

```json
{
  "name": "demo-world",
  "displayName": "演示世界",
  "created": "2026-12-02",
  "units": "voxel",
  "up": "Z",
  "handedness": "right",
  "modes": ["object", "edit"],
  "note": "VEX v2：一个世界包含多个物体…"
}
```

- `modes` 明确该文件支持的工作模式；当前固定 `["object","edit"]`。
- **物体模式**：选择 / 移动 / 旋转 / 删除物体，改变的是 §3 的 `transform`；不触碰体素。
- **编辑模式**：只允许修改当前 `selected` 物体内部的体素；其他物体只显示、不可编辑。
- 两种模式的切换状态（当前物体、选中物体）属于**会话状态**，不写入 `.vex`；`.vex` 只保证数据完整。

## 3. `objects[]`

```json
{
  "id": "grizzly",
  "name": "灰熊坦克",
  "kind": "vehicle",
  "visible": true,
  "transform": {
    "translate": [0, 0, 0],
    "rotate": [0, 0, 0],
    "scale": [1, 1, 1],
    "matrix": [1,0,0,0, 0,1,0,0, 0,0,1,0]
  },
  "bounds": { "min": [2,9,0], "max": [39,30,19] },
  "sections": [ ... ]
}
```

| 字段 | 说明 |
| --- | --- |
| `id` | 世界内唯一、稳定字符串（改名不改变 `id`） |
| `name` | 界面显示名，可重复、可中文 |
| `kind` | `vehicle` / `prop` / `custom`，供装配与导出策略使用 |
| `visible` | 物体模式可见性开关 |
| `transform` | 物体级变换；`matrix` 为 3×4 行主序，`translate/rotate/scale` 为便于编辑的分解形式，两者不一致时以 `matrix` 为准 |
| `origin` | 可选三元素数组，物体原点在原始局部网格中的位置，允许小数；缺省按局部包围盒中心初始化 |
| `bounds` | 该物体局部空间 AABB（应用 `transform` 前） |
| `sections` | 节段数组，见 §6；至少 1 个 |

- 物体之间**没有隐式父子关系**；需要层级时用 `parent`（v3 预留）显式声明。
- 物体间允许重叠；渲染按 `objects` 数组顺序，后者覆盖前者。

### 原点与游标实现约定

- `worldPoint = matrix × localPoint`；矩阵的平移项为第 4、8、12 个数。
- `worldOrigin = matrix × origin`。`origin` 是局部网格内的可变原点偏移；设置原点只改这个偏移，不移动体素或改写当前矩阵，所以世界几何不跳动。
- 围绕世界点 `p` 旋转时，新的物体矩阵为 `T(p) × R × T(-p) × matrix`。体素块保持不变；编辑模式的重采样另行处理。
- 同时保留旧文件中的节段 `pivot`、`matrix`。物体原点与节段动画枢轴是不同字段。
- 顶层可选 `editor` 保存编辑辅助状态，例如 `{"cursor":[10,10,0],"pivot":"origin","space":"world","cursorSnap":"voxel"}`。`cursor` 是世界坐标；`pivot` 可为 `origin/cursor/selection`，`space` 为 `world/local`，`cursorSnap` 为 `voxel/face/grid`。缺省采用世界零点、各自原点、世界轴和体素中心吸附。
- 本实现物体模式直接使用矩阵渲染和拾取；矩阵包含非均匀缩放等情况时，矩阵仍是权威值。没有姿态烘焙或新增游戏格式导出。

## 4. `palette` / 5. `normals`

同 v1，全世界共享：

```json
"palette": { "kind": "indexed-256", "count": 256, "remap": {"start":16,"end":31}, "source": "unittem.pal", "colors": ["#...", "..."] },
"normals": { "profile": "axis-6", "count": 6, "encoding": "0..5 axis, 255 auto" }
```

- `colors[i]` 为 8-bit sRGB；`i` 即体素 `colorIndex`。
- `remap` 为玩家色区间，语义同 VXL header 的 remap。
- 法线 v1/v2 均为 `axis-6`：`0..5 = +X,-X,+Y,-Y,+Z,-Z`，`255 = 自动`；导出 VXL 时展开到 245 表。

## 6. `sections[]` 与体素块

```json
{
  "id": 0,
  "name": "HULL",
  "kind": "hull",
  "size": [40, 40, 40],
  "bounds": { "min": [2,9,0], "max": [36,30,11] },
  "pivot": [20, 20, 0],
  "matrix": [1,0,0,0, 0,1,0,0, 0,0,1,0],
  "encoding": "u32-count+xyzrgba5",
  "voxelCount": 1902,
  "voxels": "Base64..."
}
```

- `id` 在**物体内部**从 0 连续。
- `pivot` 为节段枢轴（物体局部坐标）。
- 体素块：`uint32 小端数量` + `N × 5 字节 (x, y, z, colorIndex, normal)`；Base64 编码；长度 `= 4 + 5N`。
- 同一节段内坐标不得重复；不同节段可重叠，装配时以 `id` 大者覆盖。

## 7. `animation`

v2 仍只允许 `{ "kind": "none" }`。预留：

```json
{ "kind": "hva", "fps": 15, "frameCount": 48, "tracks": [{ "object": "grizzly", "section": "TURRET", "frames": [[...12 个数...], ...] }] }
```

## 8. v1 → v2 迁移

v1 是单模型结构（顶层 `sections[]`、无 `world/objects`）。读取 v1 时按以下规则升级：

1. `kind` 置为 `"scene"`，`format.version = 2`。
2. 生成一个默认物体：`id = meta.name`，`name = meta.displayName`，`transform` 全默认。
3. 原顶层 `sections[]` 移入该物体；`bounds` 移入物体 `bounds`。
4. 原 `grid.dims` 移入 `world.dims`；`objects = 1`。
5. 重新计算 `integrity`。

编辑器只写 v2；读到 v1 时在内存升级，保存即成为 v2（不静默覆盖原文件，另存为新文件）。

## 9. 不变式（解析器必须校验）

1. `magic == "VEX"`，`version` 已知。
2. `palette.count == colors.length`，颜色匹配 `^#[0-9A-Fa-f]{6}$`。
3. `objects` 非空，`id` 唯一。
4. 每个物体 `sections` 非空，节段 `id` 从 0 连续。
5. 每个节段 `voxels` 解码长度 `= 4 + 5 × voxelCount`；坐标在 `[0, world.dims)`；`colorIndex != 0`；`normal ∈ 0..5 ∪ {255}`。
6. 同一节段内坐标不重复。
7. `integrity.objectCount / sectionCount / voxelCount` 与内容一致。
8. `bounds` 必须包住实际体素（可更松，不可更紧）。

## 10. 与导出目标的关系（暂缓）

| VEX | VXL | HVA |
| --- | --- | --- |
| 一个物体 | 一组 body/turret/barrel 文件 | 一个 `.hva` |
| `sections[]` | limbs | 节段名 |
| `transform` | 导出时烘焙或作为初始矩阵 | 帧 0 矩阵 |
| `colorIndex` | voxel.color | — |
| `normal`（6 轴） | normal 字节（245 表） | — |
| `animation.tracks` | — | 逐帧稠密矩阵 |

v2 不实现导出；只保证世界数据自洽、可加载、可再保存。

## 11. 生成方式

`models/demo-world.vex` 由演示世界经 `window.VF.exportVex()` 生成：

```js
// ui/model.html 控制台
copy(JSON.stringify(VF.exportVex()))
```

当前导出包含完整世界（2 个物体）；后续接「文件 → 另存为 .vex」与 `S-CMD` 命令。
