import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import type { Project } from "@/lib/api/types";
import NewThreadForm from "@/components/forum/NewThreadForm";
import { PageTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "New discussion",
  robots: { index: false },
};

export default async function NewThreadPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/login?next=/forum/new");

  const projects = (await tryGet<Project[]>("/api/project")) ?? [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageTitle>New discussion</PageTitle>
      <NewThreadForm projects={projects} htmlUpload={me.is_admin} />
    </div>
  );
}
