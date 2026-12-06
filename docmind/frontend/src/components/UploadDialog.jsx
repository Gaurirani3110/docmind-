import { useEffect, useState } from "react";
import { CheckCircle2, UploadCloud } from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Button, Modal } from "./ui";
import { FileDropzone } from "./FileDropzone";

const CATEGORIES = [
  "General",
  "Research",
  "Policy",
  "Legal",
  "Finance",
  "Study",
  "Meeting notes",
  "Product",
];

export function UploadDialog({ open, onClose, onUploaded, defaultCategory = "General" }) {
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState(defaultCategory);
  const [tags, setTags] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setFile(null);
      setCategory(defaultCategory);
      setTags("");
      setError("");
      setBusy(false);
    }
  }, [open, defaultCategory]);

  async function submit() {
    if (!file) {
      setError("Choose a document to upload.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const document = await api.uploadDocument(file, { category, tags });
      if (document.status === "processed") {
        toast.success(`“${document.title}” is ready.`, { title: "Upload complete" });
      } else if (document.status === "failed") {
        toast.error(document.error || "The document could not be processed.", {
          title: "Uploaded, but processing failed",
        });
      } else {
        toast.info("The document was uploaded and is processing.");
      }
      onUploaded?.(document);
      onClose?.();
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={busy ? undefined : onClose}
      title="Upload a document"
      description="DocMind reads Word, PDF, Markdown and text files, then indexes them for chat and SmartPage."
      footer={
        <>
          <Button variant="ghost" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button onClick={submit} loading={busy} icon={UploadCloud}>
            {busy ? "Processing…" : "Upload & process"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <FileDropzone file={file} onFile={setFile} error={error} disabled={busy} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="upload-category">
              Category
            </label>
            <select
              id="upload-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="field"
              disabled={busy}
            >
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="upload-tags">
              Tags
            </label>
            <input
              id="upload-tags"
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="contract, 2026, review"
              className="field"
              disabled={busy}
            />
            <p className="mt-1 text-[11px] muted">Comma-separated, up to 12 tags.</p>
          </div>
        </div>
        <div className="flex items-start gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-[12px] leading-relaxed muted dark:bg-white/[0.03]">
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
          <p>
            Text is extracted and indexed privately under your account. Scanned PDFs
            need Tesseract OCR for text recognition.
          </p>
        </div>
      </div>
    </Modal>
  );
}
