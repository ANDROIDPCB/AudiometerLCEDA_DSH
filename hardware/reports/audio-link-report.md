# 音频链路设计报告（V0.3，设计计算，未实测）

## 1. 链路

```
ESP32-S3 I²S (48kHz/24bit/32bit slot, MCLK 12.288MHz)
  -> ES8388 (LOUT1 pin12 左 / ROUT1 pin11 右, 约 1 Vrms 满幅 @3.3V AVDD)
  -> CI 1µF + RI 20k(0.1%)
  -> TPA6203A1 IN− / IN+（另一路经同值 RI+CI 到 GND 做对称参考）
  -> RF 10k(0.1%) 从 VO+ 回 IN−、从 VO− 回 IN+
  -> VO+ / VO− 浮地 BTL（HP_x_P / HP_x_N，经 0Ω 隔离位）
  -> 6.35mm 绝缘 TS 插座（Tip / Sleeve）
```

## 2. 增益与摆幅（计算）

| 项目 | 公式/依据 | 数值 |
|---|---|---|
| 差分增益 | RF/RI（TPA6203A1 SLOS364F Figure 30，注意不是 2RF/RI） | 10k/20k = **0.5** |
| 输入高通 | fc = 1/(2π·RI·CI) | 1/(2π·20k·1µF) = **7.96 Hz** |
| DAC 满幅（典型） | ES8388 Rev10.0，AVDD 3.3V | ≈ 1.0 Vrms |
| 输出（标称） | 1.0 Vrms × 0.5 | **0.5 Vrms** |
| AMP_SUPPLY 最低 3.0 V 时 BTL 峰值能力 | 2×(VDD−0.46V) ≈ 5.08 Vpk | ≈ 1.8 Vrms（裕量 > 10 dB） |

## 3. 负载计算（理想纯电阻，见 `hardware/design/audio-budget-result.json`）

| 负载 | 0.5 Vrms | 1.0 Vrms（仅比较） |
|---|---|---|
| 10 Ω | 50 mA rms / 70.7 mA pk / 25 mW | 100 mA rms / 141 mA pk / 100 mW |
| 32 Ω | 15.6 mA rms / 22.1 mA pk / 7.8 mW | 31.3 mA rms / 44.2 mA pk / 31.3 mW |
| 60 Ω | 8.3 mA rms / 11.8 mA pk / 4.2 mW | 16.7 mA rms / 23.6 mA pk / 16.7 mW |

> 10 Ω、0.5 Vrms 对应 BTL 输出电流约 70.7 mA 峰值，远端低于 TPA6203A1 短路限流；**实际驱动能力与失真必须台架实测**。未做声压/SPL 换算，未定义人体安全上限。

## 4. 保护与静音

- 功放 SHUTDOWN# 由 GPIO8/GPIO14 经 1k 串阻控制，100k 下拉保证复位/上电默认关断；
- 功放供电来自 AMP_SUPPLY（SYS_SW 经磁珠 + 10µF/100nF）；
- 输出预留 0Ω 串联隔离位（可替换为小阻值）；
- VBUS 检测（GPIO15）应在固件中用于 USB 插入时禁止人耳测听；
- USB 插入/复位/掉线时的持续输出防护，**需固件 + 台架验证，当前 NOT_RUN**。

## 5. 未验证项（必须台架）

1. ES8388 实际满幅、寄存器默认路由与增益；
2. 两路 BTL 差分直流偏置、启动/关断瞬态；
3. 10/32/60 Ω 假负载 THD+N、削波、底噪、串扰；
4. Wi-Fi 开关时模拟底噪；
5. **6.35mm 插座 Tip/Sleeve 引脚与耳机隔离性（万用表通断 + 差分测量方案）**；
6. 声级标定（未标定前不得显示 dB HL，不得接人耳）。
