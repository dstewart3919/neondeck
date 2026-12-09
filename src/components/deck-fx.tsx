import { useEffect, useRef } from "react";

export function DeckFx() {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const trail = svg.querySelector<SVGPolylineElement>("[data-trail]");
    const bits = svg.querySelector<SVGGElement>("[data-bits]");
    const rings = svg.querySelector<SVGGElement>("[data-rings]");
    if (!trail || !bits || !rings) return;

    type Dot = { x: number; y: number; life: number };
    type Bit = { x: number; y: number; vx: number; vy: number; life: number; color: string };
    type Ring = { x: number; y: number; r: number; life: number; color: string };
    const points: Dot[] = [];
    const sparks: Bit[] = [];
    const waves: Ring[] = [];
    let drawing = !coarse;
    let raf = 0;
    let running = false;

    const colors = () => {
      const style = getComputedStyle(document.documentElement);
      return {
        primary: style.getPropertyValue("--c-primary").trim() || "#ff2ea6",
        accent: style.getPropertyValue("--c-accent").trim() || "#3dfff3",
      };
    };

    const loop = () => {
      if (!reduce) {
        trail.setAttribute("points", points.map((dot) => `${dot.x},${dot.y}`).join(" "));
        const { primary, accent } = colors();
        trail.setAttribute("stroke", primary);
        bits.replaceChildren(
          ...points.map((dot) => {
            const mark = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            mark.setAttribute("x", String(dot.x - 2));
            mark.setAttribute("y", String(dot.y - 2));
            mark.setAttribute("width", "4");
            mark.setAttribute("height", "4");
            mark.setAttribute("fill", accent);
            mark.setAttribute("opacity", String(Math.max(dot.life, 0)));
            return mark;
          }),
          ...sparks.map((spark) => {
            const mark = document.createElementNS("http://www.w3.org/2000/svg", "rect");
            mark.setAttribute("x", String(spark.x - 3));
            mark.setAttribute("y", String(spark.y - 3));
            mark.setAttribute("width", "6");
            mark.setAttribute("height", "6");
            mark.setAttribute("fill", "none");
            mark.setAttribute("stroke", spark.color);
            mark.setAttribute("opacity", String(Math.max(spark.life, 0)));
            return mark;
          }),
        );
      }
      rings.replaceChildren(
        ...waves.map((wave) => {
          const mark = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          mark.setAttribute("cx", String(wave.x));
          mark.setAttribute("cy", String(wave.y));
          mark.setAttribute("r", String(wave.r));
          mark.setAttribute("fill", "none");
          mark.setAttribute("stroke", wave.color);
          mark.setAttribute("stroke-width", "2");
          mark.setAttribute("opacity", String(Math.max(wave.life, 0)));
          return mark;
        }),
      );
      for (const dot of points) dot.life -= 0.045;
      while (points.length > 0 && points[0].life <= 0) points.shift();
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        spark.x += spark.vx;
        spark.y += spark.vy;
        spark.vx *= 0.98;
        spark.vy *= 0.98;
        spark.life -= 0.03;
        if (spark.life <= 0) sparks.splice(i, 1);
      }
      for (let i = waves.length - 1; i >= 0; i -= 1) {
        const wave = waves[i];
        wave.r += 5;
        wave.life -= 0.045;
        if (wave.life <= 0) waves.splice(i, 1);
      }
      if (points.length === 0 && sparks.length === 0 && waves.length === 0) {
        running = false;
        trail.setAttribute("points", "");
        bits.replaceChildren();
        rings.replaceChildren();
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const kick = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      if (reduce || (coarse && !drawing)) return;
      points.push({ x: event.clientX, y: event.clientY, life: 1 });
      if (points.length > 22) points.shift();
      kick();
    };
    const onDown = (event: PointerEvent) => {
      drawing = true;
      const { primary, accent } = colors();
      waves.push({ x: event.clientX, y: event.clientY, r: 8, life: 1, color: primary });
      const count = reduce ? 6 : 12;
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 1.4 + (i % 3) * 0.7;
        sparks.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color: i % 2 === 0 ? primary : accent,
        });
      }
      kick();
    };
    const onUp = () => {
      drawing = !coarse;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <>
      <div className="edge-wash" aria-hidden="true" />
      <div className="edge-glow" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />
      <svg ref={svgRef} className="pointer-fx" aria-hidden="true">
        <polyline data-trail fill="none" strokeWidth="2" strokeLinecap="round" />
        <g data-bits />
        <g data-rings />
      </svg>
    </>
  );
}
