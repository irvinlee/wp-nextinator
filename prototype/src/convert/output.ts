import type { ConvertedSite } from './convert.ts';
import { fontsToCss } from './fonts.ts';
import { reportToMarkdown, type WidgetCount } from './report.ts';

/** The files to write, by their path in `src/generated/`. Drafts only appear in the report. */
export function generatedFiles(sites: ConvertedSite[]): Record<string, string> {
  const fonts = new Set(sites.flatMap((site) => [...site.fonts]));
  return {
    'pages.json': `${JSON.stringify(
      sites.flatMap((site) => site.pages),
      null,
      2,
    )}\n`,
    'theme.css': sites.map((site) => site.themeCss).join('\n'),
    'fonts.css': fontsToCss(fonts),
    'not-converted.md': reportToMarkdown(
      sites.flatMap((site) => site.report),
      addUp(sites.flatMap((site) => site.widgets)),
    ),
  };
}

function addUp(widgets: WidgetCount[]): WidgetCount[] {
  const totals = new Map<string, WidgetCount>();
  for (const widget of widgets) {
    const key = `${widget.format} ${widget.type} ${widget.converted}`;
    totals.set(key, { ...widget, count: widget.count + (totals.get(key)?.count ?? 0) });
  }
  return [...totals].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, total]) => total);
}
