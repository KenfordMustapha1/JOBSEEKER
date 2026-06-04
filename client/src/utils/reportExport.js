function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function downloadCsv(filename, headers, rows) {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function reportToCsv(report) {
  const allRows = [];
  const allHeaders = [];

  (report.sections || []).forEach((section, i) => {
    if (i > 0) allRows.push([]);
    allRows.push([section.title]);
    allRows.push(section.headers);
    allRows.push(...section.rows);
  });

  const maxCols = Math.max(
    1,
    ...(report.sections || []).flatMap((s) => [s.headers?.length || 0, ...(s.rows || []).map((r) => r.length)])
  );

  const headers = Array.from({ length: maxCols }, (_, i) => `Column ${i + 1}`);
  const rows = allRows.map((row) => {
    const padded = [...row];
    while (padded.length < maxCols) padded.push('');
    return padded;
  });

  return { headers, rows };
}

export function printReport(reportElId) {
  const el = document.getElementById(reportElId);
  if (!el) return;

  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) {
    window.print();
    return;
  }

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Report</title>
        <style>
          body { font-family: Georgia, serif; padding: 24px; color: #0c2340; }
          h1 { font-size: 1.4rem; margin-bottom: 0.25rem; }
          .meta { font-size: 0.85rem; color: #6b7c8f; margin-bottom: 1.5rem; }
          h2 { font-size: 1rem; margin: 1.5rem 0 0.5rem; border-bottom: 2px solid #c9a227; padding-bottom: 0.25rem; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 1rem; font-size: 0.85rem; }
          th, td { border: 1px solid #ccc; padding: 6px 8px; text-align: left; }
          th { background: #f4f6f8; }
          .filters { margin-bottom: 1rem; font-size: 0.85rem; }
          @media print { body { padding: 12px; } }
        </style>
      </head>
      <body>${el.innerHTML}</body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  printWindow.onload = () => {
    printWindow.print();
    printWindow.close();
  };
}

export function filterLabel(key, value) {
  if (!value || value === 'all') return null;
  const labels = {
    status: 'Application status',
    sex: 'Gender',
    employment: 'Employment',
    barangay: 'Barangay',
    from: 'From date',
    to: 'To date',
    search: 'Search',
    reportType: 'Report type',
  };
  const reportTypes = {
    summary: 'Summary overview',
    applicant_list: 'Applicant listing',
    demographics: 'Demographics',
    employment: 'Employment & unemployment',
    education_skills: 'Education & skills',
  };
  const display = key === 'reportType' ? reportTypes[value] || value : value;
  return `${labels[key] || key}: ${display}`;
}
