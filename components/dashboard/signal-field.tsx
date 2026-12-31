"use client";

import { useEffect, useRef } from "react";

/** Mặt sóng chấm đỏ phía sau panel chính. Vẽ một lần và đứng yên để không gây xao nhãng. */
export function SignalField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.scale(ratio, ratio);
      const rows = 26;
      for (let r = 0; r < rows; r++) {
        const depth = r / (rows - 1);
        const gap = 7 + depth * 9;
        const baseY = h * (0.12 + 0.95 * depth ** 1.5);
        for (let x = (r % 2) * (gap / 2); x < w; x += gap) {
          const wave =
            Math.sin(x * 0.011 + depth * 5) * 16 + Math.sin(x * 0.026 - depth * 7) * 8;
          const crest = (wave + 24) / 48;
          const fade = Math.min(1, Math.max(0, (x / w - 0.3) / 0.6));
          ctx.globalAlpha = fade * (0.12 + 0.75 * crest * depth);
          ctx.fillStyle = crest > 0.78 ? "#ff6b57" : "#d92b16";
          const size = 1 + depth * 1.8;
          ctx.fillRect(x, baseY - wave * (0.4 + depth), size, size);
        }
      }
    };

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full opacity-90 light:opacity-50" />;
}
