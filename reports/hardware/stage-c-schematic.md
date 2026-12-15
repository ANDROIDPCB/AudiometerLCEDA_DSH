# 阶段 C：原理图设计与验证报告

- 工程：`hardware/eda/AudiometerLCEDA/AudiometerLCEDA.eprj3`（嘉立创EDA专业版 4.1.128 打开，真实文件夹式工程）
- 原理图：`Audiometer-HW`，5 个图页：POWER / MCU_USB / AUDIO_CODEC / AUDIO_DRIVER_JACKS / RESPONSE_DEBUG
- 器件：126 个（含 25 个测试点），全部来自本机嘉立创器件库（LCSC 料号真实查询）
- 网络：71 个

## 1. 设计源与生成

- 单一真源：`hardware/design/design.mjs`（器件 + 引脚→网络映射）
- 生成器：`hardware/design/build.mjs` → 输出 `netlist.json`、`bom-from-netlist.csv`、`pin-map.json`、以及逐页 EDA 构建脚本
- 每页通过官方 CLI `invoke` 调用 Source API 完成：器件放置 → 回读实际引脚坐标 → 引脚引出线 → 网络标签
- **经验教训**：初版因「按 LCSC 缓存符号几何」导致同型号器件共用同一 primitiveId，网络大面积错连；已改为逐器件回读实际坐标后重建，重建后网表 100% 一致。

## 2. 关键连接核对

| 项目 | 设计 | 网表核对 |
|---|---|---|
| ES8388 供电 | DVDD/PVDD→3V3_D，AVDD/HPVDD→3V3_A，DGND/AGND/HPGND/EP→GND | 一致 |
| ES8388 基准 | VREF/VMID/ADCVREF 各 4.7µF 到 GND | 一致 |
| I²S | MCLK/BCLK/LRCK/DSDIN 由 ESP32-S3 经 33Ω 到 ES8388 | 一致 |
| I²C | SDA/SCL + 4.7k 上拉到 3V3_D；CE→GND（0x10） | 一致 |
| 音频输出 | LOUT1→DAC_L→CI→RI→TPA IN−；ROUT1→DAC_R 同构 | 一致 |
| BTL 四线 | HP_L_P/HP_L_N/HP_R_P/HP_R_N 四条独立网络，均未接 GND | 一致 |
| 功放使能 | GPIO8→1k→AMP_EN_L（100k 下拉）；GPIO14→1k→AMP_EN_R | 一致 |
| 应答 | GPIO4←100Ω←RESP_SW（10k 上拉 + 10nF + 双按键/接口） | 一致 |
| 电源 | USB-C(VBUS)→PTC→BQ24074(IN) →SYS→开关→TPS63070→3V3_D→磁珠→3V3_A；SYS_SW→磁珠→AMP_SUPPLY | 一致 |
| VBUS 检测 | VBUS 经 47k/68k 分压（2.96V）→GPIO15 | 一致 |

## 3. 自动化核对结果

| 检查 | 方法 | 结果 |
|---|---|---|
| 设计源 vs 编辑器网表 | `hardware/design/check-netlist.mjs` 比对 `netlist.json` 与 Protel2 导出（`reports/hardware/sch-netlist-Protel2.txt`） | **71/71 网络完全一致（identical=71, mismatch=0, missing=0, extra=0）** |
| 原理图 ERC | `eda.sch_Drc.check(false,false,false)` 返回 true；明细模式返回 0 error、若干 warning（未连接引脚/单端网络类） | PASS（有 warning，无 error） |
| 落盘 | `sch_SourceDocument.waitForPersistReady` → pendingDocs=[] | PASS |
| 图页导出 | `sch_ManufactureData.getPngFile` → 5 页 PNG（`reports/hardware/schematic/`） | PASS |

## 4. 已知问题 / 待改进

1. **图纸美观**：采用货架式自动布局，元件间距均匀但跨出 A4 图框；网络标签标注完整、无重叠，但缺少中文模块注释文字与电源符号图形（统一使用网络标签，含 GND）。后续可改为人工分区布局并加中文说明。
2. **6.35 mm 插座触点映射**：`PJ-612-6A`(C145803) 的符号仅给出引脚号 1–6，其 Tip/Ring/Sleeve 与开关触点对应关系**尚未经实物万用表核验**；本设计按引脚 1=Tip、3=Sleeve 连接（`HP_x_P`/`HP_x_N`），**必须在焊接前用通断法核实**，若不符只需交换网络（BTL 正负对称，不影响功能）。
3. **未连接引脚**：按数据手册保留 NC（如 ES8388 的 ADC 输入、ASDOUT，ESP32 的启动绑定脚与 PSRAM 占用脚），ERC 会给出未连接告警。
