import { useState } from 'react';

// Same printer as in the question. Hold both the horizontal and density
// scales fixed when moving the mean or changing the standard deviation.
export function CapabilityModel() {
  const [mean, setMean] = useState(22);
  const [sigma, setSigma] = useState(2);
  const x = (mm: number) => 8 + mm * 8;
  const margin = Math.min(mean - 10, 28 - mean);
  const density = (mm: number) => Math.exp(-0.5 * ((mm - mean) / sigma) ** 2) / sigma;
  const curve = Array.from({ length: 305 }, (_, i) => x(i / 8) + ',' + (128 - 116 * density(i / 8))).join(' ');
  return <section className="space-y-3 rounded-lg bg-bg-base p-4">
    <h3 className="text-lg font-semibold">can you make Cp and Cpk equal?</h3>
    <p className="text-sm">Move the mean first. Then change the spread. The shaded band marks acceptable barcode positions, from 10 to 28 mm.</p>
    <svg viewBox="0 0 320 162" role="img" className="mx-auto w-full max-w-lg"
      aria-label={'Normal model. Mean ' + mean + ' mm. Standard deviation ' + sigma + ' mm. Nearest limit ' + margin + ' mm away.'}>
      <rect x={x(10)} width={x(28) - x(10)} y="4" height="124" fill="var(--accent-jargon-hi)" opacity=".12" />
      {[10, 19, 28].map(v => <g key={v}>
        <line x1={x(v)} x2={x(v)} y1={4} y2={128} stroke="currentColor" opacity={v === 19 ? 0.4 : 0.8} strokeDasharray="4 4" />
        <text x={x(v)} y={150} fontSize={15} textAnchor="middle" fill="currentColor">{v}</text>
      </g>)}
      <line x1={x(mean)} x2={x(mean)} y1={128 - 116 / sigma} y2={128} stroke="currentColor" strokeWidth="2" />
      <polyline fill="none" points={curve} stroke="var(--accent-jargon-hi)" strokeWidth="3" />
    </svg>
    <label className="block text-sm">mean · {mean} mm
      <input type="range" min={10} max={28} value={mean} onChange={e => setMean(Number(e.target.value))}
        className="block min-h-[44px] w-full accent-accent-jargon-hi" />
    </label>
    <label className="block text-sm">standard deviation · {sigma} mm
      <input type="range" min={1} max={4} step={0.5} value={sigma} onChange={e => setSigma(Number(e.target.value))}
        className="block min-h-[44px] w-full accent-accent-jargon-hi" />
    </label>
    <output className="block space-y-2 text-sm tabular-nums" aria-live="polite">
      <span className="block">Cp = 18 ÷ {6 * sigma} = <strong>{(3 / sigma).toFixed(2)}</strong></span>
      <span className="block">Cpk = {margin} ÷ {3 * sigma} = <strong>{(margin / (3 * sigma)).toFixed(2)}</strong></span>
      <span className="block">{mean === 19 ? 'Centered. The two margins are equal.' : (mean > 19 ? 'Upper' : 'Lower') + ' limit is closer. Only Cpk uses the smaller margin.'}</span>
    </output>
  </section>;
}
