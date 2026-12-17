"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import api from "../lib/api"
import AuthShell from "../components/AuthShell"
import RevealText from "../components/ui/RevealText"



export default function Register(){
    const [fullName,setFullName] = useState("")
    const [email,setEmail] = useState("")
    const [role , setRole]= useState("customer")
    const [password,setPassword] = useState("")
    const [error,setError] = useState("")

    const router = useRouter()
    
    
    function SubmitHandler(e:React.FormEvent){
        e.preventDefault()
        // full_name: fullName because the backend expects snake_case;
        // email/password need no translation since they're spelled the
        // same on both sides.
        api.post("/register" , {full_name: fullName ,email, password , role })
        .then(()=>{
            // Registering doesn't log you in -- /register never sets the
            // auth cookie, only /login does. Sending the user to log in
            // manually here (rather than auto-chaining into /login) was
            // a deliberate, simpler choice over the alternative.
            router.push("/login")
        })
        .catch(()=>setError("Something wrong happened..."))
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
          text="Create your account"
          className="mb-1 font-display text-xl tracking-tight text-foreground"
        />
        <p className="mb-6 text-sm text-muted">
          Sign up for LedgerGuard
        </p>

        <form onSubmit={SubmitHandler} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="fullName" className="text-sm font-medium text-foreground">
              Name
            </label>
            <input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name"
              className="rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/15"
            />
          </div>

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
          <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium text-foreground">Role</span>
              <div className="flex gap-4">
                <span className="flex items-center gap-1.5">
                  <input type="radio" id="role-customer" name="role" value="customer" checked={role === "customer"} onChange={() => setRole("customer")} className="accent-amber" />
                  <label htmlFor="role-customer" className="text-sm text-foreground">Customer</label>
                </span>
                <span className="flex items-center gap-1.5">
                  <input type="radio" id="role-analyst" name="role" value="analyst" checked={role === "analyst"} onChange={() => setRole("analyst")} className="accent-amber" />
                  <label htmlFor="role-analyst" className="text-sm text-foreground">Analyst</label>
                </span>
              </div>
          </div>

          {error && (
            <p className="text-sm text-danger">{error}</p>
          )}

          <button
            type="submit"
            className="mt-2 rounded-md px-5 py-2.5 text-sm font-semibold text-amber-foreground transition hover:opacity-90"
            style={{ background: "var(--amber-gradient)" }}
          >
            Sign up
          </button>
        </form>
      </div>
    </AuthShell>
    )
    }
