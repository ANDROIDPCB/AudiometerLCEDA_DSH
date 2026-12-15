// 纯电阻负载数学估算（与 Skill 的 scripts/audio_budget.py 同一公式；本机无 Python，故用 Node 等价实现）
const ohms = [10, 32, 60, 150];
const vrmsList = [0.5, 1.0];
const f = 250;
const capUF = 470;
const rows = [];
for (const r of ohms) {
  const fc = 1 / (2 * Math.PI * r * capUF * 1e-6);
  for (const v of vrmsList) {
    rows.push({
      load_ohm: r, voltage_rms: v,
      current_rms_mA: +(1000 * v / r).toFixed(3),
      current_peak_mA: +(1000 * Math.SQRT2 * v / r).toFixed(3),
      load_mW: +(1000 * v * v / r).toFixed(3),
      ideal_highpass_fc_hz: +fc.toFixed(3),
      ideal_highpass_gain_db_at_250Hz: +(-10 * Math.log10(1 + (fc / f) ** 2)).toFixed(4)
    });
  }
}
console.log(JSON.stringify({ warning: 'Ideal resistive load only; no SPL, safety or amplifier capability claim.', rows }, null, 1));
