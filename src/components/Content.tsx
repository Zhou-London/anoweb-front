import { Article } from "@/components/Markdown";

/** Renders a stored post/blog body in its declared format. An "html" body is
 * a raw document uploaded by an admin — the backend only accepts the format
 * from admins, and it is rendered as-is, unsanitised. Everything else
 * (including rows without a format) is markdown. */
export default function Content({
  format,
  children,
}: {
  format?: string;
  children: string;
}) {
  if (format === "html") {
    return <div className="html-doc" dangerouslySetInnerHTML={{ __html: children }} />;
  }
  return <Article>{children}</Article>;
}
