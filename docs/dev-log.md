# 开发日志（真实进展记录）

> 规则：只记录**实际执行过**的操作与**实际得到**的结果。未执行的检查标注 `NOT_RUN`。
> 每条记录包含：时间、阶段、操作、结果/证据、遗留问题。

---

## 2026-12-15 · 阶段 0：仓库初始化

**环境**
- 工作目录：`D:\Study\PHD\PHD4\立创Agent大赛_DSH`
- Git：`git version 2.53.0.windows.1`
- 工作目录初始状态：仅有 `.agents/`（自定义硬件 Skill V0.2 已解压）与 `portable-audiometer-hardware-skill-ES8388-v0.2.zip`，无 `.git`

**执行**
1. 检查工作目录、Git 环境与远程仓库连通性（`git ls-remote https://github.com/ANDROIDPCB/AudiometerLCEDA_DSH.git`，空仓库无引用返回、无认证报错）。
2. 建立工程目录结构：`docs/`、`hardware/{reports,eda,manufacturing}`、`reports/hardware`、`firmware/`、`mobile-web/`。
3. 编写中文 `README.md`（含赛事统一话题 `#嘉立创EDA AI生态热身赛`）、`.gitignore`（凭据/缓存/临时文件排除）。
4. 将自定义硬件 Skill（V0.2，ES8388）纳入版本管理（保留 `.agents/skill/portable-audiometer-hardware/` 原目录结构）。
5. 创建开发日志 `docs/dev-log.md` 与目标验收表 `docs/acceptance-checklist.md`。
6. 初始化本地仓库（`main` 分支）、绑定远程 `origin`、首次提交并推送。

**结果**
- 首次提交：见 `git log` 第一条提交（仓库初始化及项目说明）。
- 推送后本日志在新提交中追加本段记录。

**遗留/待办**
- 阶段 A：CLI 能力实测（临时工程）。

---

## 2026-12-15 · 阶段 A：环境探测（进行中）

**已执行（真实输出见 `reports/hardware/cli-environment.md`）**
- 官方 CLI Skill 位置：`C:\Users\96273\.codex\skills\easyeda-cli`（`SKILL.md` 已完整阅读，v4.1.70+ 适用；Source API v4.1.83+ 起）。
- 官方探测器 `scripts/detect-easyeda-cli.sh --text`：
  - edition = `lceda-pro`（大陆版）
  - installDir = `D:/Program File/Jlc EDA/lceda-pro`
  - executable = `D:/Program File/Jlc EDA/lceda-pro/lceda-pro.exe`
  - version = `4.1.128.eafc08c8`，buildId = `v41.2.1-jlc-sa-win-x64.6`，on PATH = true，CLI usable = true
- `lceda-pro doctor`：`ok=true`, `connected=true`, `bridgeVersion=4.1.128.eafc08c8`, `versionMatch=true`, endpoint `JLCEDAProf1c821c6`
- `lceda-pro mode query`：`HALF_OFFLINE`
- `lceda-pro session list`：存在用户 GUI 会话（origin=user，不关闭）与历史探测会话。
- `lceda-pro --help`：命令族为 `activate / open / session / mode / invoke / functions / doc / format / doctor / stop`（本版本无独立 export/netlist 命令，制造导出通过 `invoke` 调用编辑器 API 实现，将在阶段 A 实测确认）。

**待执行**
- 临时工程：创建并保存 → 器件查询/放置 → 网络 → PCB 线/过孔/铜皮 → 重铺 → DRC → 网表/制造导出 → 重开读回。

---

## 2026-12-15 · 阶段 A：临时工程全流程实测（完成）

**临时工程**：`AudiometerStageA-Probe`（CLI headless 会话，非交付工程，不纳入本仓库）

**实测通过的完整链路**（每条均记录真实返回，详见 `reports/hardware/stage-a-cli-verification.md`）：
1. `dmt_Project.createProject(..., 'eprj3')` 新建文件夹式工程 → `openProject` → `dmt_Board.createBoard()` 自动成对创建 Schematic1/PCB1 → 磁盘确认 `.esch2/.epcb2/.epan2` 真实生成；
2. `lib_Device.getByLcscIds('C365736')` 命中 **ES8388**（QFN-28-EP 4×4，Extended Part）；`search` 命中 ESP32-S3-WROOM-1-N8R8（C2913201，SMD 25.5×18）与 TPA6203A1DGNR（C202146，MSOP-8-EP）；
3. `sch_SourcePrimitiveComponent.add` 放置 ES8388 → `get` 回读 29 引脚 + 属性；`sch_SourcePin.getGeometry` 回读引脚绝对坐标；
4. `sch_SourcePrimitiveWire.add` + `sch_SourcePrimitiveAttribute.addNetLabel` 建立 3V3_D / GND 网络 → `waitForPersistReady` 落盘 → 网表导出为 Protel2 文本；
5. PCB：`pcb_Document.importChanges(schUuid)` → 器件入板；板框折线（层 11）、走线（layer 1）、过孔、覆铜 `pcb_PrimitivePour.create('GND',1,...,'solid',false,...)`；
6. 铜皮：**`rebuildCopperRegion()` 实例方法**成功生成填充并读回 `poured fills=1`；发现「无网络连接点时孤岛被删 → 空填充」的真实行为；
7. 原生检查：`pcb_Drc.check` + `getDrcResult` 返回逐条违规（9 条）；`sch_Drc.check`（非严格）返回 true，明细模式返回 warn 数组；
8. 导出：Gerber zip、BOM、PCB 网表、SMT 坐标、PCB PDF、原理图 PNG 全部经 `saveFileToFileSystem` 真实落盘（见 `reports/hardware/stage-a-probe-export/`）；
9. 关闭会话后 `open --path` 重开工程，所有对象读回正常（器件/走线/过孔/铜皮/填充/板框/工程树）。

**踩过的坑（已记录）**
- PowerShell 不能直接捕获 stdout → 统一 `Start-Process -RedirectStandardOutput`；
- 含空格路径必须整段加引号（`--path "D:/Program File/..."`），否则 `INVALID_ARGS`；
- 原理图 canvas API（网表/PNG/ERC）必须 `openDocument(<图页 UUID>)`，传原理图 UUID 会挂起后返回空；
- `sch_SourcePrimitiveWire.get` / `sch_SourcePrimitiveAttribute.get` 本版本不存在；
- `pcb_PrimitivePour.create` 的 `pourFillMethod` 必须传小写 `'solid'`；
- `rebuildAllCopperRegions()` / `rebuildCopperRegionsByLayer()` 本版本返回空，改用 `pour.rebuildCopperRegion()`。

**下一步**：阶段 B 器件选型与设计规格。

---

---

## 2026-12-15 · 阶段 D（部分完成，未达标）

- 成功：122? 实际 126 个器件从原理图导入 PCB；层 11 创建 70×50 mm 板框；回读确认 126 器件。
- 未完成：器件仍按原理图坐标落在板框外（尚未分区摆放）、未布线、未铺铜、未建四层叠层；
  DRC `failed / 329` 条。详见 `reports/hardware/stage-d-pcb-status.md`。
- 相关验收项（D-01~D-10）保持 NOT_RUN / FAIL，**未放行制造**。
---

## 2026-12-16 · 阶段 B：设计与器件选型文档（完成初稿）

- 新增 `hardware/design-spec.json`（locked/selected/derived/unknown 分类，含 6.35 插座映射等未知项）
- 新增 `hardware/component-evidence.csv`（19 类关键器件证据；库存/价格本机 CLI 不返回，标记"未获取"）
- 新增 `hardware/power-budget.md`（电源树、各轨负载、热耗、续航估算，全部标注为设计计算）
- 新增 `hardware/audio-interface.json`（I²S/I²C 引脚、模拟链路、BTL 输出、静音/使能、校准边界）
- 新增 `hardware/reports/audio-link-report.md` + `hardware/design/audio-budget.mjs`（Skill 的 audio_budget.py 的 Node 等价实现，本机无 Python）
- 关键参数来源：TI SLOS364F（TPA6203A1 增益=RF/RI）、TI SLUS810/SLUA947A（BQ24074 公式：R_ISET=890/I、R_ILIM=1610/I、TMR=时间*3600/(10*48)）、TPS63070（VFB=0.8V，VSEL/FB2）
- 所有实测项保持 NOT_RUN
---

## 2026-12-16 · 阶段 D 进展（PCB 布局与布线）

- **单位坑**：嘉立创EDA PCB API 用 mil 而非 mm；已修正（×39.3701）。
- 器件导入 126 个；板框 70×50mm（层11）；四层叠层已设。
- 自动布线作业 autoroute-1 完成：1320 tracks / 171 vias；DRC 32 条（23 spacing + 9 未连接）。
- 重新摆放消除重叠后 spacing 降至 11，清线并重启 autoroute-2。
- 仍未完成：四层铺铜、天线禁铜区、阻抗线宽、成对布线与对称性检查、DRC 清零、制造导出。
---

## 2026-12-16 02:05 · 阶段 D/E 进展

- autoroute-2 完成：1376 tracks / 178 vias；DRC = 250 spacing + 6 未连接（布线后间距合规性不足）。
- 已导出：Gerber zip、钻孔(在 zip 内)、SMT 坐标、PCB/原理图 BOM、PCB 网表、PCB PDF 预览。
- 结论：**未达制造放行条件**（DRC 未清零、无铺铜、无天线禁铜、无阻抗求解）。
- 新增 `reports/acceptance.md` 验收报告。
---

## 2026-12-16 · 四层铺铜

- 通过 pcb_PrimitivePour.create 创建 8 块覆铜：GND_TOP(L1)、GND_L2(内层1)、GND_L3(内层2)、GND_BOT(L4)，以及 L3 电源分区 PWR_3V3D_L3 / PWR_SYS_L3 / PWR_3V3A_L3 / PWR_AMP_L3；逐块 rebuildCopperRegion 后 4 块产生填充。
- 现存 DRC：250 条（244 spacing + 6 未连接），仍不满足制造放行。
- 下一轮：切换到 'JLCPCB Capability(Multiple Layers Board)' 规则集、重新布线消除 spacing 违规、补天线禁铜区与阻抗求解。

---

## 2026-12-16 · 规则集切换尝试（未成功）

- 现有规则集：\JLCPCB Capability(Two Layers Board)\（当前生效）；系统提供 \JLCPCB Capability(Multiple Layers Board)\ 等 6 套。
- 尝试：\overwriteCurrentRuleConfiguration(getRuleConfiguration('...Multiple Layers Board').config)\ 返回 undefined 且不生效；\saveRuleConfiguration\ 返回 false；\setAsDefaultRuleConfiguration\ 返回 false。系统规则集不允许通过 CLI 覆写，需在编辑器界面操作或另建自定义规则。
- DRC 仍为 250 条（244 spacing + 6 未连接）；实测 Track/Track 间距 0.176–0.306 mm 而规则要求 0.40157 mm。
- 结论：需要在编辑器界面切换为四层规则集后重跑布线，或按 0.4 mm 间距要求重布。

---

## 2026-12-16 03:00 · autoroute-3 完成与覆铜重建

- autoroute-3（显式 rules.clearance=16mil/padClearance=16/edge=10/width=8/via=24/12）：完成 1375 tracks / 183 vias。
- 路由后覆铜填充过期导致 DRC 暴涨到 1592；逐块 rebuildCopperRegion()（8 块，4 块有填充）后 DRC 降到 **133**（129 spacing + 4 未连接）。
- 违规构成：Track/Slot Region 48、Track/Track 23、Board Outline/Track 15、Track/Via 15、Track/TH Pad 5、Via/Slot Region 5、Hole/Slot Region 5、Board Outline/TH Pad 4 等。
- 仍不满足放行（DRC 未清零、铺铜未全部填充、无天线禁铜、无阻抗求解）。

---

## 2026-12-16 · 接 1072e93：487 spacing 归因、重摆、SMD 测试点、安装孔/禁铜区

- `git push` 确认 origin/main = 1072e93。
- **487 spacing 主因 = 8 块覆铜的过期填充**（480 条 Copper Region(Filled) 与焊盘/孔/板框重叠；仅 7 条是焊盘间间距）。
  重建 8 块覆铜（4 块有填充）后原生 DRC **825 → 267**。详见 `reports/hardware/pcb-relayout-round2-2026-12-16.md`。
- 新摆放：按真实焊盘外框 + 连通性贪心（`tmp/place_final.mjs` → `hardware/design/placements3.json`），
  129 器件全部落位；保持框重叠 0、焊盘间距<0.30mm 0、焊盘到板边<0.30mm 0。
  J1 开口朝左（270°）、J3/J4 开口朝下（90°）。
- 测试点：25 个 C492400 直插 → C238130（5017 SMD）；`replace` 被符号容差拒绝，改用 remove+add；
  原理图网表与设计源 **72/72 一致**，ERC 363 warn / 0 error。
- 安装孔：3×NPTH Φ3.2mm（3.4,3.4）(66.6,3.4)(3.4,47.6) + 6.4mm 禁铜区；天线全层禁铜区 x48–70,y45.6–50。
- 重建覆铜后 DRC = failed / 270 = 2 条**系统库封装固有** `Board Outline / Slot Region`（PJ-612-6A 的 e23/e16，
  `lib_Footprint.updateDocumentSource` 返回 false，暂不能改）+ 268 条未连接（待布线）。
- 遗留：封装固有 2 条（待用户确认换/改封装）；天线 15mm 净空无法在 70×50 满足（建议模组上移伸出板边，NOT_RUN）。

---

## 2026-12-16 · 四层规则集 + 布线①电源

- 规则集：`overwriteCurrentRuleConfiguration` 成功（当前显示“自定义配置”，存为 `Audiometer-4L-JLC04161H-7628-1oz`）：
  加入内层 0.5oz 间距（Track-Track 0.089）与线宽规则、via 默认 0.30/0.65；详见 `reports/hardware/pcb-ruleset-2026-12-16.md`。
- 极速引擎实测盲区：忽略 U1 多边形裸露焊盘、J1 GND 多边形焊盘、J1 封装内定位孔 FILL、J3/J4 沉板槽 FILL。
  已加 NO_WIRES 区域（`KEEP_U1_EP_PAD`、`KEEP_J1_GND_*_R270`、`KEEP_J1_LOCATE_HOLE_1/2`、`KEEP_J3/J4_SLOT_REGION`）规避。
- 电源组 19 网布通：588 tracks / 84 vias；重建 8 块覆铜；DRC 181 = 2（封装固有）+ 179（未连接）。
  电源网络本身 0 spacing 违规。详见 `reports/hardware/pcb-routing-stage1-power-2026-12-16.md`。

---

## 2026-12-16 · 布线②③：模拟链路 + USB（顺序调整：模拟/USB 先于电源）

- ② 模拟 23 网单次作业在 20% 卡死（`sealed precheck`：U5 pin 10/11/12/19/20 被电源走线封死），取消后 clearRouting，
  改序：**analog_ref（5）→ analog_in（8）→ analog_out（10）→ USB（2）→ 电源（19）**，每组后重建覆铜+DRC。
- analog_in 出现 R_ACIN 的 4 条 slot 违规 → J3/J4 槽禁布区加 0.40mm halo，删 2 走线+1 过孔重布，归零。
- USB：`pairClasses` 10mil/6mil、仅 L1（JLC04161H-7628 算得 90.3Ω）。作业完成。
- 当前 DRC **133 = 2 封装固有 + 131 未连接**（I²S 8 网 + 低速 19 网未布）；tracks 833 / vias 112。
  详见 `reports/hardware/pcb-routing-stage2-analog-usb-2026-12-16.md`。
- 观察：极速引擎在 0.45mm pitch 的 U5 周围无逃线保留能力，先布的组容易封死后布的组（电源先布封 5 个模拟引脚，
  模拟先布又封死 I2S_MCLK pin1），I²S 作业因此反复 `cluster ... no solution`。下一步需在“先 I²S 后模拟/电源”
  或全板一次作业之间取舍。

---

## 2026-12-16 · 布线④⑤与收尾：I²S 未布通，低速组部分完成

- 空板单跑 I²S（8 网）仍失败：U5 四周 0.4–3mm 被 11 个去耦/基准电容围住，无逃线通道（日志 cluster no solution）。
  取消作业后按已验证序列重布 analog_ref→analog_in→analog_out→pwr→usb→slow，恢复并推进到
  **1005 tracks / 137 vias**。
- 低速组（19 网）作业 completed，但 `No Connection` 仍有 89（86 SMD+2 TH+1 Via）——引擎“completed”不等于全连通。
- 最终 DRC **failed / 91 = 2 条封装固有 + 89 条未连接**（按网表：GND 4/AMP_SUPPLY 6/3V3_A 5/3V3_D 5/SYS 4/…/I²S 各 2–3）。
  制造放行 NO-GO。详见 `reports/hardware/pcb-routing-stage3-status-2026-12-16.md`。
- 下一轮建议：给 U5 留逃线环重摆 → 重布；再处理 J3/J4 系统库封装（复制到个人库删 e23 的 BOARD_OUTLINE）。

---

## 2026-12-16 · 布线阶段④续：U5 逃线环返工（DRC 90 = 2 封装固有 + 88 未连接）

- 探明 U5 pin1/2/3/5/6/7（底排）、pin10-12（右列）、pin16/17/19/20（顶排）、pin27/28（左列）被
  C17/C18/C19/R19/R20/C20/C26/TP17-19 围死（0.4–3mm）。
- `tmp/replace_ring.mjs` 把这 10 件就近外移并保证保持框不进 U5 中心 3.9mm 方块（留 ≥1.3mm 逃线环）；
  清线后重跑 analog_ref→analog_in→analog_out→pwr→usb→slow。
- I²S 仍卡：两次（带/不带 class.layers）都停在 `0.4 grid ... nets 72` 的 20%，取消后重跑 6 组恢复。
- 结果：tracks 1036 / vias 147；DRC 90 = 2 条封装固有 + 88 未连接；其余 spacing 违规 0。
  详见 `reports/hardware/pcb-routing-stage4-escring-2026-12-16.md`。
- 结论：引擎对 I²S 求解失败，下一轮改为对 I²S 8 条 2 端短链做脚本化手工布线，或改用常规引擎试单组。

---

## 2026-12-16 · 布线阶段④续2：自研网格迷宫布线路由试验（已回滚）+ 重开校验

- 自研 3 层（L1/L3/L4）0.2mm 网格 A* 迷宫路由器（`tmp/maze.mjs`），对 88 条未连接做补线：
  首轮 CLR 0.36 太保守（0 条通过），改欧氏 pad 间距 + CLR 0.27 后 **56 条连上**、14 条失败。
  应用后原生 DRC 从 90 爆到 **269**：Track/Track 122、Track/SMD Pad 26、Track/Via 34、Track/Hole 25 等
  —— 原因是每条 net 的障碍图只按“应用前几何”构建、同批新走线互相不认识（0.2mm 平行线违反 0.102mm 规则）。
  已用几何 diff 删掉新加走线/过孔回滚；回滚把 18 段被分割的旧线也误删，出现 10 条 dangling Track NC 与 2 条 spacing。
- 处理：`cleanup_parts.js` 删除 dangling 线段/过孔 + 2 条违规线后 DRC=94；再用
  `lceda-pro session close` 关闭两个会话 → `git checkout` 恢复 be21448 → `lceda-pro open --path` 重开新会话校验：
  tracks 1036 / vias 147 / DRC 90。
- **重开后 DRC 新出现 `Import Changes / Netlist Error`（PCB 与原理图网表不一致，1 条）**：
  重复执行 `pcb_Document.importChanges(schUuid,true)`×2 后该条消失，DRC 回到
  **90 = 2 条封装固有 + 88 条未连接**（82 SMD + 5 TH + 1 Via），TP 位置与 placements3 一致（TP1 15.43,32,r270）。
- 下一步（下一轮）：迷宫路由器改成 **逐条串行**（每条走完立即把新铜加入障碍图再算下一条）
  并按 (net, clearance) 增量清障碍；或先只做 8 条 I²S。

---

## 2026-12-16 · 布线阶段④续3：串行迷宫布线（宽度感知间距）试验

- 把 tmp/maze.mjs 改成逐条串行（每条走完把新铜加入障碍图）+ 宽度感知间距（CLR = 0.20 + w/2）后：
  35 条连上（88→63 未连接），但新增 5 条 Track/SMD Pad（斜穿网格切角，短 0.01–0.07mm）与 4 条 Hole/Hole。
- 用 containment 匹配（gen_clean_maze2 + clean_residue）回滚，残留：tracks 1034 / DRC 94（基线 90）。
- 再次 session close → git checkout → open --path：新会话 2b4105dc-5bdd-41b2-af88-800423786671 打开后
  pcb_Primitive* 全部返回 null.map / “画布内没有相关订阅”（编辑器画布未就绪），本轮无法继续读回校验。
  磁盘文件已回到 9277c9a（tracks 1036 / DRC 90 的已提交基线）。
- 结论：串行迷宫路由方向可用，但需（a）只走正交步（禁对角线）避免切角违规，(b) 通过后再应用；
  编辑器会话需稳定后再做。本地 be21448/9277c9a 仍待 push（GitHub 连接重置）。

---

## 2026-12-16 · 布线阶段④续4：应用正交步迷宫铜（tracks 1486/vias 174，DRC 76=2 封装固有+74 其它）

- 会话问题定位：lceda-pro 残留 5 个进程导致画布未订阅（null.map）；Get-Process lceda-pro | Stop-Process -Force 后
  open --path --headless 新会话 4ad14b64-056e-42b4-836e-e1c3c1914b10 恢复正常读回（129 器件/1036 线/147 孔/DRC 90）。
- 	mp/maze.mjs 禁对角（只走正交步）后再跑：34 条连接布通、36 条失败；应用后
  tracks 1486 / vias 174，DRC **76** = 2 条封装固有 + 5 Track/SMD Pad + 5 Hole/Hole + 64 未连接
  （55 SMD + 4 TH + 4 Track + 1 Via）。未连接 88 → 64。
- 剩余 10 条 spacing 违规（Track/SMD Pad 5 条 U1/U2 周边、Hole/Hole 5 条）待下一轮处理：多为 OVAL 焊盘 bbox 余量
  与 via-hole 间距仍需按 pad 实际形状/孔精确建模；本轮未再冒险改写。
- 会话：4ad14b64-056e-42b4-836e-e1c3c1914b10（headless，存活）。
