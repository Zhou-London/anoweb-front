import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Card, CardBody, Divider, Link } from "@nowquant/nqui";
import { getCurrentUser } from "@/lib/api/server";
import LoginForm from "@/components/auth/LoginForm";
import GoogleButton from "@/components/auth/GoogleButton";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

export default async function LoginPage() {
  const me = await getCurrentUser();
  if (me) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-sm space-y-6 pt-8">
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <Card>
        <CardBody className="space-y-6">
          <LoginForm />
          <Divider label="or" />
          <GoogleButton />
        </CardBody>
      </Card>
      <p className="text-center text-sm text-muted">
        No account?{" "}
        <Link href="/register" variant="primary">
          Join
        </Link>
      </p>
    </div>
  );
}
