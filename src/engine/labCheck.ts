import type { LabCheck } from '@/content/labExercises';

/**
 * The preview is an iframe with sandbox="allow-same-origin" and NO allow-scripts: the learner's markup is rendered
 * but no script, inline handler or form ever runs, so the parent can read the rendered DOM and computed styles to
 * check the task. The page CSP (img-src 'self' data:) also keeps the preview from loading anything remote.
 */
export const LAB_SANDBOX = 'allow-same-origin';

export function buildLabDocument(html: string, css: string): string {
  return `<!doctype html><html lang="id"><head><meta charset="utf-8"><style>body{font-family:system-ui,sans-serif;margin:12px;color:#000}${css}</style></head><body>${html}</body></html>`;
}

export interface LabCheckResult {
  ok: boolean;
  message: string;
}

const px = (value: string) => Number.parseFloat(value) || 0;
const SHORTHAND: Record<string, string> = { 'border-top-left-radius': 'border-radius' };

export function runLabChecks(doc: Document, checks: LabCheck[]): LabCheckResult[] {
  const view = doc.defaultView;
  return checks.map((check) => {
    const nodes = [...doc.querySelectorAll(check.selector)];
    if (check.kind === 'exists') return { ok: nodes.length >= (check.min ?? 1), message: check.message };
    if (check.kind === 'text') {
      return { ok: nodes.some((n) => (n.textContent ?? '').includes(check.includes)), message: check.message };
    }
    if (!view || nodes.length === 0) return { ok: false, message: check.message };
    const style = view.getComputedStyle(nodes[0]);
    // Some engines only report the shorthand for corners; its first value is the top-left corner.
    const value = (style.getPropertyValue(check.prop) || style.getPropertyValue(SHORTHAND[check.prop] ?? '')).trim();
    let ok = false;
    if (check.test === 'equals') ok = value === String(check.value);
    else if (check.test === 'min-px') ok = px(value) >= Number(check.value ?? 0);
    else ok = value !== '' && value !== String(check.value);
    return { ok, message: check.message };
  });
}

// Per-profile progress lives in its own key, outside the main store: the saved profile format does not change.
const keyOf = (profileId: string) => `petualang-web-lab:${profileId}`;

export function loadLabDone(profileId: string): Set<string> {
  try {
    const raw = localStorage.getItem(keyOf(profileId));
    const ids = raw ? (JSON.parse(raw) as unknown) : [];
    return new Set(Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export function saveLabDone(profileId: string, done: Set<string>): void {
  try {
    localStorage.setItem(keyOf(profileId), JSON.stringify([...done]));
  } catch {
    // Storage full or blocked: the exercise still works, only the tick is not remembered.
  }
}

export function clearLab(profileId: string): void {
  try {
    localStorage.removeItem(keyOf(profileId));
  } catch {
    // Nothing to clear.
  }
}
