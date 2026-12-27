"use client";

import { useRef, useState } from "react";
import { ImagePlus } from "lucide-react";
import {
  EmptyState,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextArea,
  UploadButton,
  toast,
} from "@nowquant/nqui";
import Markdown from "@/components/Markdown";
import { uploadImage } from "@/lib/api/client";

// Markdown text area with a Write/Preview switch. HTML-format bodies never
// pass through here — they are admin-uploaded documents, shown as an
// attachment card by the forms (see FileImportButton / HtmlDocCard).
export default function MarkdownEditor({
  label,
  value,
  onChange,
  rows = 12,
  maxLength,
  placeholder,
  isRequired,
  imageUpload = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
  isRequired?: boolean;
  /** Show an Image button that uploads files and inserts them at the cursor. */
  imageUpload?: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const insertAtCursor = (snippet: string) => {
    const ta = boxRef.current?.querySelector("textarea");
    const start = ta?.selectionStart ?? value.length;
    const end = ta?.selectionEnd ?? start;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const pad = before && !before.endsWith("\n") ? "\n\n" : "";
    const text = `${pad}${snippet}\n`;
    onChange(before + text + after);
    requestAnimationFrame(() => {
      if (!ta) return;
      ta.focus();
      const pos = start + text.length;
      ta.setSelectionRange(pos, pos);
    });
  };

  const upload = async (files: File[]) => {
    setUploading(true);
    // Upload everything first, then insert once — insertAtCursor reads the
    // current `value`, so back-to-back inserts would clobber each other.
    const urls: string[] = [];
    let failure: string | null = null;
    for (const file of files) {
      try {
        urls.push(await uploadImage(file));
      } catch (err) {
        failure = err instanceof Error ? err.message : "Upload failed.";
        break;
      }
    }
    if (urls.length) insertAtCursor(urls.map((u) => `![](${u})`).join("\n"));
    if (failure) toast.error(failure);
    setUploading(false);
  };

  return (
    <Tabs variant="segmented" size="sm" className="gap-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabList aria-label={`${label} mode`}>
          <Tab id="write">Write</Tab>
          <Tab id="preview">Preview</Tab>
        </TabList>
        <div className="flex items-center gap-2">
          {maxLength !== undefined && (
            <span className="numeric text-xs text-subtle">
              {value.length}/{maxLength}
            </span>
          )}
          {imageUpload && (
            <UploadButton
              size="sm"
              variant="ghost"
              accept={["image/*", ".svg"]}
              multiple
              isLoading={uploading}
              onSelect={upload}
              startContent={<ImagePlus />}
            >
              Image
            </UploadButton>
          )}
        </div>
      </div>
      <TabPanel id="write">
        <div ref={boxRef}>
          <TextArea
            aria-label={label}
            value={value}
            onChange={onChange}
            rows={rows}
            maxLength={maxLength}
            placeholder={placeholder}
            isRequired={isRequired}
            className="font-mono"
          />
        </div>
      </TabPanel>
      <TabPanel id="preview">
        <div className="min-h-32 rounded-lg border border-border bg-surface px-4 py-4 text-sm">
          {value.trim() ? (
            <Markdown>{value}</Markdown>
          ) : (
            <EmptyState size="sm" title="Nothing to preview" />
          )}
        </div>
      </TabPanel>
    </Tabs>
  );
}
