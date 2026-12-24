import { ICONS } from './icons';

export function Icon({ name, className }: { name: string; className: string }) {
  const path = Object.hasOwn(ICONS, name) ? ICONS[name] : undefined;
  if (!path) return null;
  return (
    <svg className={className} viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="3.4" />
    </svg>
  );
}
