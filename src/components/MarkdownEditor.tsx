"use client";

import { useState } from "react";
import Markdown from "@/components/Markdown";
import { Textarea } from "@/components/form";

// Textarea with a Write/Preview toggle for markdown content.
export default function MarkdownEditor({
  id,
  value,
  onChange,
  rows = 12,
  maxLength,
  placeholder,
  required,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  maxLength?: number;
  placeholder?: string;
  required?: boolean;
}) {
  const [preview, setPreview] = useState(false);

  const tab = (active: boolean) =>
    `rounded-full px-3 py-1 text-xs font-medium transition-colors ${
      active ? "bg-accent-soft text-accent" : "text-muted hover:text-fg"
    }`;

  return (
    <div className="rounded-lg border border-border">
      <div className="flex items-center gap-1 border-b border-border px-2 py-1.5">
        <button
          type="button"
          className={tab(!preview)}
          onClick={() => setPreview(false)}
          aria-pressed={!preview}
        >
          Write
        </button>
        <button
          type="button"
          className={tab(preview)}
          onClick={() => setPreview(true)}
          aria-pressed={preview}
        >
          Preview
        </button>
        {maxLength !== undefined && (
          <span className="ml-auto pr-1 text-xs text-muted">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
      {preview ? (
        <div
          className="max-h-[32rem] overflow-y-auto px-4 py-3 text-sm"
          style={{ minHeight: `${rows * 1.6}em` }}
        >
          {value.trim() ? (
            <Markdown>{value}</Markdown>
          ) : (
            <p className="text-muted">Nothing to preview.</p>
          )}
        </div>
      ) : (
        <Textarea
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={rows}
          maxLength={maxLength}
          placeholder={placeholder}
          required={required}
          className="!rounded-lg !border-0 focus:!ring-0"
        />
      )}
    </div>
  );
}
