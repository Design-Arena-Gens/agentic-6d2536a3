type Params = {
  chartType: 'line' | 'bar' | 'scatter';
  x: number[];
  y: number[];
  color: string;
  title?: string;
  xLabel?: string;
  yLabel?: string;
  showGrid?: boolean;
  showLegend?: boolean;
};

function hexToMatplotlib(colorHex: string) {
  // matplotlib accepts hex colors directly; ensure lowercase
  return colorHex.toLowerCase();
}

export function generatePythonCode(params: Params) {
  const { chartType, x, y, color, title, xLabel, yLabel, showGrid, showLegend } = params;
  const colorPy = hexToMatplotlib(color);
  const xList = `[${x.map(v => Number.isFinite(v) ? v : 0).join(', ')}]`;
  const yList = `[${y.map(v => Number.isFinite(v) ? v : 0).join(', ')}]`;

  const lines: string[] = [];
  lines.push("import matplotlib.pyplot as plt");
  lines.push("");
  lines.push(`x = ${xList}`);
  lines.push(`y = ${yList}`);
  lines.push("");

  if (chartType === 'line') {
    lines.push(`plt.plot(x, y, color='${colorPy}', label='S?rie', linewidth=2)`);
  } else if (chartType === 'bar') {
    lines.push(`plt.bar(x, y, color='${colorPy}', label='S?rie')`);
  } else {
    lines.push(`plt.scatter(x, y, color='${colorPy}', label='S?rie')`);
  }

  if (title) lines.push(`plt.title('${escapeQuotes(title)}')`);
  if (xLabel) lines.push(`plt.xlabel('${escapeQuotes(xLabel)}')`);
  if (yLabel) lines.push(`plt.ylabel('${escapeQuotes(yLabel)}')`);
  if (showLegend) lines.push('plt.legend()');
  if (showGrid) lines.push('plt.grid(True, linestyle=\'--\', alpha=0.5)');

  lines.push('plt.tight_layout()');
  lines.push('plt.show()');

  return lines.join("\n");
}

function escapeQuotes(s?: string) {
  return (s ?? '').replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}
