"use client"

import type { User, AnalystAccount } from "../types"
import { useEffect, useState, type CSSProperties } from "react"
import Link from "next/link"
import api from "../lib/api"
import AppHeader from "./AppHeader"
import RevealText from "./ui/RevealText"
import SpotlightCard from "./ui/SpotlightCard"
import CountUp from "./ui/CountUp"

const PAGE_SIZE = 20

export default function AnalystAccountsContent({ user }: { user: User }) {
    const [accounts, setAccounts] = useState<AnalystAccount[]>([])
    const [offset, setOffset] = useState(0)
    const [hasMore, setHasMore] = useState(true)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)

    function fetchAccounts(nextOffset: number) {
        api.get(`/analyst/accounts?limit=${PAGE_SIZE}&offset=${nextOffset}`)
            .then((res) => {
                const page: AnalystAccount[] = res.data
                setAccounts((prev) => (nextOffset === 0 ? page : [...prev, ...page]))
                setOffset(nextOffset + page.length)
                setHasMore(page.length === PAGE_SIZE)
            })
            .catch((err) => setError(err.response?.data?.detail ?? "Something went wrong"))
            .finally(() => {
                setLoading(false)
                setLoadingMore(false)
            })
    }

    useEffect(() => {
        fetchAccounts(0)
    }, [])

    function loadMore() {
        setLoadingMore(true)
        fetchAccounts(offset)
    }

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
                            text="All accounts"
                            className="mb-1 font-display text-3xl tracking-tight text-foreground"
                        />
                        <p className="reveal text-sm text-muted" style={delay(260)}>
                            Every account on the ledger, owner included. Read-only.
                        </p>
                    </div>
                    <Link
                        href="/analyst"
                        className="reveal text-sm font-medium text-steel transition hover:underline"
                        style={delay(100)}
                    >
                        View flagged only →
                    </Link>
                </div>

                {error && (
                    <p className="reveal text-sm text-danger" style={delay(100)}>
                        {error}
                    </p>
                )}

                {loading && (
                    <p className="reveal text-sm text-muted" style={delay(100)}>
                        Loading accounts...
                    </p>
                )}

                {!loading && !error && accounts.length === 0 && (
                    <div
                        className="reveal rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted"
                        style={delay(100)}
                    >
                        No accounts found.
                    </div>
                )}

                {!loading && accounts.length > 0 && (
                    <div className="card-shadow reveal divide-y divide-border rounded-lg bg-surface" style={delay(100)}>
                        {accounts.map((account) => (
                            <Link
                                key={account.id}
                                href={`/analyst/accounts/${account.id}`}
                                className="flex items-center justify-between gap-4 px-5 py-4 transition hover:bg-background"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    {account.flagged && (
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-danger-soft text-xs font-bold text-danger">
                                            !
                                        </span>
                                    )}
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-foreground">
                                            {account.label}
                                        </p>
                                        <p className="truncate text-xs tabular-nums text-muted">
                                            {account.rib}
                                        </p>
                                        <p className="truncate text-xs text-muted">
                                            {account.ownerName} · {account.ownerEmail}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex shrink-0 items-baseline gap-1.5">
                                    <CountUp
                                        value={account.balance}
                                        className="text-lg font-bold tabular-nums text-steel"
                                    />
                                    <span className="text-xs font-medium text-muted">
                                        {account.currency}
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {!loading && hasMore && accounts.length > 0 && (
                    <div className="reveal mt-5 text-center" style={delay(140)}>
                        <button
                            type="button"
                            onClick={loadMore}
                            disabled={loadingMore}
                            className="rounded-md border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition hover:bg-background disabled:opacity-50"
                        >
                            {loadingMore ? "Loading..." : "Load more"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}
