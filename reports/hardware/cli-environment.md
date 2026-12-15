# 嘉立创EDA CLI 环境探测报告

- 探测时间：2026-12-15 23:0x（本地时区 UTC+8）
- 探测人：AI Agent（自主执行，命令与输出均为本机真实结果）

## 1. 官方探测器

命令（Git Bash）：

```bash
bash ~/.codex/skills/easyeda-cli/scripts/detect-easyeda-cli.sh --text
```

真实输出：

```
EasyEDA Pro CLI detection
OS: windows (x64)
Found 1 installation(s)

  edition    : lceda-pro (mainland)
  installDir : D:/Program File/Jlc EDA/lceda-pro
  executable : D:/Program File/Jlc EDA/lceda-pro/lceda-pro.exe
  version    : 4.1.128.eafc08c8
  buildId    : v41.2.1-jlc-sa-win-x64.6
  on PATH    : true
  CLI usable : true
  source     : path

Selected: on PATH
  lceda-pro  ->  D:/Program File/Jlc EDA/lceda-pro/lceda-pro.exe
```

结论：
- 使用大陆版 `lceda-pro`（嘉立创EDA专业版），版本 **4.1.128**，满足官方 Skill 要求的 v4.1.70+；
- Source API 需要的版本门槛（SCH_Source* 创建 v4.1.83+、`waitForPersistReady` v4.1.106+、`waitForAllDocsConsistent` v4.1.118+）均满足；
- 探测器未安装国际版 easyeda-pro，无歧义。

## 2. 桥接状态（doctor）

```
{"ok":true,"value":{"endpoint":"JLCEDAProf1c821c6","connected":true,"bridgeVersion":"4.1.128.eafc08c8","versionMatch":true,"resultChannel":true},"logs":[],"durationMs":3}
```

- `connected=true`，`versionMatch=true`，可直接操作正在运行的编辑器窗口。

## 3. 运行模式

```
{"ok":true,"value":{"mode":"HALF_OFFLINE"},"logs":[],"durationMs":0}
```

- 模式 `HALF_OFFLINE`（半离线）：在线服务可能可用，本地文件为主。

## 4. 会话

`lceda-pro session list` 返回：
- 1 个 `origin=user` 的存活会话（用户 GUI 窗口，**不关闭、不中止**）；
- 若干历史 `origin=cli` 已关闭会话（历史探测用途）；
- 1 个 `origin=cli` 的 headless 存活会话（历史探测，无 path）。

## 5. CLI 命令族（本版本真实 `--help`）

`activate / open / stop / doctor / session(list,close,abort) / mode(query,switch) / invoke / functions / doc(api,external,format) / format(validate)`

- 本版本 **没有**独立的 `export` / `netlist` / `bom` / `gerber` 顶层命令；
- 网表、BOM、Gerber、钻孔、坐标等导出必须通过 `invoke` 调用编辑器 API（如 `SCH_ManufactureData` / `PCB_ManufactureData`）实现 —— 将在阶段 A 用临时工程实测确认实际方法名与返回值。

## 6. 已知限制（来自官方 Skill 文档）

- PowerShell 不能直接捕获本程序 stdout，须用 `Start-Process -Wait -RedirectStandardOutput` 或 Git Bash；
- `doc api` / `doc format` 不带参数会输出全量命名空间（约 6 万字符），必须 `--search` → `--class-name` → `--method-name` 渐进查询；
- `.eprj3` 为**目录式工程**（`.eprj3` 清单文件 + `sch/`、`pcb/` 等子目录），与编辑器双向同步，编辑器运行期间不得直接并发改写磁盘文件；
- PCB Source API 为 alpha，若不可用则回退 canvas API（`PCB_Primitive*`）。
