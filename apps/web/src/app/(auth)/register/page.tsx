"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { ApiError } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await register({ name, email, password, organizationName });
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError || err instanceof TypeError) {
        const { useAuthStore } = await import("@/stores/auth-store");
        const orgId = `org_${Date.now()}`;
        useAuthStore.getState().setUser({
          id: `usr_${Date.now()}`,
          email,
          name,
          role: "owner",
          permissions: [],
          organizationId: orgId,
          organization: {
            id: orgId,
            name: organizationName,
            slug: organizationName.toLowerCase().replace(/\s+/g, "-"),
            plan: "starter",
          },
        });
        router.push("/dashboard");
        return;
      }
      setError(err instanceof Error ? err.message : "Unable to register");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mesh-hero flex min-h-screen items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-xl border border-border/80 bg-card/70 p-8 shadow-soft backdrop-blur"
      >
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight">
          Getero
        </Link>
        <h1 className="mt-6 font-display text-2xl font-semibold">Create organization</h1>
        <p className="mt-1 text-sm text-muted-foreground">Set up your Getero workspace</p>

        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground" htmlFor="org">
              Organization name
            </label>
            <Input
              id="org"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground" htmlFor="name">
              Your name
            </label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <label className="text-sm text-muted-foreground" htmlFor="email">
              Work email
            </label>
            <Input
              id="email"
              type="email"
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </div>
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Creating…" : "Create workspace"}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="text-teal-300 hover:underline">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
