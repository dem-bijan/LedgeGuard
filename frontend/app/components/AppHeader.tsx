import type { User } from "../types"
import type { CSSProperties } from "react"

// Gradient is reserved for exactly this one surface -- the brand header --
// rather than sprinkled across cards, so it still reads as a deliberate
// identity mark instead of decoration.
export default function AppHeader({ user, tag }: { user: User; tag?: string }) {
  return (
    <header
      className="reveal relative"
      style={{ "--reveal-delay": "0ms", background: "var(--shell-gradient)" } as CSSProperties}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-5">
        <div className="flex items-center gap-3">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-md text-base font-bold text-amber-foreground shadow-md"
            style={{ background: "var(--amber-gradient)" }}
          >
            L
          </span>
          <span className="font-display text-lg tracking-tight text-shell-foreground">
            LedgerGuard
          </span>
          {tag && (
            <span className="rounded-full bg-shell-foreground/10 px-3 py-1 text-xs font-semibold text-shell-foreground">
              {tag}
            </span>
          )}
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-shell-foreground">{user.fullName}</p>
          <p className="text-xs text-shell-foreground/60">{user.email}</p>
        </div>
      </div>
    </header>
  )
}
