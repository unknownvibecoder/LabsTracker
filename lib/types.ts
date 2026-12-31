export const DIFFICULTIES = ["easy", "medium", "hard", "insane", "unrated"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export const STATUSES = ["todo", "in_progress", "completed", "review"] as const;
export type LabStatus = (typeof STATUSES)[number];

export interface StudyModule {
  id: string;
  name: string;
}

export interface ChecklistStep {
  id: string;
  label: string;
  done: boolean;
}

export interface Lab {
  id: string;
  name: string;
  platform: string;
  url: string | null;
  /** Các mảng liên quan; mảng chính đứng đầu. */
  moduleIds: string[];
  difficulty: Difficulty;
  status: LabStatus;
  tags: string[];
  steps: ChecklistStep[];
  /** Mức độ hiểu 1–5, null khi chưa đánh giá. */
  rating: number | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface Settings {
  /** Số hoạt động muốn đạt mỗi tuần. */
  weeklyGoal: number;
  /** Tổng số lab muốn hoàn thành. */
  labGoal: number;
}

export interface AppData {
  version: 2;
  modules: StudyModule[];
  labs: Lab[];
  /** Số hoạt động theo ngày, khóa là YYYY-MM-DD. */
  activity: Record<string, number>;
  settings: Settings;
}

export type NewLab = Pick<Lab, "name" | "platform" | "url" | "moduleIds" | "difficulty" | "tags">;
