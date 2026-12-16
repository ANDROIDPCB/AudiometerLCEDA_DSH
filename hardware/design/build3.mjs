// 原理图重新排版生成器（A4 图框内，锚点器件 + 就近直连 + 网络标签/电源符号）
import fs from 'node:fs';
const NL = JSON.parse(fs.readFileSync('hardware/design/netlist.json', 'utf8'));
const PAGE_ORDER = ['P1', 'P2', 'P3', 'P4', 'P5'];
const ANCHOR_PREF = {
  P1: ['J1', 'F1', 'U1', 'J2', 'SW1', 'U4', 'U2', 'L1', 'FB1', 'FB2'],
  P2: ['U3', 'U4', 'SW2', 'SW3'],
  P3: ['U5'],
  P4: ['U6', 'U7', 'J3', 'J4'],
  P5: ['J5', 'SW4']
};
const POWER_NETS = ['3V3_D', '3V3_A', 'AMP_SUPPLY', 'SYS', 'SYS_SW', 'VBUS', 'VBUS_F', 'BAT'];
for (const pid of PAGE_ORDER) {
  const page = NL.pages.find(p => p.id === pid);
  const items = NL.components.filter(c => c.page === pid).map(c => ({ ref: c.ref, lcsc: c.lcsc, value: c.value, pins: c.pins }));
  const anchors = (ANCHOR_PREF[pid] || []).filter(r => items.some(i => i.ref === r));
  const js = `const PAGE = ${JSON.stringify(page.name)};
const ITEMS = ${JSON.stringify(items)};
const ANCHORS = ${JSON.stringify(anchors)};
const POWER_NETS = new Set(${JSON.stringify(POWER_NETS)});
const out = { page: PAGE, placed: 0, wires: 0, labels: 0, symbols: 0, attached: 0, errors: [] };
const step = async (k, fn) => { try { return await fn(); } catch (e) { out.errors.push(k + ': ' + (e && e.message || e)); return null; } };
const schInfo = (await eda.dmt_Schematic.getAllSchematicsInfo())[0];
const identity = { projectId: (await eda.dmt_Project.getCurrentProjectInfo()).uuid, schematicName: schInfo.name, pageName: PAGE };

const geo = {};
for (const it of ITEMS) {
  const d = await step('dev ' + it.ref, async () => await eda.lib_Device.getByLcscIds(it.lcsc));
  if (!d) continue;
  const g = await step('geo ' + it.ref, async () => await eda.lib_Symbol.getGeometry(d.symbolUuid, d.libraryUuid));
  if (!g) continue;
  let minX = g.bodyBBox.minX, maxX = g.bodyBBox.maxX, minY = g.bodyBBox.minY, maxY = g.bodyBBox.maxY;
  for (const p of (g.pins || [])) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); }
  geo[it.ref] = { d, pins: g.pins || [], twoPin: (g.pins || []).length === 2 };
  geo[it.ref].ext = { minX, maxX, minY, maxY };
}
const byRef = Object.fromEntries(ITEMS.map(i => [i.ref, i]));
const AREA = { x0: 40, x1: 1120, yTop: 600, yBot: -170 };
const occ = [];
const inTitleBlock = (b) => b.x2 > 440 && b.y1 < 5;
const overlapAny = (b) => occ.some(o => b.x1 < o.x2 && b.x2 > o.x1 && b.y1 < o.y2 && b.y2 > o.y1);
const boxAt = (ref, x, y, m = 30) => { const e = geo[ref].ext; return { x1: x + e.minX - m, x2: x + e.maxX + m, y1: y + e.minY - m, y2: y + e.maxY + m }; };
const place = {};
function tryPlace(ref, x, y) { if (!geo[ref]) return false; const b = boxAt(ref, x, y); if (inTitleBlock(b) || overlapAny(b) || b.x1 < AREA.x0 || b.x2 > AREA.x1 || b.y2 > AREA.yTop || b.y1 < AREA.yBot) return false; place[ref] = { x, y }; occ.push(b); return true; }

// 锚点行摆放
let cx = AREA.x0 + 70, cy = AREA.yTop - 100, rowH = 0;
for (const ref of ANCHORS) {
  const e = geo[ref].ext, w = e.maxX - e.minX + 70, h = e.maxY - e.minY + 70;
  if (cx + w > AREA.x1) { cx = AREA.x0 + 70; cy -= rowH + 40; rowH = 0; }
  if (!tryPlace(ref, cx - e.minX, cy - e.maxY)) {
    outer: for (let yy = AREA.yTop - 100; yy > AREA.yBot; yy -= 40) for (let xx = AREA.x0 + 60; xx < AREA.x1; xx += 40) { if (tryPlace(ref, xx - e.minX, yy - e.maxY)) break outer; }
  }
  cx += w; rowH = Math.max(rowH, h);
}
// 就近无源器件直连
const wires = [];
const wiredPin = new Set();
for (const aref of ANCHORS) {
  if (!place[aref] || !geo[aref]) continue;
  const anchor = byRef[aref], ax = place[aref].x, ay = place[aref].y;
  for (const p of geo[aref].pins) {
    const pn = p.pinNumber !== undefined ? p.pinNumber : p.pinName;
    const net = anchor.pins[String(pn)];
    if (!net) continue;
    if (p.side !== 'left' && p.side !== 'right') continue;
    if (wiredPin.has(aref + ':' + pn)) continue;
    const cands = ITEMS.filter(it => !place[it.ref] && geo[it.ref] && geo[it.ref].twoPin && it.ref !== aref && Object.values(it.pins).some(n => n === net));
    let k = 0;
    for (const c of cands.slice(0, 2)) {
      const dx = p.side === 'left' ? -1 : 1;
      const off = k === 0 ? 0 : 40;
      const px = ax + p.x, py = ay + p.y;
      const cg = geo[c.ref];
      const facing = cg.pins.reduce((a, b) => (dx < 0 ? (b.x > a.x ? b : a) : (b.x < a.x ? b : a)));
      if (String(c.pins[String(facing.pinNumber)]) !== String(net)) continue;
      const tx = px + dx * 100, ty = py + off;
      if (!tryPlace(c.ref, tx - facing.x, ty - facing.y)) continue;
      wires.push({ ref: aref, pin: String(pn), ref2: c.ref, pin2: String(facing.pinNumber) });
      wiredPin.add(aref + ':' + pn); wiredPin.add(c.ref + ':' + facing.pinNumber);
      out.attached++; k++;
      if (k >= 2) break;
    }
  }
}
// 其余器件
const rest = ITEMS.filter(it => !place[it.ref] && geo[it.ref]).sort((a, b) => (geo[b.ref].ext.maxY - geo[b.ref].ext.minY) - (geo[a.ref].ext.maxY - geo[a.ref].ext.minY));
let sx = AREA.x0 + 50, sy = AREA.yBot + 50, sh = 0;
for (const it of rest) {
  const e = geo[it.ref].ext, w = e.maxX - e.minX + 64, h = e.maxY - e.minY + 64;
  let done = false;
  let guard = 0;
  while (!done && guard++ < 500) {
    if (sx + w > AREA.x1) { sx = AREA.x0 + 50; sy += sh + 15; sh = 0; }
    if (sy + h > AREA.yTop) break;
    if (tryPlace(it.ref, sx - e.minX, sy - e.minY)) { done = true; sx += w; sh = Math.max(sh, h); }
    else sx += 30;
  }
  if (!done) {
    outer2: for (let yy = AREA.yTop - 60; yy > AREA.yBot; yy -= 30) for (let xx = AREA.x0 + 50; xx < AREA.x1; xx += 30) { if (tryPlace(it.ref, xx - e.minX, yy - e.maxY)) break outer2; }
    if (!place[it.ref]) out.errors.push('no room for ' + it.ref);
  }
}
out.planned = Object.keys(place).length;

// 放置
const pidMap = {};
for (const it of ITEMS) {
  if (!place[it.ref] || !geo[it.ref]) continue;
  const r = await step('add ' + it.ref, async () => await eda.sch_SourcePrimitiveComponent.add({
    ...identity, libraryUuid: geo[it.ref].d.libraryUuid, name: geo[it.ref].d.name,
    x: place[it.ref].x, y: place[it.ref].y, designator: it.ref, properties: { Value: it.value }
  }));
  if (r && r.ok) { out.placed++; pidMap[it.ref] = r.value.primitiveId; }
  else if (r) out.errors.push('add fail ' + it.ref + ' ' + JSON.stringify(r.error));
}
// 回读实际引脚
const pinAbs = {};
for (const it of ITEMS) {
  if (!pidMap[it.ref]) continue;
  const g = await step('get ' + it.ref, async () => await eda.sch_SourcePrimitiveComponent.get({ ...identity, primitiveId: pidMap[it.ref] }));
  if (!g || !g.ok) { out.errors.push('get fail ' + it.ref); continue; }
  const m = {};
  for (const p of (g.value.pins || [])) {
    const gs = (geo[it.ref].pins.find(q => String(q.pinNumber) === String(p.pinNumber)) || {}).side || 'left';
    m[String(p.pinNumber)] = { x: p.x, y: p.y, side: gs };
  }
  pinAbs[it.ref] = m;
}
// 直连导线
for (const w of wires) {
  const a = pinAbs[w.ref] && pinAbs[w.ref][w.pin];
  const b = pinAbs[w.ref2] && pinAbs[w.ref2][w.pin2];
  if (!a || !b) { out.errors.push('wire pin missing ' + w.ref + '.' + w.pin + '->' + w.ref2 + '.' + w.pin2); continue; }
  const dx = a.side === 'left' ? -1 : 1;
  const line = [[a.x, a.y], [a.x + dx * 25, a.y]];
  if (Math.abs(b.y - a.y) > 0.01) line.push([a.x + dx * 25, b.y]);
  line.push([b.x, b.y]);
  const r = await step('wire', async () => await eda.sch_SourcePrimitiveWire.add({ ...identity, line }));
  if (r && r.ok) out.wires++;
}
// 其余引脚：短引线 + 网络标签/电源符号
const labeled = new Set();
for (const it of ITEMS) {
  const abs = pinAbs[it.ref]; if (!abs) continue;
  for (const [pn, net] of Object.entries(it.pins)) {
    if (!net) continue;
    if (wiredPin.has(it.ref + ':' + pn)) continue;
    const p = abs[String(pn)];
    if (!p) { out.errors.push('pin missing ' + it.ref + '.' + pn); continue; }
    let dx = 0, dy = 0;
    if (p.side === 'left') dx = -25; else if (p.side === 'right') dx = 25; else if (p.side === 'top') dy = 25; else dy = -25;
    const ex = p.x + dx, ey = p.y + dy;
    const wr = await step('stub', async () => await eda.sch_SourcePrimitiveWire.add({ ...identity, line: [[p.x, p.y], [ex, ey]] }));
    if (wr && wr.ok) out.wires++;
    let r;
    if (false) {
      r = await step('gnd', async () => await eda.sch_SourcePrimitiveComponent.addNetFlag({ ...identity, type: 'Ground', net: 'GND', x: ex, y: ey, rotation: dy < 0 ? 0 : 180, mirror: false }));
    } else if (false) {
      r = await step('pwr', async () => await eda.sch_SourcePrimitiveComponent.addNetFlag({ ...identity, type: 'Power', net, x: ex, y: ey, rotation: dy > 0 ? 0 : 180, mirror: false }));
    } else {
      r = await step('label', async () => await eda.sch_SourcePrimitiveAttribute.addNetLabel({ ...identity, net, x: ex, y: ey, rotation: 0 }));
      if (r && r.ok) out.labels++;
    }
    if (net === 'GND' || POWER_NETS.has(net)) { if (r && r.ok) out.symbols++; }
    if (r && r.ok) labeled.add(net);
  }
}
// 全直连网络补充命名标签
for (const w of wires) {
  const net = byRef[w.ref].pins[w.pin];
  if (!net) continue;
  const a = pinAbs[w.ref][w.pin]; if (!a) continue;
  const dx = a.side === 'left' ? -1 : 1;
  const lr = await step('wirelabel ' + net, async () => await eda.sch_SourcePrimitiveAttribute.addNetLabel({ ...identity, net, x: a.x + dx * 25, y: a.y, rotation: 0 }));
  if (lr && lr.ok) { labeled.add(net); out.labels++; }
}
const pst = await step('persist', async () => await eda.sch_SourceDocument.waitForPersistReady({ projectId: identity.projectId, timeoutMs: 120000 }));
out.persist = pst && pst.ok ? pst.value : pst;
return out;
`;
  fs.writeFileSync(`tmp/js/relayout-${pid}.js`, js);
}
console.log('generated 5 relayout scripts');
