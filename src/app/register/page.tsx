import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card, CardBody, Divider, Link } from "@nowquant/nqui";
import { getCurrentUser } from "@/lib/api/server";
import RegisterForm from "@/components/auth/RegisterForm";
import GoogleButton from "@/components/auth/GoogleButton";

export const metadata: Metadata = {
  title: "Join",
  robots: { index: false },
};

export default async function RegisterPage() {
  const me = await getCurrentUser();
  if (me) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-sm space-y-6 pt-8">
      <h1 className="text-2xl font-semibold tracking-tight">Join</h1>
      <Card>
        <CardBody className="space-y-6">
          <RegisterForm />
          <Divider label="or" />
          <GoogleButton />
        </CardBody>
      </Card>
      <p className="text-center text-sm text-muted">
        Already a member?{" "}
        <Link href="/login" variant="primary">
          Sign in
        </Link>
      </p>
    </div>
  );
}
