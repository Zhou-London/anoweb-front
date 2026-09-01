"use client";

import { useRef } from "react";
import { buttonStyles } from "@/components/ui";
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
  onError,
}: {
  value: string;
  onChange: (value: string) => void;
  format: ContentFormat;
  onFormatChange: (format: ContentFormat) => void;
  maxLength?: number;
  /** Accept .html files too — admin-only feature, enforced by the backend. */
  htmlUpload?: boolean;
  onError?: (message: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const importFile = async (file: File) => {
    const ext = file.name.toLowerCase().split(".").pop();
    const isHtml = ext === "html" || ext === "htm";
    if (isHtml && !htmlUpload) {
      onError?.("Only admins can upload HTML files.");
      return;
    }
    if (isHtml && file.size > MAX_HTML_BYTES) {
      onError?.("HTML file exceeds the 1MB limit.");
      return;
    }
    const text = await file.text();
    if (!isHtml && maxLength !== undefined && text.length > maxLength) {
      onError?.(`File exceeds ${maxLength} characters.`);
      return;
    }
    if (value.trim() && !window.confirm("Replace the current content?")) return;
    const fmt: ContentFormat = isHtml ? "html" : "markdown";
    if (fmt !== format) onFormatChange(fmt);
    onChange(text);
  };

  return (
    <>
      <button
        type="button"
        className={buttonStyles.secondary}
        onClick={() => inputRef.current?.click()}
      >
        Upload file
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={
          htmlUpload
            ? ".md,.markdown,.html,.htm,text/markdown,text/html"
            : ".md,.markdown,text/markdown"
        }
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) importFile(file);
          e.target.value = "";
        }}
      />
    </>
  );
}
