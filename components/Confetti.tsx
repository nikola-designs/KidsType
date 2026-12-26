"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { COLORS } from "@/lib/palette";

export type ConfettiHandle = { burst: (x: number, y: number, count: number) => void };
type Bit = { x: number; y: number; vx: number; vy: number; turn: number; spin: number; size: number; shape: number; color: string; life: number };

export const Confetti = forwardRef<ConfettiHandle>(function Confetti(_, handle) {
  const ref = useRef<HTMLCanvasElement>(null);
  const bits = useRef<Bit[]>([]);
  const running = useRef(false);

  useImperativeHandle(handle, () => ({
    burst(x, y, count) {
      const canvas = ref.current;
      const context = canvas?.getContext("2d");
      if (!canvas || !context || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 260 + Math.random() * 760;
        bits.current.push({
          x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 380,
          turn: Math.random() * 6, spin: Math.random() * 12 - 6, size: 9 + Math.random() * 15,
          shape: i % 3, color: COLORS[i % COLORS.length], life: 2.6 + Math.random()
        });
      }
      bits.current = bits.current.slice(-500);
      if (running.current) return;
      running.current = true;
      const density = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = window.innerWidth * density;
      canvas.height = window.innerHeight * density;
      let before = performance.now();
      const frame = (now: number) => {
        const step = Math.min(0.04, (now - before) / 1000);
        before = now;
        context.setTransform(density, 0, 0, density, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
        for (const bit of bits.current) {
          const drag = 1 - 2.1 * step;
          bit.vx *= drag;
          bit.vy = bit.vy * drag + 900 * step;
          bit.x += bit.vx * step;
          bit.y += bit.vy * step;
          bit.turn += bit.spin * step;
          bit.life -= step;
          context.save();
          context.translate(bit.x, bit.y);
          context.rotate(bit.turn);
          context.scale(1, Math.cos(bit.turn * 1.7));
          context.fillStyle = bit.color;
          context.globalAlpha = Math.min(1, Math.max(0, bit.life * 2));
          context.beginPath();
          if (bit.shape === 0) context.arc(0, 0, bit.size / 2, 0, Math.PI * 2);
          else if (bit.shape === 1) context.rect(-bit.size / 2, -bit.size / 3, bit.size, bit.size * 0.66);
          else context.arc(0, 0, bit.size * 0.65, 0, Math.PI);
          context.fill();
          context.restore();
        }
        bits.current = bits.current.filter((bit) => bit.life > 0 && bit.y < window.innerHeight + 40);
        if (bits.current.length) requestAnimationFrame(frame);
        else {
          context.clearRect(0, 0, canvas.width, canvas.height);
          running.current = false;
        }
      };
      requestAnimationFrame(frame);
    }
  }));

  return <canvas aria-hidden className="confetti" ref={ref} />;
});
