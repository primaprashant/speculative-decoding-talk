import { useEffect, useRef, useState } from 'react';
import { useStep } from './useStep';

// Slide 9: for each token the weights stream from memory to compute, then compute works briefly.
// Loops while the slide is active.

const STREAM_MS = 600;
const COMPUTE_MS = 100;
const CYCLE_MS = STREAM_MS + COMPUTE_MS;

// Geometry in SVG px (rendered 1:1).
const W = 720;
const H = 620;
const memory = { x: 1, y: 1, w: 320, h: 618 };
const compute = { x: 481, y: 190, w: 238, h: 240 };
const channelY = compute.y + compute.h / 2;
const channelGap = 20;
const DASH = 24; // dash plus gap length of the stream

export default function MemoryToChip() {
  const ref = useRef<HTMLDivElement>(null);
  const { active } = useStep(ref);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    setElapsed(0);
    if (!active) return;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      setElapsed(now - start);
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);

  const token = Math.floor(elapsed / CYCLE_MS) + 1;
  const phase = elapsed % CYCLE_MS;
  const streaming = phase < STREAM_MS;

  const channelStart = memory.x + memory.w + 1;
  const channelEnd = compute.x - 1;
  const centerX = (r: typeof memory) => r.x + r.w / 2;

  return (
    <div ref={ref}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="overflow-visible">
        <rect {...box(memory)} fill="none" stroke="var(--color-rule-strong)" strokeWidth={2} />
        <text x={centerX(memory)} y={memory.y + memory.h / 2 - 8} textAnchor="middle" fill="var(--color-ink)" className="text-small">
          Memory
        </text>
        <text x={centerX(memory)} y={memory.y + memory.h / 2 + 34} textAnchor="middle" fill="var(--color-ink)" className="text-small">
          8 GB of weights
        </text>

        {[-1, 1].map((side) => (
          <line
            key={side}
            x1={channelStart}
            x2={channelEnd}
            y1={channelY + (side * channelGap) / 2}
            y2={channelY + (side * channelGap) / 2}
            stroke="var(--color-rule-strong)"
            strokeWidth={2}
          />
        ))}
        {streaming && (
          <line
            x1={channelStart}
            x2={channelEnd}
            y1={channelY}
            y2={channelY}
            stroke="var(--color-accent)"
            strokeWidth={8}
            strokeDasharray={`${DASH / 2} ${DASH / 2}`}
            strokeDashoffset={-(phase / STREAM_MS) * DASH * 8}
          />
        )}

        <rect {...box(compute)} fill="none" stroke="var(--color-rule-strong)" strokeWidth={2} />
        {!streaming && <rect {...box(compute)} fill="var(--color-ink)" />}
        <text x={centerX(compute)} y={compute.y + compute.h / 2 - 8} textAnchor="middle" fill={streaming ? 'var(--color-ink-muted)' : 'var(--color-paper)'} className="text-small">
          Compute
        </text>
        {streaming && (
          <text x={centerX(compute)} y={compute.y + compute.h / 2 + 34} textAnchor="middle" fill="var(--color-ink-muted)" className="text-small">
            waiting
          </text>
        )}

        <text x={compute.x - 1} y={compute.y + compute.h + 50} fill="var(--color-ink-muted)" className="text-small tabular-nums">
          token {token}
        </text>
      </svg>
    </div>
  );
}

function box(r: { x: number; y: number; w: number; h: number }) {
  return { x: r.x, y: r.y, width: r.w, height: r.h };
}
