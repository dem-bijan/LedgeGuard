"use client"

import { useRouter } from "next/navigation"
import api from "../lib/api"
import { setCredentials } from "../store/authSlice"
import { useDispatch } from "react-redux"
import { useState } from "react"
import AuthShell from "../components/AuthShell"
import RevealText from "../components/ui/RevealText"

export default function Login() {
  const dispatch = useDispatch()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    // /login only sets the auth cookie (httpOnly -- JS can't read it);
    // it doesn't return who the user is. The follow-up /me call is how
    // we actually find out, and its response arrives pre-mapped to
    // camelCase via the interceptor in lib/api.ts.
    api.post("/login", { email, password })
      .then(() => api.get("/me"))
      .then((res) => {
        dispatch(setCredentials({ user: res.data }))
        router.push("/")
      })
      .catch(() => setError("Invalid email or password"))
  }

  return (
    <AuthShell>
      <div className="reveal flex items-center gap-2.5" style={{ "--reveal-delay": "0ms" } as React.CSSProperties}>
        <span
          className="flex h-7 w-7 items-center justify-center rounded-md text-sm font-bold text-amber-foreground"
          style={{ background: "var(--amber-gradient)" }}
        >
          L
        </span>
        <span className="font-display text-base tracking-tight text-foreground">
          LedgerGuard
        </span>
      </div>

      <div
        className="shadow-lg reveal w-full max-w-sm rounded-lg bg-surface p-8"
        style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
      >
        <RevealText
          as="h1"
          text="Welcome back"
          className="mb-1 font-display text-xl tracking-tight text-foreground"
        />
        <p className="mb-6 text-sm text-muted">
          Log in to your account
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium text-foreground">
              Email
            </label>
            <input
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="you@example.com"
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/15"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium text-foreground">
              Password
            </label>
            <input
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="••••••••"
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/15"
            />
          </div>

          {error && (
            <p className="text-sm text-danger">{error}</p>
          )}

          <button
            type="submit"
            className="mt-2 rounded-md px-5 py-2.5 text-sm font-semibold text-amber-foreground transition hover:opacity-90"
            style={{ background: "var(--amber-gradient)" }}
          >
            Log in
          </button>
        </form>
      </div>
    </AuthShell>
  )
}
