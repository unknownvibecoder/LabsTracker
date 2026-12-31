/** Mọi ngày trong app là chuỗi YYYY-MM-DD theo giờ địa phương, tránh lệch ngày do UTC. */

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

/** Tuần bắt đầu từ thứ Hai. */
export function startOfWeek(date: Date): Date {
  return addDays(date, -((date.getDay() + 6) % 7));
}

export function formatDay(key: string): string {
  const d = fromDateKey(key);
  const weekday = d.getDay() === 0 ? "CN" : `Thứ ${d.getDay() + 1}`;
  return `${weekday}, ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

export function formatRelative(iso: string, now = new Date()): string {
  const then = new Date(iso);
  const days = Math.round(
    (addDays(now, 0).getTime() - addDays(then, 0).getTime()) / 86_400_000,
  );
  if (days <= 0) return "Hôm nay";
  if (days === 1) return "Hôm qua";
  if (days < 7) return `${days} ngày trước`;
  if (days < 30) return `${Math.floor(days / 7)} tuần trước`;
  return `${then.getDate()}/${then.getMonth() + 1}/${then.getFullYear()}`;
}
