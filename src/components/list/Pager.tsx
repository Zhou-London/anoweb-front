"use client";

import { Pagination } from "@nowquant/nqui";
import { useNavigate } from "@/components/Providers";
import { buildQuery } from "@/lib/query";

/** Numbered pager that rewrites `?page=` on `path`, keeping `query`. Page 1
 * drops the parameter so default views keep clean URLs. */
export default function Pager({
  page,
  totalPages,
  path,
  query = {},
}: {
  page: number;
  totalPages: number;
  path: string;
  query?: Record<string, string | number | null | undefined>;
}) {
  const navigate = useNavigate();
  if (totalPages <= 1) return null;

  return (
    <Pagination
      page={page}
      total={totalPages}
      onChange={(n) => navigate(`${path}${buildQuery({ ...query, page: n > 1 ? n : undefined })}`)}
      className="justify-center pt-2"
    />
  );
}
