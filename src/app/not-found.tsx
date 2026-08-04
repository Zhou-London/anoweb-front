import { LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-6xl font-semibold text-accent">404</p>
      <p className="text-muted">This page does not exist.</p>
      <LinkButton href="/">Go home</LinkButton>
    </div>
  );
}
