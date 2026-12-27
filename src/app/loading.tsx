import { Spinner } from "@nowquant/nqui";

export default function Loading() {
  return (
    <div className="flex justify-center py-24" role="status" aria-label="Loading">
      <Spinner size="lg" color="muted" />
    </div>
  );
}
