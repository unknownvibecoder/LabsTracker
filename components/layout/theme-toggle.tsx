"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  function toggle() {
    const isLight = document.documentElement.classList.toggle("light");
    try {
      localStorage.setItem("redflag:theme", isLight ? "light" : "dark");
    } catch {
      // Trình duyệt chặn lưu trữ: theme vẫn đổi cho phiên hiện tại.
    }
  }

  return (
    <Button variant="ghost" size="icon" aria-label="Đổi giao diện sáng/tối" onClick={toggle}>
      <Sun className="light:hidden" />
      <Moon className="hidden light:block" />
    </Button>
  );
}
