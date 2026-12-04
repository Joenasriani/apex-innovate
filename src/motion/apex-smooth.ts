/**
 * Smooth scrolling and navigation for Contact, Privacy and Terms (the homepage has its own motion layer).
 *
 * Navigation rules, so every link behaves the same way on every page:
 *  - A link to the page you are on scrolls smoothly back to the top (or to its #section).
 *  - A link to a homepage section ("/#company" etc.) hands the target to the homepage, which glides
 *    to it after arrival (APEX_GLIDE_KEY in apex-motion.ts), so there is no instant anchor jump.
 *  - Any other internal page loads as a real page: it always opens at the top, gets the crossfade,
 *    and starts with a fresh scroll engine. (In-app routing kept the old scroll position, which
 *    dropped visitors into the middle of the next page.)
 * Reduced-motion visitors keep native scrolling. Built to public/apex-smooth.js by `npm run build:smooth`.
 */
import Lenis from "lenis";

const APEX_GLIDE_KEY = "apex:glide";
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const headerOffset = () => (document.querySelector<HTMLElement>(".apx-header")?.offsetHeight ?? 88) + 16;

let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({
    lerp: 0.095,
    prevent: (node: HTMLElement) => !!node.closest?.("#apex-desk, textarea, select"),
  });
  const raf = (time: number) => {
    lenis?.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

const scrollToTarget = (target: HTMLElement | 0) => {
  if (lenis) lenis.scrollTo(target, { offset: target === 0 ? 0 : -headerOffset(), duration: 1.1 });
  else if (target === 0) window.scrollTo(0, 0);
  else window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - headerOffset());
};

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest?.("a");
  if (!link || !link.getAttribute("href") || link.target === "_blank" || link.hasAttribute("download")) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin) return; // email, WhatsApp, external sites: leave to the browser

  // Capture phase + stopPropagation: the framework's own link handler must not also navigate.
  const take = () => {
    event.preventDefault();
    event.stopPropagation();
  };
  const samePage = url.pathname.replace(/\/$/, "") === location.pathname.replace(/\/$/, "") && url.search === location.search;

  if (samePage) {
    take();
    const el = url.hash ? document.querySelector<HTMLElement>(url.hash) : null;
    scrollToTarget(el ?? 0);
    return;
  }
  if (url.pathname === "/" && url.hash) {
    try {
      sessionStorage.setItem(APEX_GLIDE_KEY, url.hash);
    } catch {
      return; // storage unavailable: let the browser follow the link normally
    }
    take();
    location.assign("/");
    return;
  }
  take();
  location.assign(url.href);
}, true);
