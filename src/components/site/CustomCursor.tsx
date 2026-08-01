"use client";

import { useEffect, useRef } from "react";

/**
 * Small round custom cursor that eases toward the mouse position (a bit
 * of lag, same "gravity" feel as the shader glow). Uses
 * mix-blend-mode: difference so it stays visible over both light and
 * dark sections of the page. Grows slightly over links/buttons, and is
 * skipped entirely on touch devices and hidden over text fields so the
 * native caret still works there.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    document.body.classList.add("custom-cursor-active");

    const dot = dotRef.current;
    if (!dot) return;

    let target = [window.innerWidth / 2, window.innerHeight / 2];
    let pos = [...target];
    let rafId = 0;

    function handlePointerMove(e: PointerEvent) {
      target = [e.clientX, e.clientY];
    }

    function handlePointerOver(e: PointerEvent) {
      const el = e.target as HTMLElement;
      if (!dot) return;
      if (el.closest("a, button, .cursor-hover")) {
        dot.style.width = "36px";
        dot.style.height = "36px";
      } else {
        dot.style.width = "22px";
        dot.style.height = "22px";
      }
    }

    function render() {
      pos = [pos[0] + (target[0] - pos[0]) * 0.25, pos[1] + (target[1] - pos[1]) * 0.25];
      if (dot) {
        dot.style.transform = `translate(-50%, -50%) translate(${pos[0]}px, ${pos[1]}px)`;
      }
      rafId = requestAnimationFrame(render);
    }

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerover", handlePointerOver);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerover", handlePointerOver);
      document.body.classList.remove("custom-cursor-active");
    };
  }, []);

  return <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" />;
}
