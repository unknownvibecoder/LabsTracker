"use client";

import { Check } from "lucide-react";
import { useState, type FormEvent } from "react";
import { StatusBadge } from "@/components/labs/badges";
import { LabNameCombobox } from "@/components/labs/lab-name-combobox";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { DIFFICULTY_META, PLATFORMS } from "@/lib/constants";
import { useTracker } from "@/lib/data/tracker-provider";
import { findExactLab } from "@/lib/match-labs";
import { suggestModules } from "@/lib/suggest-modules";
import { DIFFICULTIES, type AppData, type Difficulty, type Lab } from "@/lib/types";
import { cn, toSafeUrl } from "@/lib/utils";

interface AddLabDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (labId: string) => void;
}

const EMPTY_FORM = {
  name: "",
  platform: PLATFORMS[0] as string,
  difficulty: "easy" as Difficulty,
  url: "",
  tags: "",
};

const parseTags = (value: string) => [
  ...new Set(
    value
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
  ),
];

export function AddLabDialog({ open, onOpenChange, onCreated }: AddLabDialogProps) {
  const { data } = useTracker();
  const [listOpen, setListOpen] = useState(false);

  function finish(labId: string) {
    onOpenChange(false);
    onCreated(labId);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Thêm lab"
      description="Gõ tên để tìm trong kho. Chọn đúng lab thì các mục còn lại được điền sẵn."
      onEscapeKeyDown={(event) => {
        // Esc lần đầu chỉ đóng danh sách gợi ý, không mất form.
        if (!listOpen) return;
        event.preventDefault();
        setListOpen(false);
      }}
    >
      {data && (
        <AddLabForm
          data={data}
          listOpen={listOpen}
          onListOpenChange={setListOpen}
          onCancel={() => onOpenChange(false)}
          onDone={finish}
        />
      )}
    </Dialog>
  );
}

interface AddLabFormProps {
  data: AppData;
  listOpen: boolean;
  onListOpenChange: (open: boolean) => void;
  onCancel: () => void;
  onDone: (labId: string) => void;
}

function AddLabForm({ data, listOpen, onListOpenChange, onCancel, onDone }: AddLabFormProps) {
  const { addLab, startLab } = useTracker();
  const [form, setForm] = useState(EMPTY_FORM);
  /** Lab có sẵn đang được chọn; null khi người dùng tự nhập lab mới. */
  const [picked, setPicked] = useState<Lab | null>(null);
  /** Mảng người dùng tự bật/tắt, được ưu tiên hơn phần tự chọn. */
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<{ name?: string; url?: string; modules?: string }>({});

  const autoModules = new Set(picked ? picked.moduleIds : suggestModules(parseTags(form.tags)));
  const isChecked = (id: string) => overrides[id] ?? autoModules.has(id);
  const moduleIds = data.modules.map((m) => m.id).filter(isChecked);

  const update = (change: Partial<typeof EMPTY_FORM>) => setForm((current) => ({ ...current, ...change }));

  function pick(lab: Lab, name = lab.name) {
    setPicked(lab);
    setForm({ name, platform: lab.platform, difficulty: lab.difficulty, url: lab.url ?? "", tags: "" });
    setOverrides({});
    setErrors({});
  }

  function handleNameChange(name: string) {
    const exact = findExactLab(data.labs, name);
    if (exact) {
      pick(exact, name);
    } else if (picked) {
      // Tên không còn khớp lab đã chọn: bỏ các giá trị được điền sẵn.
      setPicked(null);
      setOverrides({});
      setForm({ ...EMPTY_FORM, name });
    } else {
      update({ name });
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();
    const url = form.url.trim() ? toSafeUrl(form.url) : null;
    const nextErrors = {
      name: name ? undefined : "Nhập tên lab.",
      url: form.url.trim() && !url ? "Link phải bắt đầu bằng http:// hoặc https://." : undefined,
      modules: moduleIds.length ? undefined : "Chọn ít nhất một mảng.",
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    // Giữ mảng chính đứng đầu để checklist và nhãn không đổi.
    const ordered = picked
      ? [...picked.moduleIds.filter((id) => moduleIds.includes(id)), ...moduleIds.filter((id) => !picked.moduleIds.includes(id))]
      : moduleIds;

    if (picked) {
      startLab(picked.id, ordered);
      onDone(picked.id);
    } else {
      const { platform, difficulty, tags } = form;
      onDone(addLab({ name, platform, difficulty, url, moduleIds: ordered, tags: parseTags(tags) }));
    }
  }

  const platforms = [...new Set([...PLATFORMS, form.platform])];

  return (
    <form noValidate onSubmit={handleSubmit} className="flex min-h-0 flex-col">
      <div className="grid min-h-80 gap-4 overflow-y-auto p-5 sm:grid-cols-2">
        <div className="text-sm sm:col-span-2">
          <span aria-hidden className="mb-1.5 block text-muted">
            Tên lab
          </span>
          <LabNameCombobox
            labs={data.labs}
            value={form.name}
            open={listOpen}
            onOpenChange={onListOpenChange}
            onChange={handleNameChange}
            onSelect={(lab) => pick(lab)}
          />
          {errors.name && (
            <span role="alert" className="mt-1.5 block text-accent-ink">
              {errors.name}
            </span>
          )}
          {picked && (
            <p role="status" className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-muted">
              Lab này có sẵn trong kho, đã điền thông tin. <StatusBadge value={picked.status} />
            </p>
          )}
        </div>

        <fieldset className="min-w-0 text-sm sm:col-span-2">
          <legend className="mb-1.5 text-muted">Mảng liên quan, chọn được nhiều mảng</legend>
          <div className="grid grid-cols-2 gap-px border border-line bg-line">
            {data.modules.map((module) => {
              const checked = isChecked(module.id);
              return (
                <label
                  key={module.id}
                  className={cn(
                    "flex min-h-10 cursor-pointer items-center gap-2.5 px-2.5 py-1.5 text-[13px] leading-tight hover:bg-raised sm:px-3 sm:text-sm",
                    checked ? "bg-raised text-ink" : "bg-bg text-muted",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => setOverrides((current) => ({ ...current, [module.id]: !checked }))}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-5 shrink-0 place-items-center border peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-ink",
                      checked ? "border-accent bg-accent text-white" : "border-line-strong",
                    )}
                  >
                    {checked && <Check className="size-3.5" />}
                  </span>
                  {module.name}
                </label>
              );
            })}
            {data.modules.length % 2 === 1 && <span className="bg-bg" />}
          </div>
          {errors.modules && (
            <span role="alert" className="mt-1.5 block text-accent-ink">
              {errors.modules}
            </span>
          )}
        </fieldset>

        <Field label="Nền tảng">
          <Select value={form.platform} disabled={!!picked} onChange={(e) => update({ platform: e.target.value })}>
            {platforms.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </Field>
        <Field label="Độ khó">
          <Select
            value={form.difficulty}
            disabled={!!picked}
            onChange={(e) => update({ difficulty: e.target.value as Difficulty })}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_META[d].label}
              </option>
            ))}
          </Select>
        </Field>

        <div className="sm:col-span-2">
          <Field label="Link (không bắt buộc)" error={errors.url}>
            <Input
              type="url"
              autoComplete="off"
              placeholder="https://"
              value={form.url}
              disabled={!!picked}
              onChange={(e) => update({ url: e.target.value })}
            />
          </Field>
        </div>
        {!picked && (
          <div className="sm:col-span-2">
            <Field label="Kỹ thuật, cách nhau bằng dấu phẩy. Mảng tương ứng sẽ tự được chọn.">
              <Input
                autoComplete="off"
                placeholder="SQLi, SUID"
                value={form.tags}
                onChange={(e) => update({ tags: e.target.value })}
              />
            </Field>
          </div>
        )}
      </div>
      <footer className="flex justify-end gap-2 border-t border-line p-4">
        <Button variant="ghost" onClick={onCancel}>
          Hủy
        </Button>
        <Button type="submit">{!picked ? "Thêm lab" : picked.status === "todo" ? "Bắt đầu lab" : "Mở lab"}</Button>
      </footer>
    </form>
  );
}
