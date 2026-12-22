export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';
export type Priority = 'Urgent' | 'High' | 'Normal' | 'Low';
export type Environment = 'Website' | 'Web app' | 'Other';
export type ReportStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export const SEVERITIES: Severity[] = ['Critical', 'High', 'Medium', 'Low'];
export const PRIORITIES: Priority[] = ['Urgent', 'High', 'Normal', 'Low'];
export const ENVIRONMENTS: Environment[] = ['Website', 'Web app', 'Other'];
export const REPORT_STATUSES: ReportStatus[] = [
  'Open',
  'In Progress',
  'Resolved',
  'Closed',
];

export interface BugReport {
  id: string;
  user_id: string;
  title: string;
  description: string;
  steps_to_reproduce: string[];
  expected_result: string;
  actual_result: string;
  severity: Severity;
  priority: Priority;
  environment: Environment;
  browser: string;
  operating_system: string;
  page_url: string;
  screenshot_path: string | null;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
}

export interface BugReportInput {
  title: string;
  description: string;
  steps_to_reproduce: string[];
  expected_result: string;
  actual_result: string;
  severity: Severity;
  priority: Priority;
  environment: Environment;
  browser: string;
  operating_system: string;
  page_url: string;
  status?: ReportStatus;
  screenshot_path?: string | null;
}
