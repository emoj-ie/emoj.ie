/**
 * Redraws the emoji on the page in the picked style. The characters stay
 * where they are, so copying, searching and screen readers are unchanged:
 * the picture is laid over them (see [data-pic] in app.css). Pictures are
 * fetched as they come near the screen, and an emoji the style lacks keeps
 * the device's own.
 */
import { styleSrc, type StyleKey } from '#lib/data/styles';
import { pictureSrc } from '#lib/data/tiles';

const SELECTOR = '.e, .c, img[src^="/assets/emoji/"]';

/** `1F98A` from the address of its picture. */
const hexIn = (src: string) => src.slice(src.lastIndexOf('/') + 1, -4);
/** Whether this is the picture the page is built with, not a picked style. */
const isPlain = (src: string) => src === pictureSrc(hexIn(src));

const bare = (hex: string) => hex.replace(/-FE0F/g, '');

/** The name a character's picture is filed under, without its FE0F. */
export const keyOf = (text: string) =>
  bare(
    [...text].map((c) => c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')).join('-')
  );

let style: StyleKey | '' = '';
let files = new Map<string, string>();
const lists = new Map<StyleKey, Map<string, string>>();
const wanted = new WeakMap<Element, string>();
const fetched = new Map<string, Promise<boolean>>();

async function listFor(key: StyleKey) {
  const known = lists.get(key);
  if (known) return known;
  const response = await fetch(`/styles/${key}.json`);
  if (!response.ok) throw new Error(`No list for ${key}`);
  const list = new Map(((await response.json()) as string[]).map((hex) => [bare(hex), hex]));
  lists.set(key, list);
  return list;
}

function loads(src: string) {
  let result = fetched.get(src);
  if (!result) {
    result = new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(true);
      image.onerror = () => {
        fetched.delete(src);
        resolve(false);
      };
      image.src = src;
    });
    fetched.set(src, result);
  }
  return result;
}

const near = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      const src = wanted.get(target);
      if (!src) continue;
      loads(src).then((ok) => {
        if (wanted.get(target) !== src) return;
        if (target instanceof HTMLImageElement) {
          if (ok) {
            target.dataset.was ??= target.getAttribute('src')!;
            target.src = src;
          }
        } else if (ok) {
          (target as HTMLElement).style.setProperty('--pic', `url("${src}")`);
          (target as HTMLElement).dataset.pic = '';
        } else (target as HTMLElement).dataset.own = '';
      });
    }
  },
  { rootMargin: '600px' }
);

function clear(el: HTMLElement) {
  near.unobserve(el);
  wanted.delete(el);
  delete el.dataset.pic;
  delete el.dataset.own;
  el.style.removeProperty('--pic');
}

function draw(el: HTMLElement) {
  if (el.closest('[data-keep]')) return;
  if (el instanceof HTMLImageElement) {
    const now = el.getAttribute('src')!;
    // The page itself moved on to another emoji: forget the last one.
    if (isPlain(now)) delete el.dataset.was;
    const from = el.dataset.was ?? now;
    if (!isPlain(from)) return;
    const file = files.get(bare(hexIn(from)));
    const src = style && file ? styleSrc(style, file) : from;
    if (src === now) return void wanted.delete(el);
    if (src === from) {
      wanted.delete(el);
      el.src = from;
      delete el.dataset.was;
      return;
    }
    wanted.set(el, src);
    near.unobserve(el);
    near.observe(el);
    return;
  }
  if (el.childElementCount) {
    // A group of emoji: each one is drawn by itself.
    for (const child of el.children)
      if (child instanceof HTMLElement && child.matches('span:not(.e)')) draw(child);
    return;
  }
  const file = files.get(keyOf(el.textContent!.trim()));
  const src = style && file ? styleSrc(style, file) : '';
  if (src && wanted.get(el) === src) return;
  clear(el);
  if (!style) return;
  if (!src) return void (el.dataset.own = '');
  wanted.set(el, src);
  near.observe(el);
}

function drawAll(root: Element) {
  if (root.matches(SELECTOR)) draw(root as HTMLElement);
  for (const el of root.querySelectorAll<HTMLElement>(SELECTOR)) draw(el);
}

const changes = new MutationObserver((records) => {
  const seen = new Set<Element>();
  for (const { type, target, addedNodes } of records) {
    if (type === 'childList')
      for (const node of addedNodes) if (node instanceof Element) seen.add(node);
    const el = target instanceof Element ? target : target.parentElement;
    const own = el?.closest('.e, .c, img');
    if (own) seen.add(own);
  }
  for (const el of seen) if (el.isConnected) drawAll(el);
});

export async function paint(next: StyleKey | ''): Promise<void> {
  style = next;
  const list = next ? await listFor(next) : new Map<string, string>();
  // Another style was picked while this list was on its way.
  if (style !== next) return;
  files = list;
  changes.disconnect();
  drawAll(document.body);
  if (next)
    changes.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributeFilter: ['src'],
    });
}
