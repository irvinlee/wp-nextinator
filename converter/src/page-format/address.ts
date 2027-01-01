/**
 * Where a link leads or a file is. Readers write the same forms in `href`, in
 * `src`, in CSS and inside HTML:
 *
 * - `wp:page/12`, `wp:media/5` or another item of the package, also with
 *   `?query` and `#anchor`
 * - `wp:asset/saved/assets/3.woff2`, a file that only saved pages use
 * - `/2026/02/`, an address on the site that no item has
 * - `#anchor`, or a full address such as `https://example.com/`
 */
export type Address = string;

const LINKED_ITEM = /^wp:(post|page|category|tag|author|media)\/[1-9]\d*(\?[^\s#]*)?(#\S*)?$/;
const FILE = /^wp:(media\/[1-9]\d*|asset\/saved\/assets\/[1-9]\d*(-[a-z0-9]+)*(\.[a-z0-9]+)?)$/;
const MENU = /^wp:(menu|navigation)\/[1-9]\d*$/;
const WEB = /^https?:\/\/[^\s/\\]\S*$/;
const CONTACT = /^(mailto|tel|sms):\S+$/;
const ON_THIS_SITE = /^(\/(?![/\\])|#|\?)\S*$/;

export function isLinkAddress(address: string): boolean {
  return [LINKED_ITEM, FILE, WEB, CONTACT, ON_THIS_SITE].some((form) => form.test(address));
}

export function isFileAddress(address: string): boolean {
  return FILE.test(address) || WEB.test(address);
}

export function isMenuAddress(address: string): boolean {
  return MENU.test(address);
}
