# 布线阶段 ④⑤ 与当前状态（2026-12-16）

接 `53d8ac3`（模拟 23 网 + USB 90Ω 已布，DRC 133）。

## 1. I²S 组：未布通（可复现的真实阻塞）

- 在**清空走线后的空板**上单独跑 I²S 8 网（job fe-auto-mxpq2tzt-2u2pyb）：20% 停 7 分钟后取消，
  日志 `net I2S_DOUT/I2S_BCLK open after first pass`、`cluster I2S_DOUT no solution`、`cluster BCLK_MCU no solution`。
- 原因（几何）：U5=ES8388 QFN-28 0.45mm pitch，布局时把 11 个去耦/基准电容与 2 个 I²C 上拉摆在 U5 四周 0.4–3mm 内，
  没有留出 1、5、6、7 脚（MCLK/BCLK/LRCK/DOUT）的逃线通道；极速引擎在空板上就找不到出线解。
- 处置建议（下一轮）：在布局约束里给 U5 四周留 ≥1.2mm 逃线环，把去耦电容放到 1.5–2.5mm 外再重摆重布。
  本轮**没有**为布线而放宽间距、删除网络或更换器件。

## 2. 低速组（19 网）

- job fe-auto-mxpqkmr7-nx51w9 completed（75s）：tracks 1005 / vias 137（累计），8 块覆铜重建（183/22/22/22）。
- 但 `No Connection` 仍为 89：极速引擎把部分网络留成“open after first pass”，**完成状态 ≠ 全连通**。

## 3. 当前原生 DRC（真实读数）

`pcb_Drc.check(true,false,false)` → **failed / 91**
= 2 条系统库 J3/J4 封装固有 `Board Outline / Slot Region`
+ 89 条 `No Connection`（86 SMD + 2 TH + 1 Via）。

按网络汇总的未连接数（`tmp/logs/nc_report.out.txt`）：
GND 4、AMP_SUPPLY 6、3V3_A 5、SYS 4、3V3_D 5、BAT 3、BQ_TMR 2、BUCK_FB 2、BUCK_L1 2、BUCK_L2 2、BUCK_VAUX 2、
SYS_SW 2、VBUS_F 3、VBUS_SENSE 2、HP_L_P 3、HP_L_N 2、HP_R_P 2、HP_R_N 3、AMP_EN_L 3、AMP_EN_R_MCU 2、EN 2、
L_BYP 2、R_BYP 2、DAC_L 2、I2S_MCLK/BCLK/LRCK/DOUT 各 2–3、MCLK_MCU/BCLK_MCU/LRCK_MCU/DOUT_MCU 各 2、I2C_SDA 2。

## 4. 结论（诚实状态）

- 已完成：布局/封装外框重摆、SMD 测试点、安装孔与禁铜区、四层规则集；
  电源、模拟、USB 三组按组提交并 DRC 验证（每步后重建覆铜）。
- **未达到**“零错误/零未连接”：剩 2 条封装固有 + 89 条未连接。原因一是系统库 6.35mm 插座封装自带
  `BOARD_OUTLINE` 线与沉板槽 FILL 冲突（CLI 不能改系统库封装），二是极速引擎在 0.45mm pitch 的 U5 封边区
  无逃线保留能力且会把网络留成 open。
- 制造放行：**继续 NO-GO**。
