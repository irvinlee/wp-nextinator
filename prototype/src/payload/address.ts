/** Accepts any address a page can link to, and refuses those that run code or are missing their start. */
export function checkAddress(value: unknown): true | string {
  if (!value) return true;
  // Browsers ignore control characters and spaces at the start, and read \ as /.
  const address = String(value)
    .replace(/[\p{Cc}]/gu, '')
    .trim()
    .replaceAll('\\', '/');
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(address)?.[1]?.toLowerCase();
  const isAllowed = scheme
    ? ['http', 'https', 'mailto', 'tel'].includes(scheme)
    : !address.startsWith('//') && !/^www\./i.test(address);
  return isAllowed || 'Start with https://, /, #, mailto: or tel:.';
}
