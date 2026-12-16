# 原理图电气复核与排版优化报告（2026-12-16）

基线：`1b1a60e`（阶段 D/E 完成后的提交）

## 1. 基线记录

- 工程：`hardware/eda/AudiometerLCEDA/AudiometerLCEDA.eprj3`（不重建工程，仅增量修改）
- 原理图：`Audiometer-HW`，5 页 POWER / MCU_USB / AUDIO_CODEC / AUDIO_DRIVER_JACKS / RESPONSE_DEBUG
- 基线网表副本：`reports/hardware/baseline/sch-netlist-Protel2-before.txt`
- 基线原理图图片：`reports/hardware/baseline/schematic-before/`（共 5 张）
- 基线设计源副本：`reports/hardware/baseline/design-before.mjs`

## 2. 电气复核（逐项）

| 项目 | 结论 | 依据 / 处理 |
|---|---|---|
| BQ24074 BAT 旁路电容 | 已补 | 新增 **C42 = 4.7 µF**（C16210）接 BAT↔GND；此前缺该电容（数据手册要求对 BAT 引脚就近旁路） |
| IN / OUT 电容 | 通过 | C1=4.7 µF（VBUS_F↔GND）、C2=4.7 µF（SYS↔GND）；与 TI 典型应用一致 |
| R3 输入限流 | 通过（计算） | R3=3.24 kΩ → I_IN = 1610 / 3.24 kΩ ≈ **497 mA**；EN1=GND、EN2=VBUS_F 选择 ILIM 模式 |
| R4 充电电流 | 通过（计算） | R4=1.78 kΩ → I_CHG = 890 / 1.78 kΩ ≈ **500 mA**（约 0.42C，对 1200 mAh 电池） |
| R5 安全定时 | 通过（计算） | R5=30 kΩ → T = (30 kΩ × 10 × 48) / 3600 = **4.0 h** |
| 电池温度检测 | 已改进；**仍待实测** | 原设计只有 R6=10 kΩ 固定电阻，TS 恒为 25 ℃ 等效，**无温度保护**。本次将 J2 改为 3P（B3B-PH-K-S，C131339），引脚 3 = NTC；网表 `BAT_NTC` 连接 J2-3 / R6-1 / U1-1。**有 NTC 电池时 R6 应 DNP**；无 NTC 时 R6 装 10 kΩ 模拟 25 ℃。NTC 型号/β 值与 BQ24074 温度窗匹配情况 **待验证（NOT_RUN）** |
| SW1 电流能力 | **待验证** | LCSC 库只给出额定电压 30 V DC，未给出额定电流；整机峰值电流估算约 0.45–0.55 A。**需查数据手册或用实际器件核实**，不足则更换更高额定电流开关 |
| 整机断电行为 | 通过（设计） | SW1 串在 SYS → SYS_SW 之间；断开后 3V3_D、AMP_SUPPLY 均失电，电池仍接 BQ24074 充电通路（可充电但系统关闭） |
| USB 反向供电风险 | 通过（设计） | BQ24074 的 power-path（IN→OUT）阻止 SYS 向 VBUS 反灌；VBUS_F 也经 F1 PTC 限流。**USB 插入时系统仍可由 SYS 供电（经 SW1）**，测听应由固件禁止 |
| TPS63070 反馈网络 | 通过（计算） | R8=316 kΩ / R9=100 kΩ，VFB=0.8 V → V_OUT = 0.8 × (1+3.16) = **3.328 V** |
| 电感饱和电流 | 通过（查器件参数） | L1=SWPA4020S1R5NT：额定 1.98 A，饱和 4.45 A；TPS63070 2 A 等级匹配 |
| 输入/输出电容 | 通过 | C6/C7 = 2×10 µF（SYS_SW），C8/C9 = 2×22 µF（3V3_D），另有 C5=100 nF VAUX |
| 运行模式 | 通过 | PS/SYNC=GND（强制 PWM），VSEL=GND，FB2 悬空，EN=SYS_SW |
| ES8388 电源/基准 | 通过（网表核对） | DVDD/PVDD=3V3_D（C18/C19 100 nF+1 µF；C20/C21 100 nF+1 µF），AVDD/HPVDD=3V3_A（C22–C26：100 nF/1 µF/10 µF），VREF/VMID/ADCVREF 各 4.7 µF（C27/C28/C29 对应），EP 接 GND |
| ES8388 I²S/I²C/声道 | 通过（网表核对） | MCLK/BCLK/LRCK/DSDIN ← 33 Ω 串阻（R14–R17）；SDA/SCL 4.7 kΩ 上拉（R19/R20）；CE→GND（0x10）；LOUT1→DAC_L→C30/R21，ROUT1→DAC_R→C32/R25 |
| TPA6203A1 输入网络 | 通过（计算） | R21/R22/R25/R26 = 20 kΩ（0.1%），R23/R24/R27/R28 = 10 kΩ（0.1%）；**差分增益 = RF/RI = 0.5**；输入高通 fc = 1/(2π·20 kΩ·1 µF) = **7.96 Hz**（C30/C32 以及参考支路 C31/C33） |
| BTL 输出独立性 | 通过（网表核对） | HP_L_P/HP_L_N/HP_R_P/HP_R_N 四条独立网络；J3→HP_L_P/N，J4→HP_R_P/N；均无 GND 连接 |
| J3/J4 插座触点定义 | **待验证** | PJ-612-6A（C145803）符号仅给引脚号 1–6；本设计按 1=Tip、3=Sleeve 连线，**必须用万用表通断法核实**；因 BTL 正负对称，互换不影响功能 |
| 功放默认关闭 / 防爆音 | 通过（设计） | SHUTDOWN# 经 R29/R31 1 kΩ 由 GPIO8/GPIO14 控制，R30/R32 100 kΩ 下拉 → 上电默认关断；BYPASS 电容 C34/C35 220 nF；建议固件先写好码流再使能 |
| R38 阻值 | 通过 | R38 = 100 Ω（应答串阻），配合 10 kΩ 上拉（R37）与 10 nF 滤波（C42→注意与 C_BAT 重名请见修改清单） |
| 外接应答器保护 | 已改进 | 新增 **R39 = 100 Ω** 串联限流 + **D3 = PESD5V0S1BA** ESD（RESP_EXT→GND）；外部接口不再直接裸露 3.3 V 电源轨（上拉 10 kΩ 在内侧） |
| 电源检测 / GPIO 输入安全 | 通过（设计计算） | VBUS 5 V 经 R10 47 kΩ / R11 68 kΩ 分压 → 2.96 V 进 GPIO15（高电平阈值 0.75×3.3=2.475 V）；C14 100 nF 滤波；BAT_SENSE 仅测试点（V1 未接分压） |

## 3. 原理图排版重构

- 旧版：元件按“货架”离散排布，大量元件位于 A4 图框之外；
- 新版：由 `hardware/design/build3.mjs` 生成排版脚本，全部元件落在 **A4 图框内**（x 40–1120，y −170–600，避开标题栏 440×190）。锚点器件（电源、MCU、CODEC、功放、插座）按行排布，其左右引脚的 2 端无源器件就近摆放并用**实际导线**直连；其余引脚用短引线 + 网络标签；GND/电源网络使用标准网络符号（`net` flag）；左右功放（U6/U7）采用同一组织结构。
- 说明：由于直连需要“面向引脚的那一端正好属于同一网络”，实际直连数量较少（P1: 2，P3: 2），其余仍以短引线 + 网络标签连接（但非“孤立网络标签”，全部贴在引脚引线上）。

## 4. 验证结果

| 检查 | 结果 |
|---|---|
| 与设计源网表对比（`hardware/design/check-netlist.mjs`） | **72/72 网络完全一致**（identical=72, mismatch=0, missing=0, extra=0） |
| 修改前后网表差异 | 基线见 `reports/hardware/baseline/sch-netlist-Protel2-before.txt`，新版见 `reports/hardware/sch-netlist-Protel2-after.txt` |
| 原生 ERC | `sch_Drc.check(false,false,false)` 返回 **true**；明细模式共 363 条，均为未连接引脚/单端网络类 **warning**，0 error |
| 落盘 | `sch_SourceDocument.waitForPersistReady` pendingDocs=[] |

## 5. 变更清单

新增器件：
- C42：4.7 µF（C16210）BAT 旁路电容
- R39：100 Ω（C25076）外接应答器串阻
- D3：PESD5V0S1BA（C2827694）外接应答器 ESD

修改器件/网络：
- J2：B2B-PH-K-S（2P）→ **B3B-PH-K-S(LF)(SN)（3P，C131339）**；引脚 3 接 `BAT_NTC`
- R6：由 `BQ_TS` 改为 `BAT_NTC`（DNP 说明）
- U1 引脚 1：`BQ_TS` 网络名 → `BAT_NTC`
- J5 引脚 1：`RESP_SW` → `RESP_EXT`（经 R39 到 RESP_SW，并接 D3）

## 6. 未验证项（NOT_RUN）

- 6.35 mm 插座实际触点定义与听筒隔离性（万用表通断法）
- SW1 额定电流
- NTC 型号、β 值与 BQ24074 温度窗口
- 所有台架电测（供电、音频、充电、标定）
- 本次未重新布线 PCB（原理图新增/变更器件尚未同步到 PCB，需下一轮 `importChanges` 并重布）
