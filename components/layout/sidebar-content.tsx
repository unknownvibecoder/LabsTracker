"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { NAV_ITEMS } from "@/components/layout/navigation";
import { cn } from "@/lib/utils";

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Logo />
      </div>
      <nav aria-label="Điều hướng chính" className="px-3 py-3">
        <ul className="space-y-1">
          {NAV_ITEMS.map(({ label, icon: Icon, href }) => {
            const row = "flex h-10 items-center gap-3 border-l-2 px-3 text-sm";
            return (
              <li key={label}>
                {href ? (
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={pathname === href ? "page" : undefined}
                    className={cn(
                      row,
                      pathname === href
                        ? "border-accent bg-raised font-medium text-ink"
                        : "border-transparent text-muted hover:bg-raised hover:text-ink",
                    )}
                  >
                    <Icon aria-hidden className="size-4" />
                    {label}
                  </Link>
                ) : (
                  <span aria-disabled="true" className={cn(row, "border-transparent text-faint")}>
                    <Icon aria-hidden className="size-4" />
                    {label}
                    <span className="ml-auto text-[13px]">Sắp có</span>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
