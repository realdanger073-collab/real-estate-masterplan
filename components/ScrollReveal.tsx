"use client";

import { useEffect } from "react";

const candidates = "h1, h2, h3, h4, p, figure, picture, img, article, dl > div, .awaed-photo-story, .awaed-quick-link, .awaed-gallery-thumb, [data-scroll-reveal]";
const protectedContent = "header, nav, form, dialog, [role='dialog'], .fixed, .sticky, #project-plan, .awaed-map-workspace, .awaed-photo-hero, .property-sheet";
const excluded = `${protectedContent}, [aria-hidden='true'], [hidden], .sr-only`;

function canReveal(element: HTMLElement) {
  return !element.closest(excluded) && !element.querySelector(`${protectedContent}, video`);
}

export function ScrollReveal() {
  useEffect(() => {
    const wrapper = document.querySelector<HTMLElement>(".awaed-public");
    if (!wrapper || !("IntersectionObserver" in window) || !Element.prototype.animate) return;
    const scope: HTMLElement = wrapper;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seen = new WeakSet<HTMLElement>();
    const initiallyObserved = new WeakSet<HTMLElement>();
    const pending = new Set<HTMLElement>();
    const running = new Map<HTMLElement, Animation>();
    let changes: MutationObserver | undefined;

    const observer = new IntersectionObserver(entries => {
      const steps = new Map<Element | null, number>();
      for (const entry of entries) {
        const element = entry.target as HTMLElement;
        const initial = initiallyObserved.delete(element);
        if (!entry.isIntersecting || !pending.delete(element)) continue;

        observer.unobserve(element);
        seen.add(element);
        if (initial || motion.matches || element.contains(document.activeElement)) continue;

        const parent = element.parentElement;
        const step = steps.get(parent) ?? 0;
        steps.set(parent, step + 1);
        const animation = element.animate(
          [{ opacity: 0, translate: "0 24px" }, { opacity: 1, translate: "0 0" }],
          { duration: 900, delay: Math.min(step, 3) * 75, easing: "cubic-bezier(.22,.61,.36,1)", fill: "backwards" },
        );
        running.set(element, animation);
        const release = () => running.delete(element);
        void animation.finished.then(release, release);
      }
    });

    function register(element: Element, initial: boolean) {
      if (!(element instanceof HTMLElement) || !element.closest("main") || seen.has(element)
        || pending.has(element) || !canReveal(element)) return;

      // Cards and figures reveal as a unit. Their text and media do not animate again.
      const parent = element.parentElement?.closest<HTMLElement>(candidates);
      if (parent && canReveal(parent)) return;

      if (initial) initiallyObserved.add(element);
      pending.add(element);
      observer.observe(element);
    }

    function scan(node: Element, initial: boolean) {
      if (node.closest(excluded)) return;
      if (node.matches(candidates)) register(node, initial);
      node.querySelectorAll(candidates).forEach(element => register(element, initial));
    }

    function focus(event: FocusEvent) {
      for (const [element, animation] of running) {
        if (event.target instanceof Node && element.contains(event.target)) animation.cancel();
      }
    }

    function stop() {
      changes?.disconnect();
      observer.disconnect();
      pending.clear();
      running.forEach(animation => animation.cancel());
      running.clear();
    }

    function configure() {
      stop();
      if (motion.matches) return;
      scope.querySelectorAll("main").forEach(main => scan(main, true));
      changes = new MutationObserver(records => {
        for (const element of pending) {
          if (scope.contains(element)) continue;
          observer.unobserve(element);
          pending.delete(element);
          initiallyObserved.delete(element);
        }
        for (const [element, animation] of running) {
          if (!scope.contains(element)) { animation.cancel(); running.delete(element); }
        }
        for (const record of records) {
          for (const node of record.addedNodes) {
            if (node instanceof Element && scope.contains(node)) scan(node, false);
          }
        }
      });
      changes.observe(scope, { subtree: true, childList: true });
    }

    configure();
    scope.addEventListener("focusin", focus);
    motion.addEventListener("change", configure);
    return () => {
      stop();
      scope.removeEventListener("focusin", focus);
      motion.removeEventListener("change", configure);
    };
  }, []);

  return null;
}
