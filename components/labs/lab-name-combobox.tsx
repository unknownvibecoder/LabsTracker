"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { DifficultyBadge, StatusBadge } from "@/components/labs/badges";
import { Input } from "@/components/ui/field";
import { suggestLabs } from "@/lib/match-labs";
import type { Lab } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_SUGGESTIONS = 8;

interface LabNameComboboxProps {
  labs: Lab[];
  value: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (value: string) => void;
  onSelect: (lab: Lab) => void;
}

export function LabNameCombobox({ labs, value, open, onOpenChange, onChange, onSelect }: LabNameComboboxProps) {
  const listId = useId();
  const [active, setActive] = useState(-1);
  const suggestions = open ? suggestLabs(labs, value, MAX_SUGGESTIONS) : [];
  const isOpen = suggestions.length > 0;

  function choose(lab: Lab) {
    onSelect(lab);
    onOpenChange(false);
    setActive(-1);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        onOpenChange(true);
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : -1;
      const next = active < 0 && step < 0 ? suggestions.length - 1 : active + step;
      const wrapped = (next + suggestions.length) % suggestions.length;
      setActive(wrapped);
      document.getElementById(`${listId}-${wrapped}`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Enter" && isOpen && suggestions[active]) {
      event.preventDefault();
      choose(suggestions[active]);
    }
  }

  return (
    <div className="relative">
      <Input
        role="combobox"
        aria-label="Tên lab"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={isOpen && active >= 0 ? `${listId}-${active}` : undefined}
        autoFocus
        autoComplete="off"
        spellCheck={false}
        placeholder="Gõ để tìm, ví dụ: Kioptrix"
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          onOpenChange(true);
          setActive(-1);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => onOpenChange(false)}
      />
      {isOpen && (
        <ul
          id={listId}
          role="listbox"
          aria-label="Lab gợi ý"
          className="absolute inset-x-0 top-full z-10 mt-1 max-h-72 overflow-y-auto border border-line-strong bg-raised shadow-2xl"
        >
          {suggestions.map((lab, i) => (
            <li
              key={lab.id}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // Giữ focus ở ô nhập để blur không đóng danh sách trước khi click.
              onPointerDown={(e) => e.preventDefault()}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(lab)}
              onPointerMove={() => setActive(i)}
              className={cn("cursor-pointer border-b border-line px-3 py-2.5 last:border-b-0", i === active && "bg-line")}
            >
              <span className="block text-sm font-medium break-words">{lab.name}</span>
              <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
                {lab.platform}
                <DifficultyBadge value={lab.difficulty} />
                {lab.status !== "todo" && <StatusBadge value={lab.status} />}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
