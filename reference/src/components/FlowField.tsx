import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import type { Theme } from "../hooks/useTheme";

type Particle = { x: number; y: number; px: number; py: number; speed: number; band: number };

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function FlowField({ theme }: { theme: Theme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(!document.hidden);
  const running = !reducedMotion && !paused && inView && pageVisible;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.02 });
    observer.observe(canvas);
    const visibility = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const context = canvas.getContext("2d", { alpha: true })!;
    const random = seededRandom(8401);
    let width = 0;
    let height = 0;
    let frameId = 0;
    let previousTime = 0;
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let particles: Particle[] = [];

    const reset = () => {
      const bounds = canvas.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(190, Math.max(90, Math.floor(width / 8)));
      particles = Array.from({ length: count }, (_, index) => {
        const x = random() * width;
        const y = random() * height;
        return { x, y, px: x, py: y, speed: .35 + random() * .8, band: index % 5 };
      });
    };

    const draw = (animate: boolean) => {
      context.clearRect(0, 0, width, height);
      const lineColor = getComputedStyle(canvas).getPropertyValue("--canvas-line").trim();
      const accent = getComputedStyle(canvas).getPropertyValue("--accent").trim();
      context.lineCap = "round";
      for (const particle of particles) {
        particle.px = particle.x;
        particle.py = particle.y;
        if (animate) {
          const angle = Math.sin(particle.y * .006 + particle.x * .0017) * 1.5 + Math.cos(particle.x * .005) * .8;
          const dx = particle.x - width * .68;
          const dy = particle.y - height * .48;
          const vortex = Math.atan2(dy, dx) + Math.PI / 2;
          particle.x += (Math.cos(angle) * .75 + Math.cos(vortex) * .33) * particle.speed + pointerX * particle.speed * .65;
          particle.y += (Math.sin(angle) * .5 + Math.sin(vortex) * .23) * particle.speed + pointerY * particle.speed * .4;
          if (particle.x > width + 25) particle.x = -25;
          if (particle.x < -25) particle.x = width + 25;
          if (particle.y > height + 25) particle.y = -25;
          if (particle.y < -25) particle.y = height + 25;
        }
        context.beginPath();
        context.moveTo(particle.px, particle.py);
        context.lineTo(particle.x + Math.cos(particle.band) * (animate ? 7 : 11), particle.y + Math.sin(particle.band) * 3);
        context.strokeStyle = particle.band === 0 ? accent : lineColor;
        context.globalAlpha = particle.band === 0 ? .75 : .23 + particle.band * .07;
        context.lineWidth = particle.band === 0 ? 1.35 : .75;
        context.stroke();
      }
      context.globalAlpha = 1;
      canvas.dataset.rafActive = String(animate);
    };

    const tick = (time: number) => {
      if (!running) return;
      if (time - previousTime > 10) {
        pointerX += (targetX - pointerX) * .045;
        pointerY += (targetY - pointerY) * .045;
        draw(true);
        previousTime = time;
      }
      frameId = requestAnimationFrame(tick);
    };
    const pointer = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) return;
      targetX = ((event.clientX - bounds.left) / bounds.width - .5) * 1.2;
      targetY = ((event.clientY - bounds.top) / bounds.height - .5) * .8;
    };
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frameId);
      reset();
      draw(false);
      if (running) frameId = requestAnimationFrame(tick);
    });
    reset();
    draw(false);
    resize.observe(canvas);
    window.addEventListener("pointermove", pointer, { passive: true });
    if (running) frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
      resize.disconnect();
      window.removeEventListener("pointermove", pointer);
    };
  }, [running, theme]);

  return (
    <>
      <canvas ref={canvasRef} className="flow-canvas" aria-hidden="true" data-reduced-motion={reducedMotion} />
      <div className="motion-control">
        <span className={`motion-dot ${running ? "is-running" : ""}`} aria-hidden="true" />
        <button type="button" onClick={() => setPaused((value) => !value)} disabled={reducedMotion} aria-pressed={paused || reducedMotion}>
          {reducedMotion ? "静态流场 · 减少动态" : paused ? "继续流场" : "暂停流场"}
        </button>
      </div>
    </>
  );
}
