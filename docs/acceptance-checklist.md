# 项目目标验收表（便携式听损检测设备硬件）

> 状态定义：`PASS` 有实际证据通过 / `FAIL` 实测不通过 / `NOT_RUN` 未执行 / `BLOCKED` 被外部条件阻塞。
> **原则**：静态推算、理论计算不视为实物测试；未实测项一律 `NOT_RUN`。
> 本表随开发进展更新，最终验收报告见 `reports/acceptance.md`。

## 0. 仓库与流程

| 编号 | 验收项 | 通过条件 | 状态 | 证据 |
|---|---|---|---|---|
| R-01 | Git 仓库 | `main` 分支 + 远程 `origin` 绑定 + 首次真实提交 | PASS | `README.md`、git log |
| R-02 | 敏感信息 | 仓库无账号/密码/Token/本地缓存 | PASS | `.gitignore` + 提交前检查 |
| R-03 | 自定义 Skill 入库 | `.agents/skill/portable-audiometer-hardware/` 全部文件纳入版本管理 | PASS | 提交记录 |
| R-04 | 真实连续提交 | 每个阶段有对应提交并 push | 进行中 | git log |
| R-05 | 不伪造记录 | 开发日志与提交时间一致，无回填 | PASS | `docs/dev-log.md` |

## 1. 阶段 A：环境验证（CLI 实测）

| 编号 | 验收项 | 通过条件 | 状态 | 证据 |
|---|---|---|---|---|
| A-01 | CLI 探测 | 检测到 lceda-pro ≥ v4.1.70，`doctor` connected | PASS | `reports/hardware/cli-environment.md` |
| A-02 | 官方 Skill | 完整阅读本机 easyeda-cli Skill 并按本机 `--help`/`doc` 复核 | PASS | 日志 |
| A-03 | 新建并保存原理图 | 临时工程中创建页面、放置器件、保存落盘 | PASS | `reports/hardware/stage-a-cli-verification.md` |
| A-04 | 查询/放置器件 | 通过真实库查询并放置（含 LCSC 料号） | PASS | 同上 §2 |
| A-05 | 创建电气网络 | 导线 + 网络标签，回读网络 | PASS | 同上 §3 |
| A-06 | PCB 布局与布线 | 放置到 PCB、布线（track）成功 | PASS | 同上 §4 |
| A-07 | 铜皮创建与重建 | 铜皮多边形创建、refill 成功并读回 | PASS | 同上 §4（需 net 连接点，否则孤岛被删） |
| A-08 | 原生设计检查 | ERC/DRC 可调用且返回结果 | PASS | 同上 §5 |
| A-09 | 导出网表与制造文件 | 网表、BOM、Gerber、钻孔、坐标导出成功 | PASS | `reports/hardware/stage-a-probe-export/` |
| A-10 | 重开工程读回 | 关闭会话重开后对象仍在 | PASS | 同上 §7 |

## 2. 阶段 B：方案与器件选型

| 编号 | 验收项 | 通过条件 | 状态 | 证据 |
|---|---|---|---|---|
| B-01 | 器件证据表 | 每颗关键器件：MPN/LCSC 料号/封装/符号/引脚/库存/价格（含日期） | PARTIAL（料号/封装/引脚已核实；库存价格本机 API 不返回） | `hardware/component-evidence.csv` |
| B-02 | ES8388 锁定核验 | 实际料号 C365736、QFN-28、引脚与 Rev10.0 手册一致 | PASS | 证据表 + 网表 |
| B-03 | 电源预算 | 各电源轨最差负载/电流/热耗散/效率计算 | PASS（设计计算，未实测） | `hardware/power-budget.md` |
| B-04 | 音频链路报告 | 增益/衰减、输出摆幅、低阻负载（10/32/60 Ω）计算 | PASS（设计计算，未实测） | `hardware/reports/audio-link-report.md` |
| B-05 | GPIO 分配 | 无冲突、避开启动绑定位与模组占用脚 | PASS | `hardware/design/pin-map.json` |
| B-06 | 设计规格文件 | locked/proposed/derived/unknown 分类清晰 | PASS | `hardware/design-spec.json` |
| B-07 | 待验证约束记录 | 耳机参数、插座绝缘、BTL 兼容性等记为 unknown | PASS | `hardware/design-spec.json` |

## 3. 阶段 C：原理图

| 编号 | 验收项 | 通过条件 | 状态 | 证据 |
|---|---|---|---|---|
| C-01 | 新建 .eprj3 工程 | 真实可编辑工程，五页模块化原理图 | PASS | `hardware/eda/` |
| C-02 | 关键芯片引脚核对 | ESP32-S3 / ES8388 / TPA6203A1 全部引脚与数据手册一致 | PASS（库符号与手册引脚号逐条核对） | 网表 + 报告 |
| C-03 | 电源连接 | 四组 CODEC 电源、去耦、基准电容逐一落实 | PASS | 网表 |
| C-04 | I²S/I²C | MCLK/BCLK/LRCK/DSDIN、SDA/SCL、CE 绑定、上拉 | PASS | `hardware/audio-interface.json` |
| C-05 | 左右声道及 BTL | 四条独立输出网 HP_L_P/N、HP_R_P/N，无 GND 直连 | PASS（网表核对） | 网表 |
| C-06 | 未连接引脚 | NC 标注合理、无悬空网络 | PARTIAL（NC 未加专用 NC 标记，剩 ERC 告警） | 报告 |
| C-07 | ERC | 原生电气规则检查通过 | PASS（0 error，warning 若干） | 报告 |
| C-08 | 原理图导出 | PDF 或可读图片供人工审核 | PASS（5 页 PNG） | `reports/hardware/schematic/` |

## 4. 阶段 D：四层 PCB

| 编号 | 验收项 | 通过条件 | 状态 | 证据 |
|---|---|---|---|---|
| D-01 | 四层叠层 | 1.6 mm 四层，L2 完整地平面，L3 电源分区 | NOT_RUN | PCB 报告 |
| D-02 | 天线净空 | ESP32-S3 天线区全层禁铜禁布 | NOT_RUN | 几何检查 |
| D-03 | 功能分区 | 电源/数字/射频/模拟分区，L/R 同构 | NOT_RUN | 布局报告 |
| D-04 | 实际布线 | 全部网络布通（非仅摆放） | NOT_RUN | 未布通检查=0 |
| D-05 | BTL 成对布线 | 每声道 P/N 成对短直，左右对称 | NOT_RUN | 布线报告 |
| D-06 | USB 差分 | 按实际叠层求解 90 Ω±10% 并落实 | NOT_RUN | 阻抗报告 |
| D-07 | 电源线宽/过孔 | 按最差电流计算线宽、过孔数 | NOT_RUN | 计算 + 读回 |
| D-08 | 铺铜 | L1/L2/L3/L4 实际生成铜皮并 rebuild，无孤岛 | NOT_RUN | 铜皮读回 + Gerber |
| D-09 | 6.35 mm 插座 | 机械净空、固定、绝缘、不共地 | NOT_RUN | 机械检查 |
| D-10 | DRC | 原生 DRC 零未解决错误（未放宽规则） | NOT_RUN | DRC 报告 |

## 5. 阶段 E：验证与制造文件

| 编号 | 验收项 | 通过条件 | 状态 | 证据 |
|---|---|---|---|---|
| E-01 | 网表一致性 | 原理图与 PCB 网表一致 | NOT_RUN | 报告 |
| E-02 | 未布通网络 | 0 | NOT_RUN | 报告 |
| E-03 | 电源连通性 | 关键电源网络约束满足 | NOT_RUN | 报告 |
| E-04 | BTL 隔离检查 | 4 条输出网彼此及与 GND 无非预期直连 | NOT_RUN | 报告 |
| E-05 | 机械/封装检查 | 连接器、安装孔、丝印、极性 | NOT_RUN | 报告 |
| E-06 | 可制造性 | DFM 检查（间距/焊盘/钻孔/阻焊） | NOT_RUN | 报告 |
| E-07 | 制造输出 | Gerber / 钻孔 / BOM / 坐标 / 装配图齐全同版 | NOT_RUN | `hardware/manufacturing/` |
| E-08 | 重开验证 | 保存、重开、读回内容一致 | NOT_RUN | 报告 |
| E-09 | 验收报告 | 逐项 PASS/FAIL/NOT_RUN + 证据 | NOT_RUN | `reports/acceptance.md` |
| E-10 | 台架测试建议 | 极低幅度起步、假负载、差分测量方案 | NOT_RUN | 报告 |

## 6. 实物台架（需人工，当前阶段不执行）

| 编号 | 验收项 | 状态 |
|---|---|---|
| T-01 | 不接耳机限流上电、各轨电压 | NOT_RUN |
| T-02 | 充电与电源路径 | NOT_RUN |
| T-03 | 10/32/60 Ω 假负载音频输出（差分测量） | NOT_RUN |
| T-04 | 耳机接线/绝缘/BTL 兼容性实测 | NOT_RUN |
| T-05 | 声级标定与临床评估 | NOT_RUN（禁止人耳未标定测试） |
