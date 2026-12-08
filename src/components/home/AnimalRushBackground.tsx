"use client";

import { useEffect, useRef } from "react";

type AnimalKind = "antelope" | "zebra" | "elephant" | "giraffe" | "cat" | "boar";

type Runner = {
  kind: AnimalKind;
  x: number;
  y: number;
  scale: number;
  speed: number;
  direction: 1 | -1;
  phase: number;
  frequency: number;
  opacity: number;
};

const KINDS: AnimalKind[] = ["antelope", "zebra", "elephant", "giraffe", "cat", "boar"];

function seeded(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function drawRunner(ctx: CanvasRenderingContext2D, animal: Runner, time: number) {
  const stride = Math.sin(time * animal.frequency + animal.phase);
  const kick = Math.cos(time * animal.frequency + animal.phase);
  const bob = Math.sin(time * animal.frequency * 2 + animal.phase) * 1.6;
  const unit = animal.scale;

  ctx.save();
  ctx.translate(animal.x, animal.y + bob * unit);
  ctx.scale(unit * animal.direction, unit);
  ctx.globalAlpha = animal.opacity;
  ctx.fillStyle = "#d4d8d4";
  ctx.strokeStyle = "#d4d8d4";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Body silhouette, adjusted subtly to keep the herd from feeling duplicated.
  const bodyLength = animal.kind === "elephant" ? 39 : animal.kind === "giraffe" ? 34 : 32;
  const bodyHeight = animal.kind === "elephant" ? 16 : animal.kind === "boar" ? 12 : 11;
  ctx.beginPath();
  ctx.ellipse(43, -23, bodyLength, bodyHeight, -0.03, 0, Math.PI * 2);
  ctx.fill();

  const leg = (hipX: number, phaseOffset: number, front: boolean) => {
    const swing = Math.sin(time * animal.frequency + animal.phase + phaseOffset);
    const bend = Math.cos(time * animal.frequency + animal.phase + phaseOffset);
    const hipY = front ? -22 : -20;
    const upper = 13 + swing * 6;
    const lower = 13 + bend * 4;
    const kneeX = hipX + Math.sin(swing * 0.85 + (front ? 0.45 : -0.25)) * upper;
    const kneeY = hipY + upper * 0.72;
    const footX = kneeX + Math.sin(-swing * 1.1 + bend * 0.25) * lower;
    const footY = Math.max(-1, kneeY + lower * 0.72);
    ctx.lineWidth = animal.kind === "elephant" ? 5.2 : 3.4;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();
    ctx.lineWidth = animal.kind === "elephant" ? 6 : 3.8;
    ctx.beginPath();
    ctx.moveTo(footX - 2, footY);
    ctx.lineTo(footX + 2.5, footY);
    ctx.stroke();
  };

  // Far legs are drawn first so the torso keeps a clean silhouette.
  leg(21, Math.PI, false);
  leg(62, Math.PI, true);
  leg(18, 0, false);
  leg(59, 0, true);

  if (animal.kind === "elephant") {
    ctx.beginPath();
    ctx.ellipse(68, -25, 11, 12, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(72, -36, 7, 6, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(77, -32);
    ctx.bezierCurveTo(88, -28, 81, -17, 89, -13 + stride * 2);
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(68, -35);
    ctx.quadraticCurveTo(61, -47, 56, -35);
    ctx.fill();
  } else if (animal.kind === "giraffe") {
    ctx.beginPath();
    ctx.moveTo(61, -27);
    ctx.lineTo(70, -50);
    ctx.lineTo(77, -50);
    ctx.lineTo(73, -25);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(79, -51, 7, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(79, -55);
    ctx.lineTo(78, -61);
    ctx.moveTo(83, -55);
    ctx.lineTo(85, -60);
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    const headX = animal.kind === "boar" ? 77 : 74;
    const headY = animal.kind === "boar" ? -31 : -34;
    ctx.beginPath();
    ctx.moveTo(59, -28);
    ctx.quadraticCurveTo(66, -37, headX - 4, headY + 3);
    ctx.lineTo(headX + 4, headY + 5);
    ctx.lineTo(66, -22);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(headX, headY, animal.kind === "boar" ? 8 : 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    if (animal.kind === "zebra") {
      ctx.strokeStyle = "rgba(8,10,9,.72)";
      ctx.lineWidth = 2;
      for (let stripe = 0; stripe < 5; stripe++) {
        ctx.beginPath();
        ctx.moveTo(24 + stripe * 8, -32);
        ctx.lineTo(20 + stripe * 8, -14);
        ctx.stroke();
      }
      ctx.strokeStyle = "#d4d8d4";
    }
    if (animal.kind === "antelope") {
      ctx.beginPath();
      ctx.moveTo(headX - 2, headY - 3);
      ctx.quadraticCurveTo(headX - 9, headY - 14, headX - 7, headY - 19);
      ctx.moveTo(headX + 2, headY - 3);
      ctx.quadraticCurveTo(headX + 8, headY - 15, headX + 6, headY - 19);
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }

  // Tail movement distinguishes the smaller runners and adds life to the silhouettes.
  ctx.beginPath();
  ctx.moveTo(12, -24);
  ctx.quadraticCurveTo(3, -29 + kick * 3, -2, -35 + kick * 4);
  ctx.lineWidth = animal.kind === "elephant" ? 2.6 : 1.9;
  ctx.stroke();
  ctx.restore();
}

export function AnimalRushBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const random = seeded(20261120);
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastTime = 0;
    let runners: Runner[] = [];
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.max(32, Math.min(60, Math.round(width / 23)));
      runners = Array.from({ length: count }, (_, index) => {
        const layer = index % 3;
        const scale = [0.42, 0.65, 0.9][layer] * (0.76 + random() * 0.5);
        const direction = (random() > 0.16 ? -1 : 1) as Runner["direction"];
        return {
          kind: KINDS[Math.floor(random() * KINDS.length)],
          x: random() * width,
          y: height * [0.34, 0.51, 0.68][layer] + random() * height * 0.14,
          scale: scale * 1.12,
          speed: (25 + random() * 36) * (layer + 1) * 0.55,
          direction,
          phase: random() * Math.PI * 2,
          frequency: 5 + random() * 2.2,
          opacity: [0.22, 0.34, 0.48][layer],
        };
      });
    };

    const draw = (now: number) => {
      const elapsed = lastTime ? Math.min((now - lastTime) / 1000, 0.05) : 0;
      lastTime = now;
      context.clearRect(0, 0, width, height);

      // Soft ground haze and a low horizon keep the silhouettes integrated with the black scene.
      const haze = context.createLinearGradient(0, height * 0.48, 0, height);
      haze.addColorStop(0, "rgba(0,0,0,0)");
      haze.addColorStop(1, "rgba(28,31,29,0.36)");
      context.fillStyle = haze;
      context.fillRect(0, height * 0.48, width, height * 0.52);
      context.fillStyle = "rgba(210,218,212,0.12)";
      context.fillRect(0, height * 0.91, width, 1);

      runners.forEach((runner) => {
        if (!reduceMotion.matches) runner.x += runner.speed * runner.direction * elapsed;
        const margin = 110 * runner.scale;
        if (runner.direction < 0 && runner.x < -margin) runner.x = width + margin;
        if (runner.direction > 0 && runner.x > width + margin) runner.x = -margin;
        drawRunner(context, runner, reduceMotion.matches ? 0 : now / 1000);
      });
      frame = window.requestAnimationFrame(draw);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    frame = window.requestAnimationFrame(draw);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
