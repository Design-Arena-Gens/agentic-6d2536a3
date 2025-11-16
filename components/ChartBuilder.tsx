"use client";

import { useMemo, useState } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, TimeScale } from 'chart.js';
import { Line, Bar, Scatter } from 'react-chartjs-2';
import { generatePythonCode } from '../utils/generatePythonCode';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, TimeScale);

const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 6 };
const labelStyle: React.CSSProperties = { fontSize: 13, color: '#334155' };
const inputStyle: React.CSSProperties = { padding: 10, borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff' };
const rowStyle: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 };

function parseNumber(value: string): number | null {
  const n = Number(value.trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function parseData(text: string, mode: 'y-only' | 'xy') {
  const lines = text.split(/\n|;/).map(l => l.trim()).filter(Boolean);
  if (mode === 'y-only') {
    const y = lines
      .flatMap(l => l.split(/\s|,/) )
      .map(s => s.trim())
      .filter(Boolean)
      .map(parseNumber)
      .filter((v): v is number => v !== null);
    const x = y.map((_, i) => i);
    return { x, y, points: x.map((xx, i) => ({ x: xx, y: y[i] })) };
  }
  const points = lines.map(l => {
    const [xs, ys] = l.split(',');
    const xv = parseNumber(xs ?? '');
    const yv = parseNumber(ys ?? '');
    if (xv === null || yv === null) return null;
    return { x: xv, y: yv };
  }).filter((p): p is {x:number;y:number} => p !== null);
  const x = points.map(p => p.x);
  const y = points.map(p => p.y);
  return { x, y, points };
}

export default function ChartBuilder() {
  const [chartType, setChartType] = useState<'line' | 'bar' | 'scatter'>('line');
  const [dataMode, setDataMode] = useState<'y-only' | 'xy'>('y-only');
  const [rawData, setRawData] = useState<string>('1, 3, 2, 6, 4, 7, 5');
  const [title, setTitle] = useState<string>('Exemple de graphique');
  const [xLabel, setXLabel] = useState<string>('X');
  const [yLabel, setYLabel] = useState<string>('Y');
  const [color, setColor] = useState<string>('#2563eb');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [showLegend, setShowLegend] = useState<boolean>(true);

  const parsed = useMemo(() => parseData(rawData, dataMode), [rawData, dataMode]);

  const commonOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: showLegend },
      tooltip: { enabled: true },
      title: { display: Boolean(title), text: title }
    },
    scales: {
      x: { title: { display: Boolean(xLabel), text: xLabel }, grid: { display: showGrid } },
      y: { title: { display: Boolean(yLabel), text: yLabel }, grid: { display: showGrid } },
    }
  }), [showLegend, showGrid, title, xLabel, yLabel]);

  const dataForChart = useMemo(() => {
    if (chartType === 'scatter') {
      return {
        datasets: [
          {
            label: 'S?rie',
            data: parsed.points,
            backgroundColor: color,
            borderColor: color,
            showLine: false,
          },
        ],
      };
    }
    // line or bar
    return {
      labels: parsed.x,
      datasets: [
        {
          label: 'S?rie',
          data: parsed.y,
          backgroundColor: color,
          borderColor: color,
          borderWidth: 2,
          pointRadius: 3,
        },
      ],
    };
  }, [parsed, chartType, color]);

  const pythonCode = useMemo(() => generatePythonCode({
    chartType,
    x: parsed.x,
    y: parsed.y,
    color,
    title,
    xLabel,
    yLabel,
    showGrid,
    showLegend
  }), [chartType, parsed, color, title, xLabel, yLabel, showGrid, showLegend]);

  const downloadPython = () => {
    const blob = new Blob([pythonCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'graphique.py';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const ChartComponent = chartType === 'line' ? Line : chartType === 'bar' ? Bar : Scatter;

  return (
    <div className="card" style={{ display: 'grid', gridTemplateColumns: '420px 1fr', gap: 16 }}>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={rowStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Type de graphique</label>
            <select style={inputStyle} value={chartType} onChange={e => setChartType(e.target.value as any)}>
              <option value="line">Ligne</option>
              <option value="bar">Barres</option>
              <option value="scatter">Nuage de points</option>
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Mode de donn?es</label>
            <select style={inputStyle} value={dataMode} onChange={e => setDataMode(e.target.value as any)}>
              <option value="y-only">Y seulement (s?par?s par virgule, espace ou nouvelle ligne)</option>
              <option value="xy">Paires X,Y (CSV, une paire par ligne)</option>
            </select>
          </div>
        </div>

        <div style={fieldStyle}>
          <label style={labelStyle}>Donn?es</label>
          <textarea
            style={{ ...inputStyle, minHeight: 120, resize: 'vertical' }}
            value={rawData}
            onChange={e => setRawData(e.target.value)}
            placeholder={dataMode === 'y-only' ? '1, 3, 2, 6, 4, 7, 5' : '0,1\n1,3\n2,2\n3,6'}
          />
        </div>

        <div style={rowStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Titre</label>
            <input style={inputStyle} value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Couleur</label>
            <input style={{ ...inputStyle, padding: 4, height: 42 }} type="color" value={color} onChange={e => setColor(e.target.value)} />
          </div>
        </div>

        <div style={rowStyle}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Label axe X</label>
            <input style={inputStyle} value={xLabel} onChange={e => setXLabel(e.target.value)} />
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Label axe Y</label>
            <input style={inputStyle} value={yLabel} onChange={e => setYLabel(e.target.value)} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} />
            Grille
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={showLegend} onChange={e => setShowLegend(e.target.checked)} />
            L?gende
          </label>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={downloadPython} style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 12px', borderRadius: 8 }}>T?l?charger le code Python</button>
          <button onClick={() => setRawData('')} style={{ background: 'white', color: '#0f172a', border: '1px solid #cbd5e1', padding: '10px 12px', borderRadius: 8 }}>R?initialiser donn?es</button>
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateRows: 'minmax(320px, 420px) auto', gap: 12 }}>
        <div className="card" style={{ height: '100%' }}>
          <ChartComponent data={dataForChart as any} options={commonOptions as any} />
        </div>
        <div className="card">
          <h3 style={{ marginTop: 0, marginBottom: 8, fontSize: 16 }}>Code Python (matplotlib)</h3>
          <pre>{pythonCode}</pre>
        </div>
      </section>
    </div>
  );
}
