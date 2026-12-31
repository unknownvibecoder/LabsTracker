"use client";

import { Copy, Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useTracker } from "@/lib/data/tracker-provider";
import { parseAppData } from "@/lib/data/validate";
import { toDateKey } from "@/lib/dates";
import type { AppData } from "@/lib/types";

const countCompleted = (data: AppData) => data.labs.filter((l) => l.status === "completed").length;

export function SettingsView() {
  const { data, exportJson, importData } = useTracker();
  const fileInput = useRef<HTMLInputElement>(null);
  const [pasted, setPasted] = useState("");
  const [incoming, setIncoming] = useState<AppData | null>(null);
  const [message, setMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  if (!data) return <div role="status" aria-label="Đang tải" className="h-96 border border-line bg-panel" />;

  function download() {
    const url = URL.createObjectURL(new Blob([exportJson()], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `redflag-${toDateKey(new Date())}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(exportJson());
      setMessage({ text: "Đã sao chép. Dán vào mục Nhập dữ liệu ở máy hoặc địa chỉ mới." });
    } catch {
      setMessage({ text: "Trình duyệt không cho sao chép. Hãy dùng nút Tải file.", isError: true });
    }
  }

  function review(json: string) {
    const parsed = parseAppData(json);
    setIncoming(parsed);
    setMessage(parsed ? null : { text: "Đây không phải dữ liệu của redflag.", isError: true });
  }

  function confirmImport() {
    if (!incoming) return;
    importData(incoming);
    setMessage({ text: `Đã nhập ${countCompleted(incoming)} lab hoàn thành.` });
    setIncoming(null);
    setPasted("");
  }

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="font-mono text-2xl font-medium">Cài đặt</h1>
      <p className="text-muted">
        Tiến độ chỉ nằm trong trình duyệt này, ở đúng địa chỉ web này. Khi đổi máy hoặc đổi tên miền, xuất dữ
        liệu ở nơi cũ rồi nhập vào nơi mới.
      </p>
      {message && (
        <p
          role={message.isError ? "alert" : "status"}
          className={`border border-line bg-raised px-4 py-3 text-sm ${message.isError ? "text-accent-ink" : ""}`}
        >
          {message.text}
        </p>
      )}

      <Panel>
        <PanelHeader title="Xuất dữ liệu">{countCompleted(data)} lab hoàn thành</PanelHeader>
        <div className="flex flex-wrap gap-2">
          <Button onClick={download}>
            <Download /> Tải file JSON
          </Button>
          <Button variant="outline" onClick={copy}>
            <Copy /> Sao chép
          </Button>
        </div>
      </Panel>

      <Panel>
        <PanelHeader title="Nhập dữ liệu" />
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) review(await file.text());
          }}
        />
        <Button variant="outline" onClick={() => fileInput.current?.click()}>
          <Upload /> Chọn file JSON
        </Button>
        <label className="mt-5 block text-sm">
          <span className="mb-1.5 block text-muted">Hoặc dán dữ liệu đã sao chép</span>
          <textarea
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={4}
            spellCheck={false}
            className="w-full rounded-sm border border-line bg-bg p-3 font-mono text-base hover:border-line-strong sm:text-[13px]"
          />
        </label>
        <Button variant="outline" className="mt-3" disabled={!pasted.trim()} onClick={() => review(pasted)}>
          Kiểm tra và nhập
        </Button>
      </Panel>

      <Dialog
        open={incoming !== null}
        onOpenChange={(open) => !open && setIncoming(null)}
        title="Thay dữ liệu hiện tại?"
        description={
          incoming
            ? `Dữ liệu mới có ${countCompleted(incoming)} lab hoàn thành và sẽ thay thế ${countCompleted(data)} lab hoàn thành đang có.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2 p-4">
          <Button variant="ghost" onClick={() => setIncoming(null)}>
            Hủy
          </Button>
          <Button onClick={confirmImport}>Thay dữ liệu</Button>
        </div>
      </Dialog>
    </div>
  );
}
