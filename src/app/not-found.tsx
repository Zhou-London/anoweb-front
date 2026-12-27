import { EmptyState } from "@nowquant/nqui";
import { Compass } from "lucide-react";
import { LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <EmptyState
      size="lg"
      icon={<Compass />}
      title="Page not found"
      actions={<LinkButton href="/">Home</LinkButton>}
      className="py-24"
    />
  );
}
