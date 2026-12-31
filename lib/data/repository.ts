import { parseAppData } from "@/lib/data/validate";
import type { AppData } from "@/lib/types";

/**
 * Ranh giới giữa UI và nơi lưu dữ liệu.
 * Module 4 sẽ thêm SupabaseRepository cùng interface này; component không phải sửa.
 */
export interface DataRepository {
  load(): Promise<AppData | null>;
  save(data: AppData): Promise<void>;
  /** Báo khi dữ liệu bị đổi từ nơi khác (ví dụ tab khác). Trả về hàm hủy đăng ký. */
  subscribe(onChange: (data: AppData) => void): () => void;
}

const STORAGE_KEY = "redflag:data:v2";
/** Bản cũ chỉ được đọc, không ghi đè, nên vẫn còn nguyên nếu cần lấy lại. */
const LEGACY_KEYS = ["redflag:data", "redlog:data"];

export class LocalStorageRepository implements DataRepository {
  async load() {
    try {
      for (const key of [STORAGE_KEY, ...LEGACY_KEYS]) {
        const data = parseAppData(window.localStorage.getItem(key));
        if (data) return data;
      }
    } catch {
      // Trình duyệt chặn lưu trữ: bắt đầu với dữ liệu trống.
    }
    return null;
  }

  async save(data: AppData) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  subscribe(onChange: (data: AppData) => void) {
    const listener = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const data = parseAppData(event.newValue);
      if (data) onChange(data);
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }
}
