import { describe, expect, it } from 'vitest';
import {
  formatReportAsJson,
  formatReportAsMarkdown,
  formatReportsAsCsv,
} from './exportReport';
import type { BugReport } from '../types/bugReport';

const sampleReport: BugReport = {
  id: '11111111-2222-3333-4444-555555555555',
  user_id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
  title: 'Checkout crashes on empty cart',
  description: 'Navigating to /checkout with 0 items throws an unhandled error.',
  steps_to_reproduce: ['Open app', 'Visit /checkout directly'],
  expected_result: 'Redirect to /cart with empty message.',
  actual_result: 'Blank screen appears.',
  severity: 'Critical',
  priority: 'Urgent',
  environment: 'Web app',
  browser: 'Chrome 124',
  operating_system: 'Windows 11',
  page_url: 'https://shop.example.com/checkout',
  screenshot_path: null,
  status: 'Open',
  created_at: '2026-01-10T10:00:00.000Z',
  updated_at: '2026-01-10T10:00:00.000Z',
};

describe('exportReport', () => {
  it('formats Markdown with all report fields', () => {
    const md = formatReportAsMarkdown(sampleReport);
    expect(md).toContain('# Checkout crashes on empty cart');
    expect(md).toContain(sampleReport.id);
    expect(md).toContain('1. Open app');
    expect(md).toContain('2. Visit /checkout directly');
    expect(md).toContain('**Severity:** Critical');
  });

  it('formats JSON matching the report fields', () => {
    const parsed = JSON.parse(formatReportAsJson(sampleReport));
    expect(parsed.id).toBe(sampleReport.id);
    expect(parsed.title).toBe(sampleReport.title);
    expect(parsed.steps_to_reproduce).toEqual(sampleReport.steps_to_reproduce);
  });

  it('formats CSV and neutralizes formula injection prefixes', () => {
    const formulaReport: BugReport = {
      ...sampleReport,
      title: '=CMD("calc")',
    };
    const csv = formatReportsAsCsv([formulaReport]);
    expect(csv).toContain('"ID","Title","Status"');
    expect(csv).toContain('"\'=CMD(""calc"")"');
  });
});
