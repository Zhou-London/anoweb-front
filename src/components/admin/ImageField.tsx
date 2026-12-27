"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { TextField, UploadButton, toast } from "@nowquant/nqui";
import { uploadImage } from "@/lib/api/client";

/** Image URL input with an upload button that fills the URL from the server. */
export default function ImageField({
  label = "Image URL",
  value,
  onChange,
}: {
  label?: string;
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File) => {
    setUploading(true);
    try {
      onChange(await uploadImage(file));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex items-end gap-2">
      <TextField
        label={label}
        value={value}
        onChange={onChange}
        placeholder="https://"
        className="min-w-0 flex-1"
      />
      <UploadButton
        variant="outline"
        accept={["image/*", ".svg"]}
        isLoading={uploading}
        onSelect={([file]) => {
          if (file) upload(file);
        }}
        startContent={<Upload />}
      >
        Upload
      </UploadButton>
    </div>
  );
}
