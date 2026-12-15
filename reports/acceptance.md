# 设计验收报告（自动生成汇总，2026-12-16）

## 1. 交付物清单

| 交付物 | 路径 | 状态 |
|---|---|---|
| 可编辑 .eprj3 工程 | `hardware/eda/AudiometerLCEDA/` | 存在（真实文件） |
| 原理图（5 页） | 工程内 `sch/Audiometer-HW/*.esch2` + PNG `reports/hardware/schematic/` | 完成 |
| 网表（原理图 Protel2） | `reports/hardware/sch-netlist-Protel2.txt` | 完成，与设计源 71/71 一致 |
| 网表（PCB） | `hardware/manufacturing/Audiometer-PCB_netlist.txt` | 已导出 |
| BOM | `hardware/manufacturing/Audiometer_sch_bom.csv` / `Audiometer-PCB_bom.csv` | 已导出 |
| SMT 坐标 | `hardware/manufacturing/Audiometer-PCB_pick_and_place.csv` | 已导出 |
| Gerber + 钻孔 | `hardware/manufacturing/Audiometer-PCB_gerber.zip` | 已导出（**但 DRC 未通过，不可投产**） |
| PCB 预览 PDF | `reports/hardware/pcb-preview.pdf` | 已导出 |
| 设计规格/证据/预算/接口 | `hardware/design-spec.json` 等 | 完成 |

## 2. 验收状态（PASS / FAIL / NOT_RUN）

| 类别 | 结论 |
|---|---|
| 仓库与 git 历史 | PASS（多次真实提交，逐步 push） |
| 阶段 A CLI 能力 | PASS（临时工程全流程实测） |
| 阶段 B 选型/预算/接口文档 | PASS（设计计算；库存价格未获取） |
| 阶段 C 原理图 | PASS（网表 71/71 一致；ERC 0 error） |
| 阶段 D PCB 布局 | PARTIAL（126 器件分区摆放，仍有 11 条器件间距违规） |
| 阶段 D 四层叠层 | PASS（4 层已设） |
| 阶段 D 布线 | PARTIAL（autoroute-2：1376 tracks / 178 vias；6 条未连接） |
| 阶段 D 铺铜 | PARTIAL（8 块覆铜：L1/L2/L3/L4 GND + L3 电源分区 3V3_D/SYS/3V3_A/AMP_SUPPLY；重建后 4 块有填充） |
| 阶段 D 天线禁铜区 | NOT_RUN |
| 阶段 D USB 阻抗 / 电源线宽加宽 / BTL 成对布线 | NOT_RUN（当前为自动布线默认线宽） |
| 阶段 D DRC | FAIL（250 条 spacing + 6 未连接） |
| 阶段 E 制造文件导出 | PASS（已导出，**不代表可投产**） |
| 阶段 E 网表一致性 / 未布通 / BTL 隔离复核 | PARTIAL（网表已比对；PCB 侧未复核） |
| 实物台架 | NOT_RUN |

## 3. 结论

- 原理图设计完整、可编辑、网表与设计源一致；
- PCB 已完成四层设置、器件摆放与自动布线，**但原生 DRC 仍有 250 条 spacing + 6 条未连接**，
  另有 11 条器件间距问题、无铺铜、无天线禁铜区；
- **不满足 Skill 的製造放行条件，禁止下单制造。**
- 待完成：DRC 清零（重摆 + 重布 + 规则化线宽）、四层铺铜与铜皮重建、天线禁铜、阻抗求解、台架计划。