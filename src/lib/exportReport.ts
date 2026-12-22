import type { BugReport } from '../types/bugReport';

export function formatReportAsMarkdown(report: BugReport): string {
  const steps = report.steps_to_reproduce
    .map((step, idx) => `${idx + 1}. ${step}`)
    .join('\n');

  const lines = [
    `# ${report.title}`,
    '',
    `- **Report ID:** \`${report.id}\``,
    `- **Status:** ${report.status}`,
    `- **Severity:** ${report.severity}`,
    `- **Priority:** ${report.priority}`,
    `- **Environment:** ${report.environment}`,
    `- **Browser:** ${report.browser || 'Not specified'}`,
    `- **Operating System:** ${report.operating_system || 'Not specified'}`,
    `- **Relevant URL:** ${report.page_url || 'Not provided'}`,
    `- **Created At:** ${new Date(report.created_at).toISOString()}`,
    '',
    '## Description',
    report.description,
    '',
    '## Steps to Reproduce',
    steps,
    '',
    '## Expected Result',
    report.expected_result,
    '',
    '## Actual Result',
    report.actual_result,
  ];

  return lines.join('\n');
}

export function formatReportAsJson(report: BugReport): string {
  const exportPayload = {
    id: report.id,
    title: report.title,
    status: report.status,
    severity: report.severity,
    priority: report.priority,
    environment: report.environment,
    browser: report.browser,
    operating_system: report.operating_system,
    page_url: report.page_url,
    description: report.description,
    steps_to_reproduce: report.steps_to_reproduce,
    expected_result: report.expected_result,
    actual_result: report.actual_result,
    created_at: report.created_at,
    updated_at: report.updated_at,
  };
  return JSON.stringify(exportPayload, null, 2);
}

function escapeCsvCell(value: string): string {
  const neutralized = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function formatReportsAsCsv(reports: BugReport[]): string {
  const headers = [
    'ID',
    'Title',
    'Status',
    'Severity',
    'Priority',
    'Environment',
    'Browser',
    'Operating System',
    'Relevant URL',
    'Description',
    'Steps to Reproduce',
    'Expected Result',
    'Actual Result',
    'Created At',
    'Updated At',
  ];

  const rows = reports.map((r) => [
    r.id,
    r.title,
    r.status,
    r.severity,
    r.priority,
    r.environment,
    r.browser,
    r.operating_system,
    r.page_url,
    r.description,
    r.steps_to_reproduce.map((s, i) => `${i + 1}. ${s}`).join(' | '),
    r.expected_result,
    r.actual_result,
    r.created_at,
    r.updated_at,
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(String(cell ?? ''))).join(','))
    .join('\n');
}

export function triggerFileDownload(
  filename: string,
  content: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
