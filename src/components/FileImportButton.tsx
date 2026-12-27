"use client";

import { useState } from "react";
import { FileUp } from "lucide-react";
import { UploadButton, toast } from "@nowquant/nqui";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { ContentFormat } from "@/lib/api/types";

// Backend cap for an HTML document.
const MAX_HTML_BYTES = 1 << 20;

// Loads a .md file's text as the editor content; with htmlUpload (admins
// only — the backend rejects HTML from anyone else), also accepts a .html
// file (max 1MB) whose raw text becomes the body with format "html". HTML is
// never hand-written: the forms swap the editor for an attachment card.
export default function FileImportButton({
  value,
  onChange,
  format,
  onFormatChange,
  maxLength,
  htmlUpload = false,
}: {
  value: string;
  onChange: (value: string) => void;
  format: ContentFormat;
  onFormatChange: (format: ContentFormat) => void;
  maxLength?: number;
  /** Accept .html files too — admin-only feature, enforced by the backend. */
  htmlUpload?: boolean;
}) {
  // A file read while the editor already holds text waits here for the
  // replace confirmation.
  const [staged, setStaged] = useState<{ text: string; format: ContentFormat } | null>(null);

  const apply = (text: string, fmt: ContentFormat) => {
    if (fmt !== format) onFormatChange(fmt);
    onChange(text);
    setStaged(null);
  };

  const importFile = async (file: File) => {
    const ext = file.name.toLowerCase().split(".").pop();
    const isHtml = ext === "html" || ext === "htm";
    if (isHtml && !htmlUpload) {
      toast.error("Only admins can upload HTML files.");
      return;
    }
    if (isHtml && file.size > MAX_HTML_BYTES) {
      toast.error("HTML file exceeds the 1MB limit.");
      return;
    }
    const text = await file.text();
    if (!isHtml && maxLength !== undefined && text.length > maxLength) {
      toast.error(`File exceeds ${maxLength} characters.`);
      return;
    }
    const fmt: ContentFormat = isHtml ? "html" : "markdown";
    if (value.trim()) setStaged({ text, format: fmt });
    else apply(text, fmt);
  };

  return (
    <>
      <UploadButton
        variant="outline"
        accept={
          htmlUpload ? [".md", ".markdown", ".html", ".htm"] : [".md", ".markdown"]
        }
        onSelect={([file]) => {
          if (file) importFile(file);
        }}
        startContent={<FileUp />}
      >
        Upload file
      </UploadButton>
      <ConfirmDialog
        isOpen={staged !== null}
        onOpenChange={(open) => {
          if (!open) setStaged(null);
        }}
        title="Replace the current content?"
        confirmLabel="Replace"
        color="primary"
        onConfirm={() => staged && apply(staged.text, staged.format)}
      />
    </>
  );
}
