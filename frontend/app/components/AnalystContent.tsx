"use client"

import type { User, FlaggedAccount } from "../types"
import { useState, useEffect, type CSSProperties } from "react"
import Link from "next/link"
import api from "../lib/api"
import AppHeader from "./AppHeader"
import RevealText from "./ui/RevealText"
import SpotlightCard from "./ui/SpotlightCard"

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

    const delay = (ms: number): CSSProperties =>
        ({ "--reveal-delay": `${ms}ms` }) as CSSProperties

    return (
        <div className="min-h-screen bg-background">
            <AppHeader user={user} tag="Analyst" />

            <div className="mx-auto max-w-7xl px-6 py-10">
                <div className="mb-8 flex items-end justify-between gap-4">
                    <div>
                        <RevealText
                            as="h1"
                            text="Flagged accounts"
                            className="mb-1 font-display text-3xl tracking-tight text-foreground"
                        />
                        <p className="reveal text-sm text-muted" style={delay(260)}>
                            Accounts currently held for suspected fraud. Read-only — no transfers happen from here.
                        </p>
                    </div>
                    <Link
                        href="/analyst/accounts"
                        className="reveal text-sm font-medium text-steel transition hover:underline"
                        style={delay(100)}
                    >
                        View all accounts →
                    </Link>
                </div>

                {error && (
                    <p className="reveal text-sm text-danger" style={delay(100)}>
                        {error}
                    </p>
                )}

                {loading && (
                    <p className="reveal text-sm text-muted" style={delay(100)}>
                        Loading flagged accounts...
                    </p>
                )}

                {!loading && !error && flaggedAccounts.length === 0 && (
                    <div
                        className="reveal rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted"
                        style={delay(100)}
                    >
                        No accounts are currently flagged.
                    </div>
                )}

                {!loading && flaggedAccounts.length > 0 && (
                    <div className="grid gap-4 sm:grid-cols-2">
                        {flaggedAccounts.map((account, i) => (
                            <SpotlightCard
                                key={account.id}
                                spotlightColor="var(--danger)"
                                className="reveal shadow-sm flex items-start gap-4 rounded-lg border border-border bg-surface p-5 transition-shadow hover:shadow-md"
                                style={delay(100 + i * 40)}
                            >
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-danger-soft text-sm font-bold text-danger">
                                    !
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold tabular-nums text-foreground">
                                        {account.rib}
                                    </p>
                                    <p className="mt-1 text-sm text-muted">{account.flaggingReason}</p>
                                    {account.flaggedAt && (
                                        <p className="mt-1 text-xs text-muted">
                                            Flagged {new Date(account.flaggedAt).toLocaleString()}
                                        </p>
                                    )}
                                </div>
                            </SpotlightCard>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
