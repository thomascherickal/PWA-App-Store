import { h } from '../dom.js';

/** "Installable" or "Web app" badge. */
export const pwaBadge = (app) => h('span', { class: `badge ${app.pwa ? 'badge--pwa' : 'badge--web'}`, text: app.pwa ? 'Installable PWA' : 'Web app' });

/** Live status from the scheduled health check; nothing when there is no report yet. */
export function healthBadge(report) {
  if (!report) return null;
  const label = report.ok ? 'Online' : 'Unreachable';
  return h('span', { class: `health health--${report.ok ? 'ok' : 'down'}`, title: `${label}, checked ${report.checked}`, text: label });
}

/** The store's launch day: apps listed at launch are not shown as "New". */
export const LAUNCH = '2026-12-23';

/** "New" when added after launch in the last 30 days, "Updated" when it changed in the last 14. */
export function freshness(app, today = new Date()) {
  const days = (iso) => (today - new Date(`${iso}T00:00:00Z`)) / 86400000;
  const recent = (iso, limit) => days(iso) >= 0 && days(iso) <= limit;
  if (app.added > LAUNCH && recent(app.added, 30)) return h('span', { class: 'badge badge--new', text: 'New' });
  if (recent(app.updated, 14)) return h('span', { class: 'badge badge--updated', text: 'Updated' });
  return null;
}
