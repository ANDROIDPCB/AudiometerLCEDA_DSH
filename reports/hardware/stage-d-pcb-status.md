# 阶段 D：四层 PCB 设计（进行中）

- 工程：`hardware/eda/AudiometerLCEDA`，PCB：`Audiometer-PCB`
- 板框：70 × 50 mm（超出 60×45 目标，**需用户确认**）
- 叠层：`eda.pcb_Layer.setTheNumberOfCopperLayers(4)` 已设为四层；getStackup() 读到 Top(1)/Inner1(15)/Inner2(16)/Bottom(2)

## 关键发现：PCB API 坐标单位是 mil

铜厚 1.37895（=1 oz）可佐证。初版按 mm 写入 → 全部器件挤在 1.78×1.27mm 内、DRC 21006 条；
乘 39.3701 转 mil 后 DRC 降到 341 条（14 spacing + 327 未布线）。已写入 `docs/dev-log.md`。

## 已完成

| 项目 | 方法与证据 |
|---|---|
| 原理图→PCB 导入 | `pcb_Document.importChanges(schUuid,true)` → 126 器件 |
| 板框 | 层 11 折线 70×50 mm |
| 四层叠层 | `setTheNumberOfCopperLayers(4)` → true |
| 功能分区摆放 | `hardware/design/pack.mjs` + `pcb_PrimitiveComponent.modify` 移动 126 器件 |
| 自动布线（第一轮） | `startAutoRouting` 作业 autoroute-1 完成：1320 tracks / 171 vias |

## 第一轮布线后原生 DRC（真实结果）

```
state=failed, total=32
  copperThickness1oz / Safe Spacing : 23
  Common / No Connection            : 9
```

## 当前状态

- 为消除重叠重新摆放（spacing 23→11），清除布线并重启自动布线（autoroute-2）。
- 剩余 11 条 spacing：测试点落在板边、插座槽孔靠近板框、个别小件间距不足；未解决前**不得放行制造**。

## 仍未完成（NOT_RUN / FAIL）

| 项目 | 状态 |
|---|---|
| 四层铺铜与铜皮重建 | NOT_RUN |
| 天线全层禁铜区 | NOT_RUN |
| USB 90Ω 阻抗线宽求解 | NOT_RUN |
| 电源线宽/过孔电流核算加宽 | NOT_RUN |
| BTL 成对布线与对称性检查 | NOT_RUN |
| 插座机械净空 | PARTIAL |
| 原生 DRC 清零 | FAIL |
| 制造文件导出 | NOT_RUN |