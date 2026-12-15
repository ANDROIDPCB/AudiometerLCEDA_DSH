// PCB 分区摆放：按器件实际封装尺寸做货架式排布，生成 tmp/js/pcb-place2.js
import fs from 'node:fs';
const design = JSON.parse(fs.readFileSync('hardware/design/netlist.json', 'utf8'));
const S = {
  C1525: [2.0, 1.2], C52923: [2.0, 1.2], C19702: [2.8, 1.6], C159801: [2.8, 1.6], C16210: [2.0, 1.2],
  C16772: [2.0, 1.2], C318577: [2.0, 1.2], C25744: [2.0, 1.2], C25741: [2.0, 1.2], C25900: [2.0, 1.2],
  C25905: [2.0, 1.2], C25765: [2.0, 1.2], C25105: [2.0, 1.2], C11702: [2.0, 1.2], C25076: [2.0, 1.2],
  C25776: [2.0, 1.2], C25792: [2.0, 1.2], C36871: [2.0, 1.2], C11457: [2.0, 1.2], C113478: [2.0, 1.2],
  C25777: [2.0, 1.2], C5123581: [2.8, 1.6], C5123584: [2.8, 1.6], C17168: [2.0, 1.2], C2286: [2.4, 1.4],
  C71635: [2.8, 1.8], C42099: [4.6, 4.6], C20987: [4.2, 2.2], C165948: [9.0, 7.5], C2687116: [3.2, 2.9],
  C54313: [3.6, 3.6], C964639: [3.6, 3.1], C2913201: [18.0, 25.5], C365736: [4.6, 4.6], C202146: [3.4, 3.4],
  C145803: [13.6, 9.6], C20504437: [7.0, 5.5], C2885180: [5.5, 5.5], C2818299: [9.0, 5.0], C492400: [2.6, 2.6]
};
const BW = 70, BH = 50, GAP = 0.7, PITCH = 3.4, SLACK = 0.9;
// 固定大件
const fixed = {
  J1: [6.0, 44.0, 0], F1: [13.5, 46.5, 0], U1: [19.5, 44.5, 0], U2: [26.5, 45.0, 0], L1: [33.0, 45.5, 0],
  J2: [5.5, 37.0, 0], SW1: [13.0, 37.5, 0], U7: [13.0, 42.0, 0],
  U3: [59.5, 36.0, 0],                      // ESP32 模组，天线朝右板边
  U4: [40.0, 24.0, 0],
  U5: [23.0, 17.0, 0], U6: [43.0, 17.0, 0],
  J3: [13.0, 14.0, 0], J4: [56.0, 14.0, 0], J5: [34.5, 9.0, 0],
  SW4: [63.0, 19.5, 0], SW2: [46.0, 46.5, 0], SW3: [55.0, 46.5, 0],
  D1: [39.0, 47.0, 0], D2: [42.0, 43.0, 0], FB1: [30.0, 38.0, 0], FB2: [30.0, 33.5, 0]
};
const zones = {
  P1: [8, 25, 34, 42.5],  // 电源小件
  P2: [43, 31, 68, 46],   // MCU 周边
  P3: [33, 16, 51, 32],   // CODEC 周边
  P4: [17, 14, 52, 26],   // 功放周边
  P5: [55, 15, 68, 26]    // 应答
};
const MM = 39.3700787;
const place = {};
const occupied = [];
const overlap = (x, y, w, h) => occupied.some(o => x - w / 2 < o.x + o.w / 2 && x + w / 2 > o.x - o.w / 2 && y - h / 2 < o.y + o.h / 2 && y + h / 2 > o.y - o.h / 2);
for (const [ref, [x, y, r]] of Object.entries(fixed)) {
  const c = design.components.find(k => k.ref === ref);
  const [w0, h0] = S[c.lcsc] || [2.4, 1.6];
  const [w, h] = [w0 + SLACK, h0 + SLACK];
  place[ref] = { x: +(x * MM).toFixed(2), y: +(y * MM).toFixed(2), r };
  occupied.push({ x, y, w, h });
}
// 其余器件按分区货架排布（先大后小）
const rest = design.components.filter(c => !place[c.ref]);
rest.sort((a, b) => (S[b.lcsc] ? S[b.lcsc][1] : 1) - (S[a.lcsc] ? S[a.lcsc][1] : 1));
const cursor = {};
for (const c of rest) {
  const [w0, h0] = S[c.lcsc] || [2.4, 1.6];
  const [w, h] = [w0 + SLACK, h0 + SLACK];
  const z = zones[c.page] || [10, 10, 60, 24];
  let cur = cursor[c.page] || { x: z[0] + w / 2, y: z[1] + h / 2 };
  let tries = 0, ok = false, px = cur.x, py = cur.y;
  while (tries++ < 3000) {
    if (px + w / 2 > z[2] || py + h / 2 > z[3]) { px = z[0] + w / 2; py += PITCH; if (py + h / 2 > z[3]) { px = z[0]; py = z[1]; } }
    if (!overlap(px, py, w, h)) { ok = true; break; }
    px += PITCH;
  }
  if (!ok) {
    // 区域满：全板扫描空位
    let found = false;
    for (let gy = 1.0; gy < BH - 1 && !found; gy += PITCH) {
      for (let gx = 1.0; gx < BW - 1 && !found; gx += PITCH) {
        if (!overlap(gx, gy, w, h)) { px = gx; py = gy; found = true; }
      }
    }
    if (!found) { px = 1.2; py = 1.2; }
  }
  place[c.ref] = { x: +(px * MM).toFixed(2), y: +(py * MM).toFixed(2), r: 0 };
  occupied.push({ x: px, y: py, w, h });
  cursor[c.page] = { x: px + w + GAP, y: py };
}
fs.writeFileSync('hardware/design/placements.json', JSON.stringify(place, null, 1));
const js = `const P = ${JSON.stringify(place)};
const out = { moved: 0, missing: [], drc: null };
const pcbUuid = '34386f2e2a94fe27';
await eda.dmt_EditorControl.openDocument(pcbUuid);
await eda.dmt_EditorControl.waitForDocumentReady(pcbUuid, 30000);
try { await eda.pcb_Document.clearRouting(); } catch (e) { out.clearErr = String(e.message || e); }
await new Promise(r => eda.sys_Timer.setTimeoutTimer('w' + Math.random(), 1500, r));
const comps = await eda.pcb_PrimitiveComponent.getAll(undefined, false);
for (const c of comps) {
  const d = c.getState_Designator();
  const p = P[d];
  if (!p) { out.missing.push(d); continue; }
  try { await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(), { x: p.x, y: p.y, rotation: p.r }); out.moved++; }
  catch (e) { out.missing.push('ERR ' + d); }
}
// 重建 70x50mm 板框（mil）
for (const p of await eda.pcb_PrimitivePolyline.getAll(undefined, 11, undefined)) { try { await eda.pcb_PrimitivePolyline.delete(p.getState_PrimitiveId()); } catch (e) {} }
const BWm = 70 * 39.3700787, BHm = 50 * 39.3700787;
const opoly = eda.pcb_MathPolygon.createPolygon([0, 0, 'L', BWm, 0, BWm, BHm, 0, BHm]);
const oline = await eda.pcb_PrimitivePolyline.create('', 11, opoly, 7.87, false);
out.outline = oline.getState_PrimitiveId();
await eda.pcb_Document.save();
await new Promise(r => eda.sys_Timer.setTimeoutTimer('w' + Math.random(), 1500, r));
await eda.pcb_Drc.check(true, false, false);
const dr = await eda.pcb_Drc.getDrcResult();
const byType = {};
for (const v of (dr.violations || [])) { const k = (v.ruleName || '?') + ' / ' + (v.errorType || '?'); byType[k] = (byType[k] || 0) + 1; }
out.drc = { state: dr.state, total: dr.totalCount, byType };
return out;
`;
fs.writeFileSync('tmp/js/pcb-place2.js', js);
console.log('placed', Object.keys(place).length);
