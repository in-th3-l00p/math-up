
import { SignedIn, SignedOut, SignInButton, SignUpButton } from "@clerk/nextjs";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="max-w-xl text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Math-Up Theory Studio
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            A focused AI study partner for proofs, problem sets, and abstract
            structures—without the noise. Stay in the flow while you explore
            deep math.
          </p>
        </div>

        <SignedOut>
          <div className="mt-4 flex items-center justify-center gap-3">
            <SignInButton mode="modal">
              <button className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90">
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground">
                Register
              </button>
            </SignUpButton>
          </div>
        </SignedOut>

        <SignedIn>
          <div className="mt-4 flex items-center justify-center">
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              Go to dashboard
            </Link>
          </div>
        </SignedIn>
      </div>
    </main>
  );
}
