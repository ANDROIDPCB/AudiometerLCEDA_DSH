# 阶段 A：嘉立创EDA CLI 能力实测报告（临时工程）

- 执行时间：2026-12-15
- 客户端：**嘉立创EDA专业版（lceda-pro）4.1.128.eafc08c8**，buildId `v41.2.1-jlc-sa-win-x64.6`
- 运行模式：`HALF_OFFLINE`；桥接 `connected=true`，`versionMatch=true`
- 会话：`open --headless true` 由 CLI 创建的会话（非用户会话），结束时已 `session close --destroy`
- 临时工程：`AudiometerStageA-Probe`（编辑器工程目录下，一次性验证用，非交付工程）
- 所有原始命令输出（JSON）见 `cli-logs/`，导出物见 `stage-a-probe-export/`

> 说明：Windows PowerShell 无法直接捕获 lceda-pro 的 stdout，本次统一用
> `Start-Process -Wait -RedirectStandardOutput` 落盘后读取；长任务用 `--timeout` 提升预算。

## 1. 项目与文档创建

| 能力 | 实际调用 | 结果 |
|---|---|---|
| 新建 .eprj3 工程 | `eda.dmt_Project.createProject(name, name, undefined, undefined, desc, undefined, 'eprj3')` | 返回工程 UUID `78ec4f75…`，磁盘生成 `AudiometerStageA-Probe.eprj3` 清单（文件夹式工程） |
| 打开工程 | `eda.dmt_Project.openProject(uuid)` + `waitForReady` | `opened=true`, `ready=true` |
| 创建板子/原理图/PCB | `eda.dmt_Board.createBoard()` | 自动成对创建 `Board1/Schematic1/PCB1`，并回读确认 |
| 工程树读取 | `getAllBoardsInfo()` / `getAllSchematicsInfo()` / `getAllPcbsInfo()` | 返回含 schematic/pcb 关联的完整结构 |
| 落盘验证 | 磁盘检查 | `sch/Schematic1/P1.esch2`、`pcb/PCB1.epcb2`、`panel/Panel1.epan2` 均真实生成 |

## 2. 器件库查询与放置

| 能力 | 实际调用 | 结果（真实返回） |
|---|---|---|
| 按立创编号取器件 | `eda.lib_Device.getByLcscIds('C365736')` | `ES8388`，库 UUID `0819f05c…`，封装 `QFN-28-EP(4x4)`，符号 UUID `20e08026…`，`JLCPCB Part Class: Extended Part` |
| 关键字搜索 | `eda.lib_Device.search('ESP32-S3-WROOM-1-N8R8')` | 命中 `C2913201`（Espressif，SMD 25.5×18 mm，板载 PCB 天线） |
| 关键字搜索 | `eda.lib_Device.search('TPA6203A1DGNR')` | 命中 `C202146`（TI，MSOP-8-EP，2.5–5.5 V，单声道差分输入） |
| 符号几何 | `eda.lib_Symbol.getGeometry(symUuid, libUuid)` | 返回 ES8388 28 引脚坐标/所在边、bodyBBox(±50,±80) |
| 放置器件（Source API） | `eda.sch_SourcePrimitiveComponent.add({projectId, schematicName, pageName, libraryUuid, name, x, y, designator})` | `{ok:true, value:{primitiveId:'b4d1f5872c253285', designator:'U1'}}` |
| 回读器件 | `eda.sch_SourcePrimitiveComponent.get(...)` | 返回 29 个引脚（含 EP 焊盘）、属性表（含 LCSC Part = C365736） |
| 引脚几何读回 | `eda.sch_SourcePin.getGeometry(...)` | 每个引脚绝对坐标/方向/所属 bodyBBox |

## 3. 电气网络

| 能力 | 实际调用 | 结果 |
|---|---|---|
| 创建导线 | `eda.sch_SourcePrimitiveWire.add({..., line:[[2840,3050],[2940,3050]], net:'3V3_D'})` | `{ok:true, primitiveId:'b534eacd…', net:'3V3_D'}` |
| 创建网络标签 | `eda.sch_SourcePrimitiveAttribute.addNetLabel({..., net:'3V3_D', x:2860, y:3050})` | `{ok:true, primitiveId:'f1d64efe…', net:'3V3_D'}` |
| 等待落盘 | `eda.sch_SourceDocument.waitForPersistReady({projectId, timeoutMs})` | `{ok:true, value:{waitedMs:~630, pendingDocs:[]}}` |
| 画布一致 | `eda.sch_Document.waitForAllDocsConsistent()` | `{ok:true, timeout:false}` |
| 网表导出（文本） | `eda.sch_Netlist.getNetlist('Protel2')` | 返回 Protel 网表（1120 字符，含 U1/ES8388/C365736 与引脚网络）**注意：必须先 `openDocument(<图页 UUID>)`**；用原理图 UUID 打开会失败（`getCurrentSchematicInfo` 为 undefined，网表等待 30 s 后返回空串） |

## 4. PCB 布局与布线

| 能力 | 实际调用 | 结果 |
|---|---|---|
| 打开 PCB 文档 | `eda.dmt_EditorControl.openDocument(pcbUuid)` + `waitForDocumentReady` | 成功 |
| 原理图导入 PCB | `eda.pcb_Document.importChanges(schematicUuid, false)` | `true`；`pcb_PrimitiveComponent.getAll()` 得到 `U1 @ (89.296, -286.143)` 层 1 |
| 板框 | `eda.pcb_PrimitivePolyline.create('', 11, eda.pcb_MathPolygon.createPolygon([0,0,'L',60,0,60,45,0,45,0,0]), 0.2, false)` | 成功，layer=11（BOARD_OUTLINE） |
| 走线 | `eda.pcb_PrimitiveLine.create('3V3_D', 1, 10, 10, 30, 10, 0.5, false)` | 成功，net=3V3_D, layer=1, w=0.5 |
| 过孔 | `eda.pcb_PrimitiveVia.create('3V3_D', 30, 10, 0.3, 0.6, 'VIA', null, null, false)` | 成功（DRC 后实际孔/盘被规则约束为 0.4/0.6） |
| 铜皮（覆铜边框） | `eda.pcb_PrimitivePour.create('GND', 1, polygon, 'solid', false, 'GND_TOP', 1, 0.2, false)` | 成功；**`pourFillMethod` 必须传小写 `'solid'`**，传 `'SOLID'` 内部异常 |
| 重建铜皮 | `pour.rebuildCopperRegion()`（单块，实例方法） | 返回带 `pourFills` 的对象；`rebuildAllCopperRegions()` / `rebuildCopperRegionsByLayer(1)` 在本版本返回 `[]`（未产生填充） |
| 铜皮读回 | `pcb_PrimitivePoured.getAll()` | `{count:1, fills:1}`；磁盘 `POURED` 记录含真实填充路径坐标 |
| 关键发现 | 只创建 GND 覆铜但没有 GND 连接点（焊盘/过孔/走线）时 | `keepIsland=false` 会把整片当作孤岛**删除**，`pourFill=[]`；加入 GND 过孔/走线后重建即产生真实填充 |

## 5. 原生设计检查

| 能力 | 实际调用 | 结果 |
|---|---|---|
| PCB DRC（门禁） | `eda.pcb_Drc.check(true, false, false)` | 返回布尔；探针初态 `false` |
| PCB DRC（明细） | `eda.pcb_Drc.getDrcResult()` | `{state:'failed', totalCount:9, violations:[{ruleName, errorType, layerIds, position, obj1, obj2, minDistance, clearance…}]}` — 真实逐条违规 |
| 原理图 ERC（门禁） | `eda.sch_Drc.check(false, false, false)` | `true`（非严格） |
| 原理图 ERC（明细） | `eda.sch_Drc.check(false, false, true)` | 返回条目数组（探针中 6 条 `type:'warn'`） |

## 6. 制造与图像导出

| 能力 | 实际调用 | 产物 |
|---|---|---|
| PCB 制版文件 | `eda.pcb_ManufactureData.getGerberFile()` | `probe_gerber.zip` 18 606 B |
| SMT 坐标 | `eda.pcb_ManufactureData.getPickAndPlaceFile()` | `probe_pnp.csv` 6 859 B |
| PCB BOM | `eda.pcb_ManufactureData.getBomFile()` | `probe_pcb_bom.csv` 6 748 B |
| PCB 网表 | `eda.pcb_ManufactureData.getNetlistFile('Protel2')` | `probe_pcb_netlist.txt` 7 526 B |
| PCB PDF | `eda.pcb_ManufactureData.getPdfFile()` | `probe_pcb.pdf` 274 514 B |
| 原理图 PNG | `eda.sch_ManufactureData.getPngFile()` | `probe_sch.png` 854 767 B（需先打开图页） |
| 文件落地 | `eda.sys_FileSystem.saveFileToFileSystem(uri, file, name)` | 成功写入仓库 `tmp/probe-export/`（CLI 启动的会话不受路径白名单限制） |

## 7. 保存 / 重开 / 读回

- `session close --session <id> --destroy` 关闭会话；
- `lceda-pro open --path "<工程>.eprj3" --headless true` 重新打开（**含空格路径必须整体加引号**，否则报 `INVALID_ARGS: Command 'open' does not accept extra positional argument: File/Jlc`）；
- 重开后读回结果：`U1`（x=3000,y=3000, 29 pins）、2 条 track（3V3_D/GND）、2 个 via、1 块 pour（GND_TOP）、1 条 poured（fills=1）、1 条板框折线、板子/原理图/PCB 树结构完整。
- 说明：`sch_SourcePrimitiveWire.get` / `sch_SourcePrimitiveAttribute.get` 在本版本**不存在**（`is not a function`），导线/网络标签的写后核验改为通过网表导出或 `sch_SourcePrimitiveComponent.get` 的 pins 网络字段完成。

## 8. 能力结论

| 需求 | 结论 |
|---|---|
| 创建/保存/重开 .eprj3 | ✅ 可用 |
| 器件查询/放置（真实立创库） | ✅ 可用 |
| 电气网络（导线/网络标签） | ✅ 可用（Source API） |
| PCB 布局/布线/过孔 | ✅ 可用（需 importChanges + canvas API） |
| 铜皮创建 + 重建 + 读回 | ✅ 可用（实例方法 `rebuildCopperRegion()`；注意孤岛删除行为） |
| 原生 ERC / DRC | ✅ 可用（明细可导出） |
| 网表/Gerber/钻孔(在 zip 内)/BOM/坐标/PDF/PNG | ✅ 可用 |
| 局限 | ① 原理图 canvas API 需按**图页 UUID** 打开；② 无 `sch_SourcePrimitive*.get`；③ `rebuildAllCopperRegions()` 在本版本返回空；④ PowerShell 需重定向捕获 stdout |
