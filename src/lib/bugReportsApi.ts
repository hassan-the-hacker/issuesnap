import { supabase } from './supabase';
import type { BugReport, BugReportInput } from '../types/bugReport';

const TABLE = 'bug_reports';
const BUCKET = 'bug-screenshots';
export const MAX_SCREENSHOTS = 5;

export function parseScreenshotPaths(raw: string | null | undefined): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (item): item is string => typeof item === 'string' && item.length > 0,
        );
      }
    } catch {
      // Fall through to treat as a single path
    }
  }
  return [trimmed];
}

export function serializeScreenshotPaths(paths: string[]): string | null {
  const clean = paths.map((p) => p.trim()).filter(Boolean);
  if (clean.length === 0) return null;
  if (clean.length === 1) return clean[0];
  return JSON.stringify(clean);
}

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
  const paths = parseScreenshotPaths(report.screenshot_path);
  if (paths.length > 0) {
    await client.storage.from(BUCKET).remove(paths);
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

export async function getScreenshotSignedUrls(
  paths: string[],
): Promise<string[]> {
  if (paths.length === 0) return [];
  const results = await Promise.all(paths.map((p) => getScreenshotSignedUrl(p)));
  return results.filter((url): url is string => Boolean(url));
}
