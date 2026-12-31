import type { ChecklistStep } from "@/lib/types";

const MACHINE = [
  "Recon & Scanning",
  "Enumeration",
  "Identify Vulnerability",
  "Exploitation",
  "Privilege Escalation",
  "Flag Captured",
  "Clean Write-up",
];
const WEB = ["Recon", "Identify Vulnerability", "Exploitation", "Lab Solved", "Clean Write-up"];
const CHALLENGE = ["Đọc đề & file đính kèm", "Phân tích", "Giải / Exploit", "Flag Captured", "Clean Write-up"];

/** Lab web hay forensics không có bước Privilege Escalation, nên checklist khác theo mảng. */
const BY_MODULE: Record<string, string[]> = {
  web: WEB,
  reversing: CHALLENGE,
  pwn: CHALLENGE,
  crypto: CHALLENGE,
  forensics: CHALLENGE,
  osint: CHALLENGE,
  misc: CHALLENGE,
};

/** Chỉ cần một mảng thuộc dạng máy (Boot2Root, AD, PrivEsc...) là dùng quy trình đầy đủ. */
export function createSteps(moduleIds: string[]): ChecklistStep[] {
  const isMachine = moduleIds.some((id) => !(id in BY_MODULE));
  const labels = isMachine ? MACHINE : (BY_MODULE[moduleIds[0]] ?? MACHINE);
  return labels.map((label, i) => ({ id: `step-${i + 1}`, label, done: false }));
}
