import type { Metadata } from "next";
import { Suspense } from "react";
import { Button, Container, Input, Section, Skeleton } from "@/components/ui";
import { signIn, signInWithGoogle } from "@/app/login/actions";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

type LoginSearchParams = Record<string, string | string[] | undefined>;

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  return (
    <Suspense fallback={<LoginPageFallback />}>
      <LoginPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginPageContent({
  searchParams,
}: {
  searchParams: Promise<LoginSearchParams>;
}) {
  const params = await searchParams;
  const requestedNext = Array.isArray(params.next)
    ? params.next[0]
    : params.next;
  const nextPath =
    requestedNext?.startsWith("/") && !requestedNext.startsWith("//")
      ? requestedNext
      : "/admin";
  const error = Array.isArray(params.error) ? params.error[0] : params.error;
  const errorMessage =
    error === "unauthorized"
      ? "You are not authorized to access the staff area."
      : error === "auth_unavailable"
        ? "Staff sign-in is temporarily unavailable."
        : error
          ? "Unable to sign in with those credentials. Please try again."
          : null;
  const googleEnabled =
    process.env.NEXT_PUBLIC_SUPABASE_GOOGLE_ENABLED === "true";

  return (
    <main className="flex flex-1 items-center">
      <Section className="w-full">
        <Container className="max-w-lg">
          <div className="rounded-lg border border-border bg-surface-1 p-6 sm:p-8">
            <p className="type-mono-label text-silver">STAFF ACCESS</p>
            <h1 className="type-h2 mt-2 text-white">Admin Sign In</h1>
            <p className="mt-2 text-sm text-muted">
              Sign in with an account invited to Black Mamba Clan staff.
            </p>
            {errorMessage && (
              <p
                role="alert"
                className="mt-5 rounded-md border border-danger-border bg-danger-bg p-3 text-sm text-danger"
              >
                {errorMessage}
              </p>
            )}
            <form action={signIn} className="mt-6 space-y-4">
              <input type="hidden" name="next" value={nextPath} />
              <Input
                label="Email"
                name="email"
                type="email"
                autoComplete="username"
                required
              />
              <Input
                label="Password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
              <Button type="submit" className="w-full">
                Sign in
              </Button>
            </form>
            {googleEnabled && (
              <form action={signInWithGoogle} className="mt-3">
                <input type="hidden" name="next" value={nextPath} />
                <Button type="submit" variant="secondary" className="w-full">
                  Continue with Google
                </Button>
              </form>
            )}
            <div className="mt-6 border-t border-border pt-5">
              <Button href="/" variant="ghost" size="sm">
                Back to Public Site
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}

function LoginPageFallback() {
  return (
    <main className="flex flex-1 items-center">
      <Section className="w-full">
        <Container className="max-w-lg">
          <div
            role="status"
            aria-label="Loading sign-in form"
            aria-busy="true"
            className="rounded-lg border border-border bg-surface-1 p-6 sm:p-8"
          >
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-4 h-9 w-48" />
            <Skeleton className="mt-3 h-4 w-full" />
            <div className="mt-6 space-y-4">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          </div>
        </Container>
      </Section>
    </main>
  );
}
