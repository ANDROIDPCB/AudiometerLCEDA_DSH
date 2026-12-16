// PCB 增量改版布局（按电路关联就近布局，接口贴边），输出 tmp/js/pcb-place3.js
import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('hardware/design/netlist.json', 'utf8'));
const MM = 39.3700787;
const S = { C1525:[2.0,1.2], C52923:[2.0,1.2], C19702:[2.8,1.6], C159801:[2.8,1.6], C16210:[2.0,1.2], C16772:[2.0,1.2], C318577:[2.0,1.2],
  C25744:[2.0,1.2], C25741:[2.0,1.2], C25900:[2.0,1.2], C25905:[2.0,1.2], C25765:[2.0,1.2], C25105:[2.0,1.2], C11702:[2.0,1.2],
  C25076:[2.0,1.2], C25776:[2.0,1.2], C25792:[2.0,1.2], C36871:[2.0,1.2], C11457:[2.0,1.2], C113478:[2.0,1.2], C25777:[2.0,1.2],
  C5123581:[2.8,1.6], C5123584:[2.8,1.6], C17168:[2.0,1.2], C2286:[2.4,1.4], C71635:[2.8,1.8], C42099:[4.6,4.6], C20987:[4.2,2.2],
  C165948:[9.0,7.5], C2687116:[3.2,2.9], C54313:[3.6,3.6], C964639:[3.6,3.1], C2913201:[18.0,25.5], C365736:[4.6,4.6], C202146:[3.4,3.4],
  C145803:[13.6,9.6], C20504437:[7.0,5.5], C131339:[8.0,6.0], C2885180:[5.5,5.5], C2818299:[9.0,5.0], C492400:[2.6,2.6], C2827694:[2.0,1.4] };
const BW = 70, BH = 50;
// 固定锚点（mm）
const fixed = {
  J1:[6.0,30.0,0], J2:[5.5,43.0,0], F1:[13.5,47.0,0], U1:[19.0,45.0,0], U2:[28.5,45.5,0], L1:[35.0,45.5,0],
  SW1:[14.0,37.0,0], U4:[11.5,34.5,0],
  U3:[58.0,36.0,0], SW2:[40.0,46.5,0], SW3:[47.0,46.5,0], D2:[55.0,47.0,0],
  U5:[35.0,25.0,0], U6:[22.0,15.5,0], U7:[48.0,15.5,0],
  J3:[16.5,6.5,0], J4:[52.0,6.5,0], J5:[65.0,20.0,0],
  FB1:[30.0,32.0,0], FB2:[40.0,32.0,0]
};
// 关联主机：按网络共享，把无源件拉到对应芯片附近
const hostAnchor = { U1:'U1', U2:'U2', U4:'U4', U5:'U5', U6:'U6', U7:'U7', U3:'U3' };
const netHost = {};
for (const [h, ref] of Object.entries(hostAnchor)) {
  const c = d.components.find(x => x.ref === ref);
  for (const [p, n] of Object.entries(c.pins)) if (n) { (netHost[n] = netHost[n] || []).push(h); }
}
const place = {}; const occ = [];
const overlap = (x, y, w, h) => occ.some(o => Math.abs(x - o.x) < (w + o.w) / 2 + 0.35 && Math.abs(y - o.y) < (h + o.h) / 2 + 0.35);
for (const [ref, [x, y, r]] of Object.entries(fixed)) {
  const c = d.components.find(k => k.ref === ref); if (!c) continue;
  const [w, h] = S[c.lcsc] || [2.4, 1.6];
  place[ref] = { x, y, r }; occ.push({ x, y, w, h });
}
// 每个主机周围的小件环
const ring = {};
for (const c of d.components) {
  if (place[c.ref] || !S[c.lcsc]) continue;
  const nets = Object.values(c.pins).filter(Boolean);
  let host = null;
  for (const n of nets) { const hs = netHost[n]; if (hs && hs.length === 1) { host = hs[0]; break; } }
  if (!host) for (const n of nets) { const hs = netHost[n]; if (hs) { host = hs[0]; break; } }
  const [w, h] = S[c.lcsc];
  if (host && fixed[host]) {
    const [hx, hy] = fixed[host];
    const idx = ring[host] = (ring[host] || 0);
    ring[host]++;
    // 以主机为中心，向外按层环绕（半径逐层增加），角度均匀
    let radius = 4.2 + Math.floor(idx / 10) * 2.4;
    const ang = (idx % 10) * (Math.PI * 2 / 10) + (Math.floor(idx / 10) * 0.31);
    let x = hx + radius * Math.cos(ang), y = hy + radius * Math.sin(ang), ok = false;
    for (let t = 0; t < 60 && !ok; t++) {
      if (!overlap(x, y, w, h) && x > w / 2 + 1 && x < BW - w / 2 - 1 && y > h / 2 + 1.5 && y < BH - h / 2 - 1.5) { ok = true; break; }
      radius += 1.0; x = hx + radius * Math.cos(ang); y = hy + radius * Math.sin(ang);
    }
    if (ok) { place[c.ref] = { x: +x.toFixed(2), y: +y.toFixed(2), r: 0 }; occ.push({ x, y, w, h }); continue; }
  }
  // 兜底：从剩余空间扫描
  let done = false;
  for (let yy = 2; yy < BH - 2 && !done; yy += 2.0) for (let xx = 2; xx < BW - 2 && !done; xx += 2.0) {
    if (!overlap(xx, yy, w, h) && Math.abs(xx - 35) < 30) { place[c.ref] = { x: xx, y: yy, r: 0 }; occ.push({ x: xx, y: yy, w, h }); done = true; }
  }
}
fs.writeFileSync('hardware/design/placements2.json', JSON.stringify(place, null, 1));
const mil = {}; for (const [r, p] of Object.entries(place)) mil[r] = { x: +(p.x * MM).toFixed(2), y: +(p.y * MM).toFixed(2), r: p.r };
const js = `const P = ${JSON.stringify(mil)};
const out = { moved: 0, missing: [] };
const pcbUuid = '34386f2e2a94fe27';
await eda.dmt_EditorControl.openDocument(pcbUuid);
await eda.dmt_EditorControl.waitForDocumentReady(pcbUuid, 30000);
const comps = (await eda.pcb_PrimitiveComponent.getAll(undefined, false)) || [];
for (const c of comps) {
  const d = c.getState_Designator();
  const p = P[d];
  if (!p) { out.missing.push(d); continue; }
  try { await eda.pcb_PrimitiveComponent.modify(c.getState_PrimitiveId(), { x: p.x, y: p.y, rotation: p.r }); out.moved++; } catch (e) { out.missing.push('ERR ' + d); }
}
await eda.pcb_Document.save();
return out;
`;
fs.writeFileSync('tmp/js/pcb-place3.js', js);
console.log('placed', Object.keys(place).length);
