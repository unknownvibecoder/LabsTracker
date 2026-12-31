"use client";

import { Command } from "cmdk";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { StatusBadge } from "@/components/labs/badges";
import { Dialog } from "@/components/ui/dialog";
import { useTracker } from "@/lib/data/tracker-provider";
import { EMPTY_FILTERS, filterLabs } from "@/lib/filter-labs";

const MAX_RESULTS = 30;

interface LabSearchProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (labId: string) => void;
}

export function LabSearch({ open, onOpenChange, onSelect }: LabSearchProps) {
  const { data } = useTracker();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    if (!data || !open) return [];
    const names = new Map(data.modules.map((m) => [m.id, m.name]));
    return filterLabs(data.labs, { ...EMPTY_FILTERS, query }, names);
  }, [data, open, query]);

  function handleOpenChange(next: boolean) {
    setQuery("");
    onOpenChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange} title="Tìm lab" hideHeader className="max-w-xl">
      <Command label="Tìm lab" shouldFilter={false} className="flex min-h-0 flex-col">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Search aria-hidden className="size-4 shrink-0 text-muted" />
          <Command.Input
            autoFocus
            value={query}
            onValueChange={setQuery}
            placeholder="Tên lab, nền tảng, kỹ thuật..."
            className="h-14 w-full bg-transparent text-base outline-none placeholder:text-faint"
          />
        </div>
        <Command.List className="overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="p-6 text-center text-sm text-muted">
              Không có lab nào khớp. Thử tên nền tảng hoặc kỹ thuật.
            </p>
          )}
          {results.slice(0, MAX_RESULTS).map((lab) => (
            <Command.Item
              key={lab.id}
              value={lab.id}
              onSelect={() => {
                setQuery("");
                onSelect(lab.id);
              }}
              className="flex cursor-pointer items-center justify-between gap-4 px-3 py-2.5 data-[selected=true]:bg-raised"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{lab.name}</span>
                <span className="block truncate text-[13px] text-muted">{lab.platform}</span>
              </span>
              <span className="shrink-0">
                <StatusBadge value={lab.status} />
              </span>
            </Command.Item>
          ))}
          {results.length > MAX_RESULTS && (
            <p className="p-3 text-center text-[13px] text-muted">
              Còn {results.length - MAX_RESULTS} lab nữa. Gõ thêm để thu hẹp.
            </p>
          )}
        </Command.List>
      </Command>
    </Dialog>
  );
}
