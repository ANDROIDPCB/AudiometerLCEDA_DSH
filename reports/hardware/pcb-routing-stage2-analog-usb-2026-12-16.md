# 布线阶段 ②③：模拟链路与 USB（2026-12-16，接 f361c88）

## 1. 顺序调整（如实记录）

按原计划先布①电源（f361c88 已提交，588t/84v）。随后启动②模拟 23 网一次布线，**作业在 20% 处反复
`cluster ... no solution`**（日志 `tmp/logs/joblog_analog*.out.txt`；`sealed precheck` 报 U5 的
`.19/.20/.10/.12/.11` 焊盘被电源走线封死）。取消该作业、`clearRouting` 后改为：
**先模拟（拆 3 组）→ USB → 电源**，避免电源先封死 U5 的 QFN 逃线。
（Skill `pcb-rules.md` §3 的原话顺序是“先电源热环路、USB 差分及地参考，再时钟/I²S，后模拟输入和输出，最后 GPIO”，
本轮因极速引擎无逃线保留能力，电源后布。）

## 2. 模拟链路（拆 3 组，全部 ultra-fast + keepExisting）

| 子组 | 网络 | job | 结果 |
|---|---|---|---|
| analog_ref | CODEC_VREF, CODEC_VMID, CODEC_ADCVREF, DAC_L, DAC_R | fe-auto-mxppg28b-u5hki7 | completed；累计 299t/60v |
| analog_in | L_ACIN, L_ACREF, R_ACIN, R_ACREF, L_INP, L_INN, R_INP, R_INN | fe-auto-mxpphplb-20bhk8 | completed；累计 377t/69v |
| analog_out | L_VOP/L_VON/L_BYP/R_VOP/R_VON/R_BYP + HP_L_P/HP_L_N/HP_R_P/HP_R_N | fe-auto-mxppn73j-hay48u | completed；累计 489t/76v |

- 参数：clearance/padClearance 8mil，rounds 1，pfPasses 1；信号 8mil（0.2mm）、HP 四线 16mil（0.4mm）；
  层 L1/L4(signal)+L3，L2 保持 GND plane。
- analog_in 首次跑出 R_ACIN 的 4 条 `Track/Via/Hole vs Slot Region`（贴到 J4 沉板槽）：把 J3/J4 槽禁布区
  加 0.40mm halo（`KEEP_J3_SLOT_HALO`/`KEEP_J4_SLOT_HALO`），删除 2 条违规走线 + 1 个过孔后重布该组，违规归 0。
- 结果：模拟 23 网全部布通，无 spacing 违规。

## 3. USB 差分

- `pairClasses: [{pairs:['USB_DP'], width:10, gap:6, layers:[1]}]` —— 即 0.254mm 宽 / 0.152mm 间距、仅 L1
  （依据 JLC04161H-7628 叠层计算结果 Zdiff≈90.3Ω，见 `reports/hardware/pcb-ruleset-2026-12-16.md`）。
- job fe-auto-mxppt3ha-yrrt1a completed；累计 833t/112v；无 spacing 违规。

## 4. 结果（当前 DRC 真实读数）

`pcb_Drc.check(true,false,false)` → `failed / 133` = 2 条封装固有 `Board Outline / Slot Region` + **131 条未连接**
（I²S 8 网 + 低速 19 网尚未布）。tracks **833** / vias **112**；8 块覆铜重建，填充数 181/22/22/22。
