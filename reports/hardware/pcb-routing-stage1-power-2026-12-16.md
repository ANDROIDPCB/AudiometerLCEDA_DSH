# 布线阶段 ①：电源回路（2026-12-16）

前置：规则集（见 `reports/hardware/pcb-ruleset-2026-12-16.md`）+ 布局 193125f。

## 1. 布线的"隐形障碍"与处置（实测）

极速引擎（`optimization: ULTRA_FAST`）不把以下**封装内部**几何当成障碍，第一次跑电源后 DRC 报出：

| 问题 | 数量 | 处置 |
|---|---:|---|
| Track 穿过 U1 裸露焊盘（GND 多边形焊盘，最小间距 0.048mm） | 12 | 顶层 NO_WIRES 区域 `KEEP_U1_EP_PAD`(18.05–19.95, 44.05–45.95) |
| Track 穿过 J1 的 GND 多边形焊盘 | 4 | 顶层 NO_WIRES 区域 `KEEP_J1_GND_A1B12_R270`/`KEEP_J1_GND_B1A12_R270` |
| Via 落在 U1 EP 内 / 贴边（BQ_TMR、NCHG、SYS 等） | 4 | 同上区域 |
| Track 贴到 J1 封装内 2 个 φ0.6mm 定位孔（footprint 内 FILL 圆，layer 12） | 4 | MULTI NO_WIRES 区域 `KEEP_J1_LOCATE_HOLE_1/2` |
| （预防）J3/J4 封装内沉板槽 FILL（layer 12） | — | MULTI NO_WIRES 区域 `KEEP_J3_SLOT_REGION`/`KEEP_J4_SLOT_REGION` |

这些区域只禁布线（规则 5），不影响 GND 覆铜填充（GND 由覆铜/热焊盘连接）。
第一次违规的 12 条 Track 与 4 个 Via 由 `clearRouting` 后重布（未逐条手改）。
第二次仍有 4 条 VBUS 走线穿/贴 J1 定位孔，逐条 `pcb_PrimitiveLine.delete` 后按网络重布。
日志：`tmp/logs/route_pwr*.out.txt`、`viol_pads*.out.txt`、`slotviol.out.txt`。

## 2. 电源组布线

- 网络（19）：VBUS、VBUS_F、SYS、SYS_SW、BAT、BUCK_L1/L2、BUCK_VAUX、BUCK_FB、3V3_D、3V3_A、AMP_SUPPLY、
  BQ_ILIM、BQ_TMR、BQ_ISET、BAT_NTC、nCHG、PGOOD_N、CHG_LED。
- 引擎配置（脚本生成 `tmp/gen_route.mjs` → `tmp/js/route_pwr.js`，实际读回可用）：
  - `rules`: clearance 10mil、padClearance 10mil、edge 12mil、holeToHole 10mil、width 8mil、via {d:26,h:12} mil
  - 层：L1 signal（H 偏好，cost 1.0）、L2 plane GND、L3 signal 1.25、L4 signal（V 偏好 1.15）
  - 网络类：PWR_RAIL 宽 20mil（8 条主电源轨）、PWR_SW 宽 31mil（BUCK_L1/L2）、PWR_SENSE 宽 10mil；
    `neck` 8–10mil；`keepExisting: true`；`skipNets` = 其余 52 条（只布本组）。
- 作业 `fe-auto-mxpoqpma-hokur8` completed（100%），几何在正常结束时提交。
- 结果（`route_status` 读回）：**588 tracks / 84 vias**；8 块覆铜重建，填充数 175/22/22/21。

## 3. 原生 DRC（真实读数，`pcb_Drc.check(true,false,false)`）

`failed / 181`：

| 类别 | 数量 | 说明 |
|---|---:|---|
| Board Outline / Slot Region | 2 | J3/J4 系统库封装 e23×e16 固有冲突（见 round2 报告 §2.1，未解决） |
| No Connection | 179 | 尚未布线的 ②–⑤ 组（54 条网络）预期 |

**本组 19 条电源网络的 Track/Track、Track/Pad、Track/Via、Via/Pad、Track/Slot、Track/Keepout 均为 0 违规。**
