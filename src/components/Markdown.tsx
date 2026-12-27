"use client";

import { Markdown as NqMarkdown, MarkdownViewer } from "@nowquant/nqui/markdown";
import remarkMath from "remark-math";
import remarkBreaks from "remark-breaks";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import "katex/dist/katex.min.css";

const remark = [remarkMath];
const remarkWithBreaks = [remarkMath, remarkBreaks];
const rehype = [rehypeKatex, rehypeHighlight];

/** Reading view for a whole document: blog post, thread body, policy page. */
export function Article({ children, className }: { children: string; className?: string }) {
  return (
    <MarkdownViewer remarkPlugins={remark} rehypePlugins={rehype} className={className}>
      {children}
    </MarkdownViewer>
  );
}

/** Compact rendering for cards, previews and comments. `breaks` keeps single
 * newlines, for comments written before the editor produced markdown. */
export default function Markdown({
  children,
  className,
  breaks = false,
}: {
  children: string;
  className?: string;
  breaks?: boolean;
}) {
  return (
    <NqMarkdown
      remarkPlugins={breaks ? remarkWithBreaks : remark}
      rehypePlugins={rehype}
      className={className}
    >
      {children}
    </NqMarkdown>
  );
}
