"use client";

import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  /** center: hộp thoại; right/left: ngăn kéo cạnh màn hình. */
  side?: "center" | "right" | "left";
  hideHeader?: boolean;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  className?: string;
  children: ReactNode;
}

const SIDE_CLASS = {
  center:
    "left-1/2 top-[10vh] max-h-[80vh] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 border",
  right: "inset-y-0 right-0 w-full max-w-md border-l",
  left: "inset-y-0 left-0 w-72 max-w-[85vw] border-r",
};

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  side = "center",
  hideHeader,
  onEscapeKeyDown,
  className,
  children,
}: DialogProps) {
  return (
    <Primitive.Root open={open} onOpenChange={onOpenChange}>
      <Primitive.Portal>
        <Primitive.Overlay className="fixed inset-0 z-40 bg-black/70" />
        <Primitive.Content
          onEscapeKeyDown={onEscapeKeyDown}
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed z-50 flex flex-col overflow-hidden border-line bg-panel shadow-2xl focus:outline-none",
            SIDE_CLASS[side],
            className,
          )}
        >
          <div
            className={cn(
              hideHeader ? "sr-only" : "flex items-start justify-between gap-4 border-b border-line p-5",
            )}
          >
            <div className="min-w-0">
              <Primitive.Title className="font-mono text-lg font-medium leading-snug break-words">
                {title}
              </Primitive.Title>
              {description && (
                <Primitive.Description className="mt-1 text-sm text-muted">
                  {description}
                </Primitive.Description>
              )}
            </div>
            {!hideHeader && (
              <Primitive.Close
                aria-label="Đóng"
                className="-m-2 grid size-10 shrink-0 place-items-center rounded-sm text-muted hover:bg-raised hover:text-ink"
              >
                <X className="size-4" />
              </Primitive.Close>
            )}
          </div>
          {children}
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  );
}
