import type { Difficulty, LabStatus, StudyModule } from "@/lib/types";

export const PLATFORMS = [
  "VulnHub",
  "HackTheBox",
  "TryHackMe",
  "PortSwigger",
  "picoCTF",
  "OffSec PG",
  "ROP Emporium",
  "Custom",
] as const;

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; level: number; bar: string; text: string }
> = {
  easy: { label: "Easy", level: 1, bar: "bg-ok", text: "text-ok" },
  medium: { label: "Medium", level: 2, bar: "bg-warn", text: "text-warn" },
  hard: { label: "Hard", level: 3, bar: "bg-hard", text: "text-hard" },
  insane: { label: "Insane", level: 4, bar: "bg-insane", text: "text-insane" },
  unrated: { label: "Chưa xếp hạng", level: 0, bar: "bg-line", text: "text-muted" },
};

export const STATUS_LABEL: Record<LabStatus, string> = {
  todo: "To-do",
  in_progress: "In Progress",
  completed: "Completed",
  review: "Review Again",
};

export const DEFAULT_MODULES: StudyModule[] = [
  { id: "boot2root", name: "Boot2Root" },
  { id: "web", name: "Web Exploitation" },
  { id: "network", name: "Network Pentest" },
  { id: "ad", name: "Active Directory" },
  { id: "privesc", name: "Linux/Windows PrivEsc" },
  { id: "reversing", name: "Reverse Engineering" },
  { id: "pwn", name: "Pwn/Binary" },
  { id: "crypto", name: "Cryptography" },
  { id: "forensics", name: "Forensics" },
  { id: "osint", name: "OSINT" },
  { id: "misc", name: "Misc" },
];

export const DEFAULT_WEEKLY_GOAL = 15;
export const DEFAULT_LAB_GOAL = 500;
