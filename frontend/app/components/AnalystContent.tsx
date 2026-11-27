"use client"

import type { User, FlaggedAccount } from "../types"
import { useState, useEffect, type CSSProperties } from "react"
import api from "../lib/api"

export default function AnalystContent({ user }: { user: User }) {
    const [flaggedAccounts, setFlaggedAccounts] = useState<FlaggedAccount[]>([])
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)

    function fetchFlaggedAccounts() {
        api.get("/analyst/flagged-accounts")
            .then((res) => {
                setFlaggedAccounts(res.data)
            })
            .catch((err) => setError(err.response?.data?.detail ?? "Something went wrong"))
            .finally(() => setLoading(false))
    }

    useEffect(fetchFlaggedAccounts, [])

    const initials = user.fullName
        .split(" ")
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()

    const delay = (ms: number): CSSProperties =>
        ({ "--reveal-delay": `${ms}ms` }) as CSSProperties

    return (
        <div className="min-h-screen bg-background">
            <header className="reveal" style={delay(0)}>
                <div className="mx-auto flex max-w-2xl items-center gap-2.5 px-4 py-4">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-foreground">
                        L
                    </span>
                    <span className="text-base font-semibold tracking-tight text-foreground">
                        LedgerGuard
                    </span>
                    <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                        Analyst
                    </span>
                </div>
            </header>

            <div className="mx-auto max-w-2xl px-4 py-12">
                <div className="reveal mb-10 flex items-center gap-4" style={delay(60)}>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-accent-foreground">
                        {initials}
                    </div>
                    <div>
                        <p className="text-lg font-semibold tracking-tight text-foreground">
                            {user.fullName}
                        </p>
                        <p className="text-sm text-muted">{user.email}</p>
                    </div>
                </div>

                <div className="reveal" style={delay(120)}>
                    <h1 className="mb-1 text-2xl font-bold tracking-tight text-foreground">
                        Flagged accounts
                    </h1>
                    <p className="mb-6 text-sm text-muted">
                        Accounts currently held for suspected fraud. Read-only — no transfers happen from here.
                    </p>
                </div>

                {error && (
                    <p className="reveal text-sm text-danger" style={delay(160)}>
                        {error}
                    </p>
                )}

                {loading && (
                    <p className="reveal text-sm text-muted" style={delay(160)}>
                        Loading flagged accounts...
                    </p>
                )}

                {!loading && !error && flaggedAccounts.length === 0 && (
                    <div
                        className="reveal rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted"
                        style={delay(160)}
                    >
                        No accounts are currently flagged.
                    </div>
                )}

                {!loading && flaggedAccounts.length > 0 && (
                    <div className="flex flex-col gap-3">
                        {flaggedAccounts.map((account, i) => (
                            <div
                                key={account.id}
                                className="card-shadow reveal flex items-start gap-4 rounded-[20px] bg-surface p-5"
                                style={delay(160 + i * 50)}
                            >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-soft text-base font-bold text-danger">
                                    !
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-base font-semibold tabular-nums text-foreground">
                                        {account.rib}
                                    </p>
                                    <p className="mt-1 text-sm text-foreground">{account.flaggingReason}</p>
                                    {account.flaggedAt && (
                                        <p className="mt-1 text-xs text-muted">
                                            Flagged {new Date(account.flaggedAt).toLocaleString()}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
