"use client";

import { Menu, Plus, Search } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AddLabDialog } from "@/components/labs/add-lab-dialog";
import { LabDrawer } from "@/components/labs/lab-drawer";
import { LabSearch } from "@/components/labs/lab-search";
import { Logo } from "@/components/layout/logo";
import { SidebarContent } from "@/components/layout/sidebar-content";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useTracker } from "@/lib/data/tracker-provider";

interface ShellActions {
  openLab(labId: string): void;
  openAddLab(): void;
  /** Có hộp thoại hoặc ngăn kéo đang che trang. */
  overlayOpen: boolean;
}

const ShellContext = createContext<ShellActions | null>(null);

export function useShell() {
  const value = useContext(ShellContext);
  if (!value) throw new Error("useShell phải nằm trong AppShell");
  return value;
}

type Overlay = "menu" | "search" | "add" | null;

export function AppShell({ children }: { children: ReactNode }) {
  const { saveFailed } = useTracker();
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [labId, setLabId] = useState<string | null>(null);

  const openLab = useCallback((id: string) => {
    setOverlay(null);
    setLabId(id);
  }, []);
  const overlayOpen = overlay !== null || labId !== null;
  const actions = useMemo(
    () => ({ openLab, openAddLab: () => setOverlay("add"), overlayOpen }),
    [openLab, overlayOpen],
  );
  const bind = (name: Overlay) => (open: boolean) => setOverlay(open ? name : null);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setLabId(null);
        setOverlay((current) => (current === "search" ? null : "search"));
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <ShellContext.Provider value={actions}>
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 border-r border-line bg-sidebar lg:block">
        <SidebarContent />
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b border-line bg-bg px-4 sm:px-6">
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2 lg:hidden"
            aria-label="Mở menu"
            onClick={() => setOverlay("menu")}
          >
            <Menu />
          </Button>
          <span className="mr-auto lg:hidden">
            <Logo />
          </span>
          <button
            type="button"
            onClick={() => setOverlay("search")}
            aria-label="Tìm lab"
            className="flex h-10 items-center gap-3 rounded-sm px-3 text-sm text-muted hover:bg-raised hover:text-ink lg:mr-auto lg:w-80 lg:border lg:border-line lg:bg-panel"
          >
            <Search aria-hidden className="size-4" />
            <span className="hidden lg:inline">Tìm lab, nền tảng, kỹ thuật</span>
            <kbd className="ml-auto hidden font-mono text-[13px] text-faint lg:inline">Ctrl K</kbd>
          </button>
          <ThemeToggle />
          <Button onClick={() => setOverlay("add")} aria-label="Thêm lab" className="px-3 sm:px-4">
            <Plus /> <span className="hidden sm:inline">Thêm lab</span>
          </Button>
        </header>

        {saveFailed && (
          <p role="alert" className="border-b border-line bg-raised px-4 py-3 text-sm text-warn sm:px-6">
            Trình duyệt không cho lưu dữ liệu. Thay đổi sẽ mất khi bạn đóng trang.
          </p>
        )}

        <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:py-8">{children}</main>
      </div>

      <Dialog open={overlay === "menu"} onOpenChange={bind("menu")} side="left" title="Menu" hideHeader>
        <SidebarContent onNavigate={() => setOverlay(null)} />
      </Dialog>
      <LabSearch open={overlay === "search"} onOpenChange={bind("search")} onSelect={openLab} />
      <AddLabDialog open={overlay === "add"} onOpenChange={bind("add")} onCreated={openLab} />
      <LabDrawer labId={labId} onClose={() => setLabId(null)} />
    </ShellContext.Provider>
  );
}
