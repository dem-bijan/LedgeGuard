import type { ReactNode } from "react"

// Split composition instead of a centered card: a real product panel on
// the right (hidden below lg, where there's no room to do it justice)
// carries the brand and trust story, so the form on the left can stay
// purely functional.
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col items-center justify-center gap-8 bg-background px-4 py-16">
        {children}
      </div>

      <div
        className="relative hidden flex-col justify-between overflow-hidden px-12 py-16 lg:flex"
        style={{ background: "var(--shell-gradient)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full"
          style={{ background: "var(--amber-gradient)", opacity: 0.18, filter: "blur(48px)" }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full"
          style={{ background: "var(--steel)", opacity: 0.16, filter: "blur(64px)" }}
        />

        <div className="relative z-10 flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-md text-base font-bold text-amber-foreground shadow-lg"
            style={{ background: "var(--amber-gradient)" }}
          >
            L
          </span>
          <span className="font-display text-lg tracking-tight text-shell-foreground">
            LedgerGuard
          </span>
        </div>

        <div className="relative z-10 max-w-sm">
          <h2 className="mb-5 font-display text-3xl leading-tight tracking-tight text-shell-foreground">
            A secure, auditable ledger for everyday banking.
          </h2>
          <ul className="flex flex-col gap-3 text-sm text-shell-foreground/70">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
              Every transfer sits in a cooling-off window before it settles, and can be cancelled
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
              Flagged recipients require explicit confirmation before money moves
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
              Suspicious activity is reviewed independently by an analyst
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-shell-foreground/50">LedgerGuard</p>
      </div>
    </div>
  )
}
