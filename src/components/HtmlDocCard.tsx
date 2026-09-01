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
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium">HTML document</p>
        <p className="text-xs text-muted">{Math.max(1, Math.round(content.length / 1024))} KB</p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="shrink-0 text-sm text-danger hover:underline"
      >
        Remove
      </button>
    </div>
  );
}
