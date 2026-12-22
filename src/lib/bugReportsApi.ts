import { supabase } from './supabase';
import type { BugReport, BugReportInput } from '../types/bugReport';

const TABLE = 'bug_reports';
const BUCKET = 'bug-screenshots';

function requireClient() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    );
  }
  return supabase;
}

export async function listBugReports(): Promise<BugReport[]> {
  const client = requireClient();
  const { data, error } = await client
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as BugReport[];
}

export async function getBugReport(id: string): Promise<BugReport | null> {
  const client = requireClient();
  const { data, error } = await client
    .from(TABLE)
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return (data as BugReport | null) ?? null;
}

export async function createBugReport(
  userId: string,
  input: BugReportInput,
): Promise<BugReport> {
  const client = requireClient();
  const payload = {
    user_id: userId,
    title: input.title.trim(),
    description: input.description.trim(),
    steps_to_reproduce: input.steps_to_reproduce
      .map((s) => s.trim())
      .filter(Boolean),
    expected_result: input.expected_result.trim(),
    actual_result: input.actual_result.trim(),
    severity: input.severity,
    priority: input.priority,
    environment: input.environment,
    browser: input.browser.trim(),
    operating_system: input.operating_system.trim(),
    page_url: input.page_url.trim(),
    screenshot_path: input.screenshot_path ?? null,
    status: input.status ?? 'Open',
  };

  const { data, error } = await client
    .from(TABLE)
    .insert(payload)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as BugReport;
}

export async function updateBugReport(
  id: string,
  input: BugReportInput,
): Promise<BugReport> {
  const client = requireClient();
  const payload = {
    title: input.title.trim(),
    description: input.description.trim(),
    steps_to_reproduce: input.steps_to_reproduce
      .map((s) => s.trim())
      .filter(Boolean),
    expected_result: input.expected_result.trim(),
    actual_result: input.actual_result.trim(),
    severity: input.severity,
    priority: input.priority,
    environment: input.environment,
    browser: input.browser.trim(),
    operating_system: input.operating_system.trim(),
    page_url: input.page_url.trim(),
    screenshot_path: input.screenshot_path ?? null,
    status: input.status ?? 'Open',
  };

  const { data, error } = await client
    .from(TABLE)
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as BugReport;
}

export async function deleteBugReport(report: BugReport): Promise<void> {
  const client = requireClient();
  if (report.screenshot_path) {
    await client.storage.from(BUCKET).remove([report.screenshot_path]);
  }
  const { error } = await client.from(TABLE).delete().eq('id', report.id);
  if (error) throw new Error(error.message);
}

export async function uploadScreenshot(
  userId: string,
  file: File,
): Promise<string> {
  const client = requireClient();
  const ext = file.name.split('.').pop()?.toLowerCase() || 'png';
  const safeExt = ['png', 'jpg', 'jpeg', 'webp'].includes(ext) ? ext : 'png';
  const path = `${userId}/${crypto.randomUUID()}.${safeExt}`;

  const { error } = await client.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) throw new Error(error.message);
  return path;
}

export async function getScreenshotSignedUrl(
  path: string,
): Promise<string | null> {
  const client = requireClient();
  const { data, error } = await client.storage
    .from(BUCKET)
    .createSignedUrl(path, 3600);
  if (error) return null;
  return data.signedUrl;
}
