import React from 'react';

export const CHART_COLORS = [
  '#0c2340',
  '#1a3d66',
  '#c9a227',
  '#dbb84a',
  '#1a7f4e',
  '#3d4f63',
  '#6b7c8f',
  '#132f52',
  '#856404',
  '#9b1c1c',
];

function maxCount(items) {
  return Math.max(1, ...(items || []).map((d) => d.count || 0));
}

export function BarChartVertical({ data, color = '#1a3d66', labelKey = 'name' }) {
  if (!data?.length) return null;
  const max = maxCount(data);

  return (
    <div className="simple-chart bar-v">
      {data.map((item) => (
        <div key={item[labelKey] || item.name} className="bar-v-item">
          <div className="bar-v-col">
            <div
              className="bar-v-fill"
              style={{
                height: `${(item.count / max) * 100}%`,
                background: color,
              }}
              title={`${item.name}: ${item.count}`}
            />
          </div>
          <span className="bar-v-label" title={item.fullName || item.name}>
            {item.name}
          </span>
          <span className="bar-v-value">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

export function BarChartHorizontal({ data, color = '#1a3d66', labelKey = 'name' }) {
  if (!data?.length) return null;
  const max = maxCount(data);

  return (
    <div className="simple-chart bar-h">
      {data.map((item) => (
        <div key={item[labelKey] || item.name} className="bar-h-row">
          <span className="bar-h-label" title={item.fullName || item.name}>
            {item.name}
          </span>
          <div className="bar-h-track">
            <div
              className="bar-h-fill"
              style={{
                width: `${(item.count / max) * 100}%`,
                background: color,
              }}
            />
          </div>
          <span className="bar-h-value">{item.count}</span>
        </div>
      ))}
    </div>
  );
}

export function PieChartSimple({ data, donut = false }) {
  if (!data?.length) return null;
  const total = data.reduce((s, d) => s + d.count, 0) || 1;
  let angle = 0;
  const r = 90;
  const cx = 110;
  const cy = 110;
  const ir = donut ? 45 : 0;

  const slices = data.map((item, i) => {
    const slice = (item.count / total) * 360;
    const start = angle;
    angle += slice;
    const end = angle;
    const large = slice > 180 ? 1 : 0;
    const startRad = ((start - 90) * Math.PI) / 180;
    const endRad = ((end - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(startRad);
    const y1 = cy + r * Math.sin(startRad);
    const x2 = cx + r * Math.cos(endRad);
    const y2 = cy + r * Math.sin(endRad);
    let d;
    if (ir > 0) {
      const x3 = cx + ir * Math.cos(endRad);
      const y3 = cy + ir * Math.sin(endRad);
      const x4 = cx + ir * Math.cos(startRad);
      const y4 = cy + ir * Math.sin(startRad);
      d = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${ir} ${ir} 0 ${large} 0 ${x4} ${y4} Z`;
    } else {
      d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
    }
    return { d, color: CHART_COLORS[i % CHART_COLORS.length], item, pct: ((item.count / total) * 100).toFixed(0) };
  });

  return (
    <div className="simple-chart pie-wrap">
      <svg viewBox="0 0 220 220" className="pie-svg" role="img" aria-label="Pie chart">
        {slices.map((s, i) => (
          <path key={i} d={s.d} fill={s.color}>
            <title>{`${s.item.name}: ${s.item.count} (${s.pct}%)`}</title>
          </path>
        ))}
      </svg>
      <ul className="pie-legend">
        {data.map((item, i) => (
          <li key={item.name}>
            <span className="pie-swatch" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
            {item.name} — {item.count} ({((item.count / total) * 100).toFixed(0)}%)
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LineChartSimple({ data, valueKey = 'count', labelKey = 'month' }) {
  if (!data?.length) return null;
  const max = maxCount(data);
  const w = 600;
  const h = 220;
  const pad = { t: 20, r: 20, b: 40, l: 40 };
  const innerW = w - pad.l - pad.r;
  const innerH = h - pad.t - pad.b;

  const points = data.map((d, i) => {
    const x = pad.l + (data.length === 1 ? innerW / 2 : (i / (data.length - 1)) * innerW);
    const y = pad.t + innerH - (d[valueKey] / max) * innerH;
    return { x, y, ...d };
  });

  const line = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <div className="simple-chart line-wrap">
      <svg viewBox={`0 0 ${w} ${h}`} className="line-svg" preserveAspectRatio="xMidYMid meet">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = pad.t + innerH * (1 - t);
          const val = Math.round(max * t);
          return (
            <g key={t}>
              <line x1={pad.l} y1={y} x2={w - pad.r} y2={y} stroke="#e8ecf0" strokeDasharray="4" />
              <text x={pad.l - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#6b7c8f">
                {val}
              </text>
            </g>
          );
        })}
        <polyline
          fill="none"
          stroke="#0c2340"
          strokeWidth="2.5"
          points={line}
        />
        {points.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="#c9a227" stroke="#0c2340" strokeWidth="1.5" />
            <text x={p.x} y={h - 8} textAnchor="middle" fontSize="10" fill="#3d4f63">
              {p[labelKey]}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function prepBarData(items) {
  return (items || []).map((item) => ({
    name: item.name?.length > 28 ? `${item.name.slice(0, 26)}…` : item.name,
    fullName: item.name,
    count: item.count,
  }));
}

export function prepPieData(items) {
  return (items || []).map((item) => ({ name: item.name, count: item.count }));
}
