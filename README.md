# 面向便携式听损检测设备的全栈硬件开发 Agent

> 嘉立创 EDA AI 生态热身赛 · 「许愿式硬件开发」赛道参赛项目
>
> **#嘉立创EDA AI生态热身赛**

本项目由 AI Agent 自主完成：从自然语言需求出发，在 **嘉立创EDA专业版（.eprj3）** 中真实创建并操作工程，输出可编辑原理图、四层 PCB、BOM、制造文件、嵌入式固件接口契约与手机端网页。

---

## 一、项目背景

听力损失筛查与随访依赖纯音测听（Pure-Tone Audiometry）。传统临床测听仪体积大、成本高，难以覆盖社区、学校、基层医疗与居家自测场景。本项目的目标是把「测听主机」放进用户随身的手机，把设备端做成一个**体积小、成本低、可电池工作、无线连接的听损检测终端**：

| 角色 | 承担的工作 |
|---|---|
| **手机（网页）** | 测听流程、频率/声级调度、受试者应答记录、结果判定、校准参数管理 |
| **设备端（本仓库硬件）** | Wi-Fi 通信、音频输出（I²S→CODEC→功放→耳机插座）、受试者按键应答采集、电源管理与设备保护 |

设备端**不做**：TF 卡存储、LCD 显示、麦克风输入电路、独立手机 App。

## 二、功能范围

- Wi-Fi SoftAP，手机可直连设备热点下发音频与控制命令（首版预留 HTTP / WebSocket）
- 双声道音频输出，I²S 48 kHz / 24 bit 有效样本 / 32 bit slot
- 两个**独立绝缘的 6.35 mm 耳机插座**，左右耳分别驱动（左蓝右红）
- 板载应答按键 + 外接应答器接口（无源干接点）
- 单节可充电锂电池供电，USB Type-C 充电与下载
- 电源开关、BOOT、RESET、工作状态指示灯
- 预留测试点与必要的输入/输出保护

## 三、技术路线

### 3.1 系统方案

```
手机网页(测听流程)
      │ Wi-Fi SoftAP / HTTP·WebSocket
      ▼
ESP32-S3-WROOM-1-N8R8  ── I²S (MCLK 12.288 MHz / BCLK 3.072 MHz / LRCK 48 kHz / DOUT)
      │ I²C (SDA/SCL, 7-bit 0x10)
      ▼
ES8388（用户锁定器件，C365736）
      │ LOUT1 / ROUT1 （AC 耦合 + 输入衰减网络）
      ▼
2 × TPA6203A1DGNR（全差分 BTL，单声道各一颗）
      │ HP_L_P/HP_L_N，HP_R_P/HP_R_N（四条独立浮地输出网）
      ▼
2 × 6.35 mm 绝缘 TS 插座（左/右耳）
```

### 3.2 关键设计约束（来自项目硬件 Skill V0.2）

| 项目 | 约束 |
|---|---|
| 主控 | ESP32-S3-WROOM-1-N8R8（集成天线模组，不自设射频匹配） |
| 音频 CODEC | **ES8388（C365736）用户锁定，不得擅自更换** |
| 音频功放 | 优先评估 2 × TPA6203A1DGNR（条件性优先，需核验浮地隔离与低阻负载） |
| 音频接口 | 2 × 6.35 mm 绝缘 TS 插座，BTL 输出**不得共地**，任何有源输出不得接 GND |
| 音频格式 | 48 kHz、24 bit 有效位宽、32 bit slot、I²S slave 模式、MCLK=256Fs |
| 供电 | 单节 4.2 V 锂电池，USB-C 输入，充电+电源路径管理，数字 3.3 V buck-boost |
| PCB | 四层板，1.6 mm 优先；L2 完整地参考面；天线全层禁铜 |
| 尺寸 | 优化目标 60×45 mm，初步预留 75×55 mm，以两个 6.35 mm 插座与安全布局为准 |
| 成本 | 元器件 100 元以内为目标（不含耳机/外壳/加工） |

### 3.3 安全与合规边界

- 未完成耳机型号、阻抗、灵敏度、接线与校准核验前，**不宣称任何 dB HL 临床测听性能**；
- USB 插入/充电状态禁止人耳测听，硬件默认静音，首次放声只接假负载/耦合腔；
- 未完成台架测试前，所有实测类验收项标记为 `NOT_RUN`；
- **未经用户确认不得下单制造**，不得使用未标定的设备进行人体测听。

## 四、工程目录结构

```
.
├── README.md                    # 本文件
├── .gitignore                   # 凭据/缓存/临时文件排除规则
├── .agents/skill/               # 项目自定义硬件设计 Skill（V0.2，ES8388）
│   └── portable-audiometer-hardware/
├── docs/
│   ├── dev-log.md               # 真实开发日志（按时间追加）
│   └── acceptance-checklist.md  # 项目目标验收表
├── hardware/
│   ├── design-spec.json         # 结构化设计规格（locked/proposed/derived/unknown）
│   ├── component-evidence.csv   # 器件选型证据表（料号/封装/引脚/库存）
│   ├── pin-map.json             # GPIO 与接口映射（由真实网表核对）
│   ├── audio-interface.json     # 音频接口契约（I²S/I²C/输出网络/静音顺序）
│   ├── power-budget.md          # 电源树与逐支路预算
│   ├── reports/                 # 硬件设计报告（选型、电源、音频链路）
│   ├── eda/                     # 完整可编辑嘉立创EDA工程（.eprj3）
│   └── manufacturing/           # Gerber / 钻孔 / BOM / 坐标 / 装配图
├── reports/
│   ├── hardware/                # ERC/DRC、网表、布线铺铜、机械检查、截图
│   └── acceptance.md            # 设计验收报告
├── firmware/                    # 预留：固件（当前阶段不开发）
└── mobile-web/                  # 预留：手机端网页（当前阶段不开发）
```

## 五、当前开发进度

| 阶段 | 内容 | 状态 | 证据 |
|---|---|---|---|
| 0 | 仓库初始化、工程结构、文档骨架 | **已完成** | 本 README、`docs/dev-log.md` |
| A | EDA CLI / 官方 Skill 环境验证与临时工程实测 | 进行中 | `reports/hardware/cli-*.md` |
| B | 器件选型、数据手册调研、电源/音频预算 | 未开始 | — |
| C | 完整原理图（.eprj3 真实工程） | 未开始 | — |
| D | 四层 PCB 布局、布线、铺铜 | 未开始 | — |
| E | 验证、制造文件导出、验收报告 | 未开始 | — |
| F | 固件与手机端网页（后续阶段） | 未开始 | — |

> 进度以 `docs/dev-log.md` 与 Git 提交历史为准；本文档章节会随真实进展更新。

## 六、后续计划

1. **阶段 A**：用独立临时工程验证嘉立创EDA CLI 的创建/保存/器件放置/网络/布线/铺铜/DRC/导出/重开读回能力；
2. **阶段 B**：逐器件核对原厂数据手册与立创器件库，输出设计规格、选型表、GPIO 分配表、电源预算与音频链路报告；
3. **阶段 C**：分模块绘制原理图（POWER / MCU_USB / AUDIO_CODEC / AUDIO_DRIVER_JACKS / RESPONSE_DEBUG），导出网表与 PDF 并做 ERC；
4. **阶段 D**：四层 PCB 叠层、分区布局、逐组布线、四层铺铜与铜皮重建；
5. **阶段 E**：网表一致性、ERC/DRC、未布通、连通性、天线净空、铜皮、BTL 隔离、机械与可制造性检查，导出 Gerber/钻孔/BOM/坐标；
6. **阶段 F**：固件（Wi-Fi/I²S/I²C/按键/电源管理）与手机端网页（后续阶段）。

## 七、开发原则

- **真实工程**：所有设计必须落实到 .eprj3 真实工程文件，禁止只给文字方案或概念示意图；
- **不虚构**：所有 CLI 命令、API、执行结果以本机实际输出为准；未执行的检查标记 `NOT_RUN`；
- **真实历史**：Git 提交记录真实、连续，不伪造或回填；
- **约束优先**：关键器件（ES8388）用户锁定；不通过放宽 DRC 规则、删除报错对象来「解决」问题；
- **凭据安全**：账号、密码、Token 一律不入库。

## 八、相关文档

- [开发日志](docs/dev-log.md)
- [目标验收表](docs/acceptance-checklist.md)
- [硬件设计 Skill（V0.2）](.agents/skill/portable-audiometer-hardware/SKILL.md)
- [硬件总体规划](.agents/skill/portable-audiometer-hardware/references/hardware-plan.md)
- [PCB 实施与验收规范](.agents/skill/portable-audiometer-hardware/references/pcb-rules.md)
- [工作流与验收](.agents/skill/portable-audiometer-hardware/references/workflow-validation.md)

---

*本项目为赛事参赛作品，当前处于原型设计阶段，尚未经过临床验证，不可用于任何医疗诊断或人体测听。*
