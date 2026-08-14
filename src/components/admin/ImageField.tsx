"use client";

import { useRef, useState } from "react";
import { uploadImage } from "@/lib/api/client";
import { buttonStyles } from "@/components/ui";
import { Input, Label } from "@/components/form";

/** Image URL input with an upload button that fills the URL from the server. */
export default function ImageField({
  id,
  label = "Image URL",
  value,
  onChange,
  onError,
}: {
  id: string;
  label?: string;
  value: string;
  onChange: (url: string) => void;
  onError: (message: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      onError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-3">
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className={`${buttonStyles.secondary} shrink-0`}
        >
          {uploading ? "Uploading…" : "Upload"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,.svg"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload(f);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
