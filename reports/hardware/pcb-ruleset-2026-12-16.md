# 四层规则集与阻抗计算依据（2026-12-16）

## 1. 当前生效规则集（真实读回）

- `pcb_Drc.getCurrentRuleConfigurationName()` → `自定义配置`（由系统 `JLCPCB Capability(Two Layers Board)` 覆写而来）
- `getAllRuleConfigurations()` → 7 项：6 个系统预设 + `Audiometer-4L-JLC04161H-7628-1oz`
  （`renameRuleConfiguration` 返回 true，但当前激活项仍显示 `自定义配置`，内容即下表）。
- 依据：LCEDA 4.1.128 自带 `JLCPCB Capability(Multiple Layers Board)` 预设与两层预设的差异（逐字段 diff）：
  - `Safe Spacing` 增加内层 0.5oz 规则：Track-Track **0.089mm**，其余 0.152/0.254/0.3/0.176mm 同外层；
  - `Physics.Track` 增加 `copperThickness0.5oz`（最小 0.089mm）；外层 1oz 最小线宽 0.102mm（两层预设为 0.127）；
  - Via 最小 0.2/0.3mm（两层预设 0.3/0.5）；
  - 其余（间距表、Zone、Drill、Silk、Mask 分析）与两层预设一致。
- 本次对当前配置的修改（脚本 `tmp/js/ruleset_4l.js`，读回验证）：
  - 外层 1oz 线宽默认 **0.20**、最小 0.102；新增内层 0.5oz 最小 **0.089**；
  - 新增内层 0.5oz Safe Spacing（Track-Track **0.089**）；
  - 过孔默认 **0.30 钻孔 / 0.65 焊盘**，最小 0.2/0.3。
- 未改动任何间距表数值（未放宽规则）。

## 2. 叠层与 USB 90Ω

实测（`pcb_Layer.getStackup()`，单位 mil）：

| 层 | 厚度 | 备注 |
|---|---:|---|
| Top(1) | 1.379 | 1oz |
| Dielectric1(361) | 59.449 (=1.51mm) | FR4 εr 4.5 |
| Inner1(15) | 1.37795 | |
| Dielectric2(362) | 0.46528 (=0.0118mm) | PP εr 4.5 |
| Inner2(16) | 1.37795 | |
| Dielectric3(363) | 0.46528 (=0.0118mm) | PP εr 4.5 |
| Bottom(2) | 1.378 | 1oz |

**结论：该叠层是 `setTheNumberOfCopperLayers(4)` 的默认插入结果，L1→L2 介质 1.51mm，内层间距 0.0118mm，
不可能实现 USB 90Ω。** 本机 `PCB_Layer.get*PhysicalStackingConfiguration` 一类 API 在 4.1.128 为存根
（实测返回 `[]`/空/`false`，`getStackup` 外的写接口无文档且不可用），CLI 无法改叠层厚度，需在编辑器 GUI 选择叠层。

设计依据改用嘉立创官方 4 层 1.6mm 命名叠层 **JLC04161H-7628**（1/0.5oz：外层 0.035mm，L1–L2 半固化片 0.2104mm εr 4.4，
内层 0.0152mm，芯板 1.065mm εr 4.6），来源：嘉立创阻抗计算器/叠层选择器（经 kicad-tools 记录核对，2026-09-10 核对 1/0.5oz 两项）。

按 Hammerstad–Jensen 微带 + 耦合微带近似（`tmp/impedance.mjs`）求解（h=0.2104mm，εr=4.4，t=0.035mm，边耦合）：

| 线宽 w | 间距 s | 单端 Z0 | 差分 Zdiff |
|---:|---:|---:|---:|
| 0.20mm | 0.09mm | 65.7Ω | 90.0Ω（s 小于 0.102mm 规则底线，不采用） |
| **0.25mm** | **0.15mm** | 59.6Ω | **90.3Ω** |
| 0.30mm | 0.20mm | 54.6Ω | 88.2Ω |

**采用 w=0.25mm（10mil）、s=0.15mm（6mil），仅顶层 L1（参考 L2），不做换层。**
自动布线器参数：`pairClasses: [{pairs:['USB_DP'], width:10, gap:6, layers:[1]}]`。

待办（NOT_RUN）：在编辑器 GUI 把叠层设为 JLC04161H-7628 并重跑阻抗/DRC；本报告按该叠层给尺寸但 EDA 内叠层字段尚未一致。
