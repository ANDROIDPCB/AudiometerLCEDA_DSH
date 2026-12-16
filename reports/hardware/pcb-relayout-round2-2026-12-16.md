# PCB 第二轮改版（2026-12-16，接 1072e93）

基线：`1072e93`（已确认推送到 `origin/main`，`git log origin/main -1` = 1072e93）。
所有数字均来自本机 `lceda-pro invoke` 的真实返回，日志在 `tmp/logs/`（不入库）。

## 1. 关键发现：487 条 spacing 不是器件摆放问题

对 1072e93 清线后的 PCB 跑原生 DRC（`pcb_Drc.check(true,false,false)` → `getDrcResult`）并按对象类型分组：

| 对象对 | 数量 |
|---|---:|
| Copper Region(Filled) / SMD Pad | 214 |
| Copper Region(Filled) / TH Pad | 129 |
| Copper Region(Filled) / Hole | 104 |
| Copper Region(Filled) / Slot Region | 21 |
| Copper Region(Filled) / Board Outline | 10 |
| Board Outline / Slot Region（封装自带） | 2 |
| SMD Pad / SMD Pad（真实重叠） | 3 |
| SMD Pad / TH Pad（真实间距不足） | 4 |

即 **480/487 是 8 块覆铜的旧填充（器件移动/清线后未重建）与焊盘、孔、板框重叠**，只有 7 条是真正的焊盘间距/重叠。
执行 8 块覆铜 `rebuildCopperRegion()`（4 块得到填充）后，DRC 从 **825 → 267**（7 spacing + 260 未连接）。
证据：`tmp/logs/probe_drc_pairs.out.txt`、`tmp/logs/rebuild1.out.txt`。

## 2. 新的摆放（按真实封装焊盘外框 + 连通性贪心）

- 输入几何：`pcb_PrimitivePad.getAll()` 的 385 个焊盘（RECT/OVAL/POLYGON/孔槽）+ 封装自带外框；
  脚本 `tmp/place_final.mjs`（输出 `hardware/design/placements3.json`，摆位脚本 `tmp/js/apply_place.js`）。
- 固定锚点（mm）：J1(5.094,30,270°)、J2(5.5,43)、F1(13.5,47.2)、U1(19,45)、U2(28.5,43.5)、L1(28.5,47.5)、
  SW1(14,37)、U4(12.6,30)、U5(35,25)、U6(22,15.5)、U7(48,15.5)、J3(16.5,5.994,90°)、J4(52,5.994,90°)、
  U3(58,36)、J5(65,20)、SW4(6,12)。
- 其余 113 个器件按“与已放器件同网焊盘的流长最小 + host 提示”贪心放置，每侧 0.22mm 保持框，
  4 个方向（0/90/180/270°）都试。host 提示见脚本内 `HOST` 表（如 R3→U1、C14→U3、C17→U5、C35→U6、C38→U7）。
- 结果自检（`tmp/validate_place.mjs`）：
  - 器件保持框两两重叠 **0**；
  - 焊盘-焊盘间距 <0.30mm 的器件对 **0**；
  - 焊盘到板边 <0.30mm **0**；
  - 焊盘落入天线禁铜区 **0**、落入安装孔禁铜区 **0**。
- 旋转：J1 改为 270°（USB-C 开口朝左板边，实测丝印：开口面在封装 -Y 侧）；
  J3/J4 改为 90°（6.35mm 插座开口朝下板边，实测丝印：开口面/定向线在封装 -X 侧）。

### 2.1 封装自带板框线的处理（未解决，见 §5）
J3/J4 所用系统库封装 `AUDIO-TH_PJ-612-6A`（UUID 0053327bf7f1d82b）内含：
- `e16`：层 12（MULTI）实心 FILL，440×280 mil（11.18×7.11mm）—— 沉板插座的板内铣槽；
- `e23`：层 11、`polyType: BOARD_OUTLINE` 的 280mil 直线 —— 表示“板边应在此线”。

DRC 在 `(429.61,115.91)` 与 `(1827.24,115.91)` mil 报 `Board Outline / Slot Region` 0 距离（要求 0.3mm）。
该线在**系统库**封装内（`lib_Footprint.get(0053327bf7f1d82b, 工程库)` 返回的 `libraryUuid` 仍为系统库 0819…，
`lib_Footprint.updateDocumentSource(...)` 返回 `false`，无法原地修改）。旋转/移动只能改变位置，不能消除这条内部冲突：
- 旋转 90° 并贴底后实测新增 `Board Outline / TH Pad`（0.237mm < 0.3）与 `Board Outline / Slot Region` 0 距离；
- 把 y 外移到槽前留 0.406mm 后，仅剩 e23 与 e16 的**封装内固有**冲突 2 条。

处置建议（待用户确认，二选一）：
1. 把该封装复制到个人库、删掉 e23 的 `BOARD_OUTLINE` 语义（或改到 48 元件外形层），并替换 J3/J4 所用器件；
2. 换用不带沉板槽的 6.35mm 插座封装（需重新核验机械尺寸/料号）。

当前 J3/J4 槽前到板边 0.406mm（满足槽/板边 0.3mm 规则），插座插口在板边外侧约 1.8mm，待机械实配复核。

## 3. 测试点改为贴片

- 旧：`TP1–TP25` = `C492400`（1×1P 2.54mm 直插排针，TH）。
- 新：`C238130`（5017 SMD 测试点，1 焊盘 135×70mil≈3.43×1.78mm，封装 `TEST-SMD_L2.7-W1.0`）。
- 办法：`SCH_SourcePrimitiveComponent.replace` 因符号/引脚相对坐标偏差 >5% 被拒（每次真实返回均记录在
  `tmp/logs/exp_tp_replace*.out.txt`），改为逐位号 `remove` + `add`（新器件 pin1 相对坐标 -20，旧为 -30，
  `add` 位置取旧 pin 绝对坐标 +20mil，使原引线端点仍落在新 pin 上）。
- 结果：25/25 替换；`sch-netlist-Protel2-after.txt` 与设计源比对 **72/72 网络一致（mismatch 0）**；
  ERC 363 条均为 warn、0 error。设计源 `hardware/design/design.mjs` 的 `TP_PART` 与
  `netlist.json`/`bom-from-netlist.csv` 已同步重建。
- PCB 侧 `pcb_Document.importChanges(schUuid,true)` 两次后 25 个 TP 变为 SMD 焊盘（RECT 135×70mil），并按 §2 重新摆放。

## 4. 安装孔与天线禁铜区

- 安装孔：3 个 **NPTH Φ3.2mm**（M3 螺钉，无铜环、无网络），中心 (3.4,3.4)、(66.6,3.4)、(3.4,47.6) mm，
  `pcb_PrimitivePad.create(12,'MHn',x,y,0,['ELLIPSE',126,126],'', ['ROUND',126],0,0,0,false,0)`。
  第 4 角（右上）被 U3 模组天线区占用，未设孔（记录为限制）。
- 安装孔禁铜区：3 个 6.4×6.4mm 区域（层 12 MULTI，规则 `NO_FILLS|NO_POURS`），区域名 `MHn_KEEPOUT_6.4mm`。
- 天线禁铜区：`ANT_KEEPOUT_ALL_LAYERS`，x 48–70、y 45.6–50 mm，层 12，规则
  `NO_WIRES|NO_FILLS|NO_POURS|NO_INNER_ELECTRICAL_LAYERS`。
  依据：U3 = ESP32-S3-WROOM-1（18×25.5mm），天线在模组上端；当前模组本体 y 23.25–48.75，
  侧排焊盘最高到 y 45.34（线内实测），故禁铜区 y 从 45.6 起，覆盖天线区+到板边的余量。
  **限制**：Espressif 要求天线周围约 15mm 无铜/无件，本板 70×50mm 无法满足；当前天线端距板边 1.25mm，
  建议在编辑器 GUI 中把模组上移使天线伸出板边（本 API 不能保证伸出后的机械/3D 复核，标 NOT_RUN）。

## 5. 重建覆铜后的 DRC（真实读数）

`pcb_Drc.check(true,false,false)` → `failed / 270`：

| 类别 | 数量 | 说明 |
|---|---:|---|
| Board Outline / Slot Region | 2 | J3/J4 封装内 e23×e16，固有冲突（见 §2.1） |
| SMD Pad 未连接 | 258 | 尚未布线（预期） |
| TH Pad 未连接 | 10 | 尚未布线（预期） |

焊盘-焊盘、焊盘-孔、覆铜-焊盘等间距违规均为 **0**。

## 6. 下一步

1. 切换到 4 层规则集（记录依据）并设置默认线宽/过孔；
2. 按 ①电源回路 → ②模拟链路 → ③USB 差分（按叠层解 90Ω）→ ④I²S → ⑤低速 分组布线，每组后重建覆铜+DRC+提交；
3. 解决或向用户提交 §2.1 封装冲突与 §4 天线伸出量两项机械待办。
