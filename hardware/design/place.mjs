// 生成 PCB 布局方案（分区摆放），输出 tmp/js/pcb-place.js
import fs from 'node:fs';
const design = JSON.parse(fs.readFileSync('hardware/design/netlist.json', 'utf8'));
const byRef = {};
for (const c of design.components) byRef[c.ref] = c;

// 板框 70 x 50 mm
const BW = 70, BH = 50;

// 大型器件固定位置（mm，原点左下）
const fixed = {
  J1: { x: 6, y: 44, r: 0 },      // USB-C 左边缘
  F1: { x: 12.5, y: 44, r: 0 },
  U1: { x: 18, y: 44, r: 0 },     // BQ24074
  J2: { x: 6, y: 36, r: 0 },      // 电池
  SW1: { x: 13, y: 36, r: 0 },    // 电源开关
  U2: { x: 24, y: 44, r: 0 },     // TPS63070
  L1: { x: 30, y: 44, r: 0 },
  U7: { x: 12, y: 40, r: 0 },     // USBLC6
  U3: { x: 57, y: 33, r: 0 },     // ESP32-S3 模组 (右边缘天线)
  U4: { x: 40, y: 20, r: 0 },     // ES8388
  U5: { x: 22, y: 10, r: 0 },     // TPA6203A1 左
  U6: { x: 44, y: 10, r: 0 },     // TPA6203A1 右
  J3: { x: 12, y: 5, r: 0 },      // 左耳 6.35mm
  J4: { x: 56, y: 5, r: 0 },      // 右耳 6.35mm
  J5: { x: 34, y: 4, r: 0 },      // 外接应答
  SW4: { x: 60, y: 16, r: 0 },    // 应答键
  SW2: { x: 44, y: 46, r: 0 },    // RESET
  SW3: { x: 50, y: 46, r: 0 },    // BOOT
  FB1: { x: 30, y: 36, r: 0 },
  FB2: { x: 30, y: 32, r: 0 },
  D1: { x: 34, y: 44, r: 0 },
  D2: { x: 40, y: 30, r: 0 }
};

// 分区网格
const zones = {
  P1: { x0: 9, y0: 30, x1: 34, y1: 42, pitch: 2.6 },     // 电源小件
  P2: { x0: 40, y0: 30, x1: 68, y1: 46, pitch: 2.6 },     // MCU 周边
  P3: { x0: 32, y0: 14, x1: 50, y1: 26, pitch: 2.4 },     // CODEC 周边
  P4: { x0: 14, y0: 12, x1: 52, y1: 22, pitch: 2.2 },     // 功放周边
  P5: { x0: 54, y0: 18, x1: 68, y1: 26, pitch: 2.4 }      // 应答
};
const used = new Set();
const key = (x, y) => Math.round(x * 10) + ':' + Math.round(y * 10);
for (const k of Object.keys(fixed)) used.add(key(fixed[k].x, fixed[k].y));

const place = {};
for (const [ref, p] of Object.entries(fixed)) place[ref] = p;
const counters = {};
for (const c of design.components) {
  if (place[c.ref]) continue;
  const z = zones[c.page];
  const i = counters[c.page] = (counters[c.page] || 0);
  counters[c.page]++;
  const cols = Math.max(1, Math.floor((z.x1 - z.x0) / z.pitch));
  let x = z.x0 + (i % cols) * z.pitch;
  let y = z.y0 + Math.floor(i / cols) * z.pitch;
  // 避开已占用格子
  let guard = 0;
  while (used.has(key(x, y)) && guard++ < 400) {
    x += z.pitch;
    if (x > z.x1) { x = z.x0; y += z.pitch; }
  }
  used.add(key(x, y));
  place[c.ref] = { x: +x.toFixed(3), y: +y.toFixed(3), r: 0 };
}
fs.writeFileSync('hardware/design/placements.json', JSON.stringify(place, null, 1));

// 生成 EDA 侧脚本
const js = `const P = ${JSON.stringify(place)};
const out = { moved: 0, missing: [], drc: null };
const pcbUuid = '34386f2e2a94fe27';
await eda.dmt_EditorControl.openDocument(pcbUuid);
await eda.dmt_EditorControl.waitForDocumentReady(pcbUuid, 30000);
const comps = await eda.pcb_PrimitiveComponent.getAll(undefined, false);
out.total = comps.length;
for (const c of comps) {
  const d = c.getState_Designator();
  const p = P[d];
  if (!p) { out.missing.push(d); continue; }
  try { await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(), { x: p.x, y: p.y, rotation: p.r }); out.moved++; }
  catch (e) { out.missing.push('ERR ' + d + ' ' + (e.message || e)); }
}
await eda.pcb_Document.save();
await new Promise(r => eda.sys_Timer.setTimeoutTimer('w' + Math.random(), 1200, r));
await eda.pcb_Drc.check(true, false, false);
const r = await eda.pcb_Drc.getDrcResult();
out.drc = { state: r.state, total: r.totalCount };
return out;
`;
fs.writeFileSync('tmp/js/pcb-place.js', js);
console.log('placements', Object.keys(place).length, 'board', BW + 'x' + BH);
