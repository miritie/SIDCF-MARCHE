// Utilitaires CSV
export function parseCsv(text, { delimiter = ';', header = true } = {}) {
  const lines = text.trim().split('\n').filter(line => line.trim());

  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  const headers = header
    ? lines[0].split(delimiter).map(h => h.trim())
    : [];

  const startIndex = header ? 1 : 0;
  const rows = [];

  for (let i = startIndex; i < lines.length; i++) {
    const values = lines[i].split(delimiter).map(v => v.trim());

    if (header) {
      const row = {};
      headers.forEach((header, idx) => {
        row[header] = values[idx] || '';
      });
      rows.push(row);
    } else {
      rows.push(values);
    }
  }

  return { headers, rows };
}

// Alias pour compatibilité
export const parseCSV = parseCsv;

export function generateCSV(data, headers, delimiter = ';') {
  const lines = [headers.join(delimiter)];

  data.forEach(row => {
    const values = headers.map(h => {
      const value = row[h] || '';
      // Échapper les guillemets et entourer de guillemets si nécessaire
      if (String(value).includes(delimiter) || String(value).includes('"') || String(value).includes('\n')) {
        return `"${String(value).replace(/"/g, '""')}"`;
      }
      return value;
    });
    lines.push(values.join(delimiter));
  });

  return lines.join('\n');
}

export function downloadCSV(filename, content) {
  const blob = new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
