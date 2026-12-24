export type ReportKind =
  'widget' | 'default' | 'shortcode' | 'setting' | 'html' | 'link' | 'image' | 'icon' | 'font' | 'page';

export type ReportEntry = { site: string; page: string; element: string; kind: ReportKind; detail: string };

export type WidgetCount = { type: string; format: 'older' | 'newer'; converted: boolean; count: number };

const HEADINGS: Record<ReportKind, string> = {
  widget: 'Widgets without a component, kept as HTML',
  default: "Texts nobody changed, shown with Elementor's English default",
  shortcode: 'Shortcodes, or other words in square brackets, shown as plain text',
  setting: 'Settings that were not converted',
  html: 'Parts removed from HTML for safety',
  link: 'Links that were removed or point to a page that was not generated',
  image: 'Images that were not found',
  icon: 'Icons without a drawing',
  font: 'Fonts that are not available',
  page: 'Pages that were not generated',
};

export function reportToMarkdown(entries: ReportEntry[], widgets: WidgetCount[]): string {
  const lines = ['# Not converted', '', 'Written by `pnpm generate`.', ''];
  for (const [kind, heading] of Object.entries(HEADINGS)) {
    const found = entries.filter((entry) => entry.kind === kind);
    lines.push(`## ${heading}`, '');
    if (found.length === 0) lines.push('None.');
    for (const { site, page, element, detail } of found) {
      const place = [page && `${site} / ${page}`, !page && site].filter(Boolean).join('');
      lines.push(`- **${place}**${element ? `, element ${code(element)}` : ''}: ${detail}`);
    }
    lines.push('');
  }
  lines.push('## Element types found', '', '| Type | Format | Count | Status |', '| --- | --- | --- | --- |');
  for (const { type, format, converted, count } of widgets) {
    lines.push(`| ${type} | ${format} | ${count} | ${converted ? 'Component' : 'Kept as HTML'} |`);
  }
  return `${lines.join('\n')}\n`;
}

/** Inline code that stays on one line and can't end early. */
export function code(value: unknown): string {
  const raw = (typeof value === 'string' ? value : JSON.stringify(value)).replace(/\s+/g, ' ');
  if (!raw.includes('`')) return `\`${raw}\``;
  const longestRun = Math.max(...(raw.match(/`+/g) ?? []).map((run) => run.length));
  const fence = '`'.repeat(longestRun + 1);
  return `${fence} ${raw} ${fence}`;
}
