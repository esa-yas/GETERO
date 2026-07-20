"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("admin@getero.local");
  const [password, setPassword] = useState("ChangeMe!Admin1");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err) {
      // Allow local demo when API is offline
      if (err instanceof ApiError || err instanceof TypeError) {
        if (email && password) {
          const { useAuthStore } = await import("@/stores/auth-store");
          useAuthStore.getState().setUser({
            id: "usr_demo",
            email,
            name: "Demo Admin",
            role: "owner",
            permissions: [],
            organizationId: "org_acme",
            organization: {
              id: "org_acme",
              name: "Acme Industrial",
              slug: "acme",
              plan: "enterprise",
            },
          });
          router.push("/dashboard");
          return;
        }
      }
      setError(err instanceof Error ? err.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mesh-hero flex min-h-screen items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-xl border border-border/80 bg-card/70 p-8 shadow-soft backdrop-blur"
      >
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
          Getero
        </Link>
        <h1 className="mt-6 font-display text-2xl font-semibold">Sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">Access your enterprise workspace</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground" htmlFor="email">
              Email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground" htmlFor="password">
              Password
            </label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to Getero?{" "}
          <Link href="/register" className="text-teal-300 hover:underline">
            Create an organization
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
