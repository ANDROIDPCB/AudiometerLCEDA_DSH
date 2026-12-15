// 比对：设计源 netlist.json  vs  EDA 导出的 Protel2 网表
import fs from 'node:fs';

const designPath = process.argv[2];
const protelPath = process.argv[3];
const design = JSON.parse(fs.readFileSync(designPath, 'utf8'));
const txt = fs.readFileSync(protelPath, 'utf8');

// 解析 Protel2: ( ... ) 区块，第一行为网络名，其余为 REF-PIN
const nets = {};
const lines = txt.split(/\r?\n/).map(l => l.trim());
let inNet = false, curName = null, curPins = [];
for (const l of lines) {
  if (l === '(') { inNet = true; curName = null; curPins = []; continue; }
  if (l === ')') {
    if (inNet && curName !== null) {
      if (!nets[curName]) nets[curName] = [];
      nets[curName].push(...curPins);
    }
    inNet = false; continue;
  }
  if (!inNet) continue;
  if (curName === null) { curName = l; continue; }
  // 行格式: REF-PIN FOOTPRINT-PINNAME dir...
  const first = l.split(/\s+/)[0];
  if (first) curPins.push(first);
}

const norm = (arr) => [...new Set(arr.map(s => s.toUpperCase()))].sort();
const designNets = {};
for (const [n, eps] of Object.entries(design.nets)) designNets[n.toUpperCase()] = norm(eps.map(([r, p]) => r + '-' + p));

const report = [];
let identical = 0, missing = 0, extra = 0, mismatch = 0;
for (const [n, pins] of Object.entries(designNets)) {
  const actual = nets[n];
  if (!actual) { report.push({ net: n, status: 'MISSING_IN_EDA', designPins: pins.length }); missing++; continue; }
  const a = norm(actual);
  const same = a.length === pins.length && a.every((x, i) => x === pins[i]);
  if (same) identical++;
  else { mismatch++; report.push({ net: n, status: 'PIN_MISMATCH', onlyDesign: pins.filter(p => !a.includes(p)), onlyEda: a.filter(p => !pins.includes(p)) }); }
}
for (const n of Object.keys(nets)) {
  if (!designNets[n]) { extra++; report.push({ net: n, status: 'EXTRA_IN_EDA', pinCount: nets[n].length, sample: nets[n].slice(0, 5) }); }
}
console.log(JSON.stringify({
  designNets: Object.keys(designNets).length,
  edaNets: Object.keys(nets).length,
  identical, mismatch, missing, extra,
  details: report
}, null, 1));
