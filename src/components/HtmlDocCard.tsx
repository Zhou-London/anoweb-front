"use client";

import { FileCode2 } from "lucide-react";
import { Button, CardRow } from "@nowquant/nqui";

// Attachment card shown in place of the markdown editor while an uploaded
// HTML document is the content (format "html"). The document is not editable
// in place — re-upload to replace it; Remove switches back to an empty
// markdown editor.
export default function HtmlDocCard({
  content,
  onRemove,
}: {
  content: string;
  onRemove: () => void;
}) {
  return (
    <CardRow
      icon={<FileCode2 />}
      iconColor="primary"
      title="HTML document"
      description={`${Math.max(1, Math.round(content.length / 1024))} KB`}
      endContent={
        <Button variant="ghost" color="error" size="sm" onPress={onRemove}>
          Remove
        </Button>
      }
    />
  );
}
