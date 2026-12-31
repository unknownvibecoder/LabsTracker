"use client";

import { useEffect, useRef, useState } from "react";
import { PullUpFigure } from "@/components/dashboard/pull-up-figure";
import { useShell } from "@/components/layout/app-shell";
import { Progress } from "@/components/ui/progress";

/** Số lab đã được đếm bằng một cái hít xà trên màn hình này. */
const SEEN_KEY = "redflag:reps-seen";
const REP_MS = 1700;
const MAX_REPS = 5;
/** Thời điểm trong một nhịp: lên tới đỉnh, rồi bắt đầu hạ. */
const TOP = 0.42;
const LOWER = 0.56;

function readSeen(): number | null {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return raw === null || !Number.isFinite(Number(raw)) ? null : Number(raw);
  } catch {
    return null;
  }
}

function writeSeen(value: number) {
  try {
    localStorage.setItem(SEEN_KEY, String(value));
  } catch {
    // Không lưu được thì lần mở sau chỉ mất animation, số liệu không ảnh hưởng.
  }
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);

function liftAt(phase: number) {
  if (phase < TOP) return easeInOut(phase / TOP);
  if (phase < LOWER) return 1;
  return 1 - easeInOut((phase - LOWER) / (1 - LOWER));
}

function getNextMilestone(completed: number, goal: number) {
  const early = [5, 10, 25].find((n) => n > completed);
  return Math.min(goal, early ?? (Math.floor(completed / 50) + 1) * 50);
}

export function DisciplinePanel({ completed, goal }: { completed: number; goal: number }) {
  const { overlayOpen } = useShell();
  const panelRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [count, setCount] = useState(() => Math.min(readSeen() ?? completed, completed));
  const [lift, setLift] = useState(0);
  const countRef = useRef(count);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.6,
    });
    if (panelRef.current) observer.observe(panelRef.current);
    return () => observer.disconnect();
  }, []);

  // Chỉ hít xà khi số lab hoàn thành tăng, và đợi tới lúc người dùng nhìn thấy được.
  useEffect(() => {
    const show = (value: number) => {
      countRef.current = value;
      setCount(value);
      writeSeen(value);
    };
    const missing = completed - countRef.current;
    if (missing <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(completed);
      setLift(0);
      return;
    }
    if (overlayOpen || !visible) return;

    const reps = Math.min(MAX_REPS, missing);
    let start: number | null = null;
    let frame = requestAnimationFrame(function step(now) {
      start ??= now;
      const t = (now - start) / REP_MS;
      const rep = Math.floor(t);
      // Số nhảy đúng lúc cằm qua xà.
      const counted = Math.min(reps, rep + (t - rep >= TOP ? 1 : 0));
      const value = completed - reps + counted;
      if (counted > 0 && value > countRef.current) show(value);
      if (rep >= reps) {
        setLift(0);
        return;
      }
      setLift(liftAt(t - rep));
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [completed, overlayOpen, visible]);

  const next = getNextMilestone(count, goal);
  const percent = Math.min(100, (count / goal) * 100);

  return (
    <section
      ref={panelRef}
      aria-labelledby="discipline-title"
      className="bracketed relative flex flex-col border border-line bg-panel p-5"
    >
      <h2 id="discipline-title" className="text-center font-mono text-xl font-medium">
        Discipline
      </h2>
      <div className="my-4 h-52">
        <PullUpFigure lift={lift} />
      </div>
      <p className="mt-auto text-center font-mono text-4xl font-medium leading-none tabular-nums">
        {count}
        <span className="ml-2 text-base text-muted">/ {goal} lab</span>
      </p>
      <Progress value={percent} label={`Mục tiêu ${goal} lab`} className="mt-4" />
      <p className="mt-3 text-center text-[13px] text-muted">
        {count < goal ? `Còn ${next - count} lab tới mốc ${next}` : `Đã đủ ${goal} lab`}
      </p>
    </section>
  );
}
