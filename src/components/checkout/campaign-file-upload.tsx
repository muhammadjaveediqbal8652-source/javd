"use client";

import { useRef, useState } from "react";
import { FileUp, X } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

type UploadedFileInfo = { id: string; name: string };

/**
 * Campaign file upload widget. Uploads immediately to /api/uploads and keeps
 * the resulting file IDs in a hidden input so the checkout action can link
 * them to the order.
 */
export function CampaignFileUpload({ inputName }: { inputName: string }) {
  const [files, setFiles] = useState<UploadedFileInfo[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setIsUploading(true);
    try {
      for (const file of Array.from(fileList).slice(0, 5)) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/uploads", { method: "POST", body: formData });
        const json = await res.json();
        if (!res.ok) {
          toast("error", json.error ?? "Upload failed.");
          continue;
        }
        setFiles((prev) => [...prev, { id: json.id, name: json.name }]);
        toast("success", `${json.name} uploaded.`);
      }
    } catch {
      toast("error", "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name={inputName} value={files.map((f) => f.id).join(",")} />
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm font-medium text-slate-600 transition-colors hover:border-brand-400 hover:bg-brand-50/50">
        {isUploading ? <Spinner className="h-4 w-4" /> : <FileUp className="h-4 w-4" />}
        {isUploading ? "Uploading…" : "Upload files (PDF, CSV, Excel, Word, images — max 10 MB)"}
        <input
          ref={inputRef}
          type="file"
          multiple
          className="sr-only"
          accept=".pdf,.csv,.txt,.xls,.xlsx,.doc,.docx,.png,.jpg,.jpeg,.webp,.gif"
          onChange={(e) => handleFiles(e.target.files)}
          disabled={isUploading}
        />
      </label>
      {files.length > 0 && (
        <ul className="mt-2 space-y-1.5">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700"
            >
              <span className="truncate">{file.name}</span>
              <button
                type="button"
                onClick={() => setFiles((prev) => prev.filter((f) => f.id !== file.id))}
                className="ml-2 shrink-0 text-slate-400 hover:text-red-600"
                aria-label={`Remove ${file.name}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
