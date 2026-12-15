import fs from 'node:fs';
const d = JSON.parse(fs.readFileSync('hardware/design/netlist.json', 'utf8'));
const nets = Object.keys(d.nets).filter(n => n !== 'GND');
const js = `const NETS = ${JSON.stringify(nets)};
const out = {};
const pcbUuid = '34386f2e2a94fe27';
await eda.dmt_EditorControl.openDocument(pcbUuid);
await eda.dmt_EditorControl.waitForDocumentReady(pcbUuid, 30000);
try {
  const job = await eda.pcb_Document.startAutoRouting({ RoutingNets: NETS, layers: [1, 2, 15, 16] });
  out.job = job && (job.jobId || job.id || job);
} catch (e) { out.err = String(e.message || e); }
await eda.pcb_Document.save();
return out;
`;
fs.writeFileSync('tmp/js/pcb-route.js', js);
console.log('nets', nets.length);
