# VXL Forge

一个面向《命令与征服》系 RTS 的 **VXL / HVA / PAL / VPL** 体素资产编辑器设计与可交互 UI 原型。
四个工作区覆盖从形体上色到游戏还原渲染的完整流程，当前仓库以**纯前端原型 + 设计文档**为主，不依赖构建工具。

> 目标不是复刻某个工具，而是把“体素建模 → 法线修正 → 骨骼动画 → 游戏内渲染”拆成可组合、可插件的模块，
> 让后续实现（或交给其他 agent）有明确的边界与 UI 契约。

![形体与上色工作区](docs/screenshots/model.png)

## 四个工作区

| 工作区 | 说明 | 预览 |
| --- | --- | --- |
| 01 形体与上色 | 体素增删、256 色调色板、对称笔刷、物体/编辑双模式、多选与变换 gizmo、包围盒 | [model.png](docs/screenshots/model.png) |
| 02 法线 | 245 项法线表、按几何重算、法线笔刷、方向球与直方图 | [normals.png](docs/screenshots/normals.png) |
| 03 HVA 动画 | 节段矩阵、关键帧、缓动/线性、时间轴与实时姿态预览 | [hva.png](docs/screenshots/hva.png) |
| 04 渲染器 | 8 向 256×256 sprite、VPL 查表光照、安全框、渲染队列 | [renderer.png](docs/screenshots/renderer.png) |

另有总览页 [index.html](ui/index.html) 说明区域代号与插件注册点；设计文档见 [docs/design.md](docs/design.md)。

## 快速开始

不需要安装依赖：

```bash
# 直接打开
start ui/index.html        # Windows
open  ui/index.html        # macOS

# 或者起一个静态服务器（推荐，File System Access 保存更完整）
python -m http.server 8080
# 然后访问 http://localhost:8080/ui/index.html
```

打开 `ui/model.html` 后：

- 顶部四个选项卡切换工作区；`Tab` 在**物体模式 / 编辑模式**之间切换。
- 工具条最左是四个**光标模式**：选择、移动、旋转、缩放；后三种带 Blender 风格 gizmo。
- 物体模式：点选、`Shift` 加选、空白拖拽框选；`Shift+D` 原地复制；`Backspace` 删除。
- 编辑模式：增/移除/上色笔刷，`Ctrl+左键拖动` 抓取体素做轴向整格移动（越界绕回）。
- `Ctrl+Z` / `Ctrl+Shift+Z` 撤销重做；`Alt+点击` 拾取颜色；中键旋转视图，`Shift+中键` 平移，滚轮推拉。
- 调色板支持导入自己的 `.pal`（768 B，6-bit VGA）。

![变换 gizmo](docs/screenshots/gmove.png)

## 已实现的能力

- **视口**：透视 / 自由 / 正交 / 等轴，中键环绕、平移、滚轮推拉，焦距 12–200 mm。
- **形体编辑**：方形/球形/线/面笔刷，尺寸与轴向约束，X/Y/Z 对称，拖拽连续落笔，逐笔撤销。
- **物体管理**：多物体、多选、活动项高亮、工程树、同步编辑链条、包围盒裁剪与镜像。
- **变换 gizmo**：轴约束移动（含平面手柄）、三环连续旋转（`Ctrl` 15° 吸附）、按轴缩放（±1 体素），编辑模式下自动扩张包围盒。
- **文件**：`.vex`（JSON + Base64 体素块）读写、浏览器 File System Access 写回、导出下载。
- **HVA / 渲染**：HVA 时间轴与姿态预览、8 向 sprite 渲染效果的 UI 与数据流演示。

> 这是一个**可交互 UI 原型**：编解码与渲染目前是前端内联实现，尚未拆分为 monorepo 包；
> 设计文档里给出了目标架构（apps / packages / plugin-api）与依赖方向。

## 仓库结构

```
vxledter/
├─ README.md                本文件
├─ LICENSE                  CC BY-NC-SA 4.0（非商业）
├─ docs/
│  ├─ design.md             完整设计文档（18 章：格式语义、四工作区、插件、性能、风险）
│  ├─ vex-format.md         .vex 文件格式说明
│  └─ screenshots/          文档截图
├─ models/
│  └─ demo-world.vex        程序生成的示例场景（原创数据）
└─ ui/
   ├─ index.html            总览 / 工作区入口
   ├─ model.html            01 形体与上色
   ├─ normals.html          02 法线
   ├─ hva.html              03 HVA 动画
   ├─ renderer.html         04 渲染器
   ├─ app.js                原型全部交互（单文件）
   ├─ styles.css            设计系统
   └─ assets/              unittem.pal（作者原创默认色板）
```

## 关于游戏资产

仓库**不包含**任何原版游戏资源：

- 不含 `.vxl` / `.hva` / `.vpl`，不含 245 项法线表原始数据；
- `ui/assets/unittem.pal` 是**作者本人绘制**的原创调色板（不是游戏原始文件），作为启动默认色板，随仓库以 CC BY-NC-SA 4.0 分发；
- `models/demo-world.vex` 为程序生成的原创示例，自带调色板；
- 你也可以在界面里导入自己合法持有的 `.pal`（768 B）。

VXL / HVA / PAL / VPL 是 Westwood / EA 作品的资产格式；本项目与 EA 无关联，
相关商标与格式归其各自权利人所有。使用者需自行确保所处理资产的授权。

## 致谢

- [ThomasSneddon/vxl-renderer](https://github.com/ThomasSneddon/vxl-renderer)：VXL/HVA/PAL/VPL 读取与法线表的格式参考。
- Blender 的变换 gizmo 交互（移动箭头 / 旋转三环 / 缩放方块）是本项目交互设计的参照。
- `docs/design.md` 中提到的 MagicaVoxel 仅作为形体编辑布局的参考。

## 许可

本项目采用 **[CC BY-NC-SA 4.0](LICENSE)** 授权：**非商业使用、必须署名、衍生作品必须以相同方式共享**。

- ✅ 个人学习、研究、非营利的修改与再发布（保留署名与仓库链接）。
- ✅ 以相同协议开源你的衍生作品。
- ❌ 任何商业使用（售卖、付费服务、商业产品内置、公司商业业务）都需另行取得作者的**书面商业许可**。
- 商业授权、合作或疑问：请开 Issue 联系作者。

> CC BY-NC-SA 4.0 不是 OSI 认可的开源许可，GitHub 会显示为 “Other”；这是有意选择。
> 本仓库不包含任何游戏原始数据，详见上文「关于游戏资产」。
