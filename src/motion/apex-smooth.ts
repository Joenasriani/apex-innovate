/**
 * Smooth scrolling for Contact, Privacy and Terms (the homepage has its own motion layer).
 *
 * Lenis only, no animation library. Reduced-motion visitors keep native scrolling.
 * Links to homepage sections ("/#company" etc.) are handed to the homepage, which glides to the
 * section after arrival (see APEX_GLIDE_KEY in apex-motion.ts), so there is no instant anchor jump.
 * Built to public/apex-smooth.js by `npm run build:smooth`.
 */
import Lenis from "lenis";

const APEX_GLIDE_KEY = "apex:glide";
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!reduced) {
  const lenis = new Lenis({
    lerp: 0.095,
    prevent: (node: HTMLElement) => !!node.closest?.("#apex-desk, textarea, select"),
  });
  const raf = (time: number) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = (event.target as Element | null)?.closest?.("a");
  const href = link?.getAttribute("href");
  if (!link || !href || !href.startsWith("/#") || link.target === "_blank") return;
  try {
    sessionStorage.setItem(APEX_GLIDE_KEY, href.slice(1));
  } catch {
    return; // storage unavailable: let the browser follow the link normally
  }
  // Capture phase and stopPropagation so the framework's own link handler does not also navigate.
  event.preventDefault();
  event.stopPropagation();
  location.assign("/");
}, true);
