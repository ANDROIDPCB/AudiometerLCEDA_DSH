# 设计验收报告（汇总，更新至 2026-12-16 晚）

## 1. 交付物清单

| 交付物 | 路径 | 状态 |
|---|---|---|
| 可编辑 .eprj3 工程 | `hardware/eda/AudiometerLCEDA/` | 存在（真实文件） |
| 原理图（5 页） | 工程内 `sch/Audiometer-HW/*.esch2` | 完成（TP 已换 SMD，网表 72/72） |
| 网表（原理图 Protel2） | `reports/hardware/sch-netlist-Protel2-after.txt` | 72/72 与设计源一致 |
| 网表（PCB） | `hardware/manufacturing/Audiometer-PCB_netlist.txt` | 已导出（旧版，待重导） |
| BOM | `hardware/manufacturing/`；`hardware/design/bom-from-netlist.csv` | 已导出（BOM 已含 TP C238130） |
| SMT 坐标 | `hardware/manufacturing/Audiometer-PCB_pick_and_place.csv` | 旧版，待重导 |
| Gerber + 钻孔 | `hardware/manufacturing/Audiometer-PCB_gerber.zip` | 旧版，**未随本轮更新，禁止投产** |
| 设计规格/证据/预算/接口 | `hardware/design-spec.json` 等 | 完成 |

## 2. 验收状态（PASS / FAIL / NOT_RUN）

| 类别 | 结论 |
|---|---|
| 仓库与 git 历史 | PASS（真实提交，逐阶段 push；最终一条因 GitHub 连接中断重试后确认） |
| 阶段 A CLI 能力 | PASS |
| 阶段 B 选型/预算/接口文档 | PASS（设计计算；库存价格未获取） |
| 阶段 C 原理图 | PASS（网表 72/72；ERC 363 warn / 0 error） |
| 阶段 D 布局 | PARTIAL：按真实焊盘外框重摆 129 件；焊盘间距<0.3mm=0、焊盘到板边<0.3mm=0、保持框重叠=0 |
| 阶段 D 四层叠层 | PARTIAL：4 层已设；**EDA 叠层字段是默认插入值（L1-L2 1.51mm 等），与 JLC04161H-7628 不一致，CLI 无法改** |
| 阶段 D 规则集 | PASS：4 层自定义配置（外层 1oz/内层 0.5oz 间距、线宽 0.2 默认、via 0.30/0.65） |
| 阶段 D 天线/安装孔 | PARTIAL：3×NPTH Φ3.2 + 6.4mm 禁铜区；天线全层禁铜区 x48–70,y45.6–50；15mm 全净空做不到（NOT_RUN 用户确认） |
| 阶段 D 测试点 | PASS：25×C492400(TH) → C238130(SMD)，网表一致 |
| 阶段 D 布线 | FAIL：1005 tracks / 137 vias；I²S 8 网未布通，各网仍有 open（No Connection 89） |
| 阶段 D 铺铜 | PARTIAL：8 块（L1/L2/L3/L4 GND + L3 四个电源区），4 块有填充（183/22/22/22），重建后覆铜-焊盘违规 0 |
| 阶段 D DRC | FAIL：91 = 2 条系统库封装固有（J3/J4 e23×e16）+ 89 条未连接 |
| 阶段 E 制造文件 | 旧版本，需在 DRC 清零后重导出；**禁止投产** |
| 实物台架 | NOT_RUN |

## 3. 结论

- 完成：真实焊盘外框重摆、SMD 测试点替换、安装孔+天线禁铜区、四层规则集、分组布线的电源/模拟/USB/低速大部分；
  DRC 由 825 → 91（其中 2 条为系统库封装固有、89 条未连接）。
- 未完成：I²S 8 网（U5 四周被去耦电容围死，需重摆留逃线环）、部分网络仍有 open（引擎 completed≠全连通）、
  EDA 叠层与 JLC04161H-7628 不一致（需 GUI 修改）、J3/J4 系统库封装 e23 冲突（需复制/改封装或换封装）、
  天线 15mm 净空（需模组上移伸出板边）、全部制造文件重导出、全部台架测试。
- **不满足 Skill 的制造放行条件，禁止下单制造。**
