"use client"

import type { User, AccountDetail,AccountFlowEdge, TransactionEntry } from "../types"
import { useEffect, useState, type CSSProperties } from "react"
import Link from "next/link"
import api from "../lib/api"
import AppHeader from "./AppHeader"
import RevealText from "./ui/RevealText"
import SpotlightCard from "./ui/SpotlightCard"
import CountUp from "./ui/CountUp"
import FlowGraph from "./ui/FlowGraph"

const PAGE_SIZE = 20

export default function AccountDetailContent({ user, accountId }: { user: User; accountId: string }) {
    const [detail, setDetail] = useState<AccountDetail | null>(null)
    const [transactions, setTransactions] = useState<TransactionEntry[]>([])
    const [offset, setOffset] = useState(0)
    const [hasMore, setHasMore] = useState(true)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)
    const [loadingMore, setLoadingMore] = useState(false)
    const [flowEdges, setFlowEdges] = useState<AccountFlowEdge[]>([])
    const [flowEdgesLoaded, setFlowEdgesLoaded] = useState(false)
    const [flowsError, setFlowsError] = useState("")

    function fetchDetail(nextOffset: number) {
        api.get(`/analyst/account/${accountId}/transactions?limit=${PAGE_SIZE}&offset=${nextOffset}`)
            .then((res) => {
                const page: AccountDetail = res.data
                setDetail(page)
                setTransactions((prev) => (nextOffset === 0 ? page.transactions : [...prev, ...page.transactions]))
                setOffset(nextOffset + page.transactions.length)
                setHasMore(page.transactions.length === PAGE_SIZE)
            })
            .catch((err) => setError(err.response?.data?.detail ?? "Something went wrong"))
            .finally(() => {
                setLoading(false)
                setLoadingMore(false)
            })
    }

    function fetchFlowEdges(){
        api.get(`/analyst/account/${accountId}/flows`)
            .then((res) => {
                const sorted = [...res.data].sort(
                    (a: AccountFlowEdge, b: AccountFlowEdge) => parseFloat(b.totalAmount) - parseFloat(a.totalAmount)
                )
                setFlowEdges(sorted)
            })
            .catch((err) => setFlowsError(err.response?.data?.detail ?? "Something went wrong"))
            .finally(() => setFlowEdgesLoaded(true))
    }

    useEffect(() => {
        fetchDetail(0)
        fetchFlowEdges()
    }, [accountId])

    function loadMore() {
        setLoadingMore(true)
        fetchDetail(offset)
    }

    const delay = (ms: number): CSSProperties =>
        ({ "--reveal-delay": `${ms}ms` }) as CSSProperties

    return (
        <div className="min-h-screen bg-background">
            <AppHeader user={user} tag="Analyst" />

            <div className="mx-auto max-w-4xl px-6 py-10">
                <Link
                    href="/analyst/accounts"
                    className="reveal mb-6 inline-block text-sm font-medium text-steel transition hover:underline"
                    style={delay(0)}
                >
                    ← All accounts
                </Link>

                {error && (
                    <p className="reveal text-sm text-danger" style={delay(100)}>
                        {error}
                    </p>
                )}

                {loading && (
                    <p className="reveal text-sm text-muted" style={delay(100)}>
                        Loading account...
                    </p>
                )}

                {!loading && detail && (
                    <>
                        <SpotlightCard
                            spotlightColor={detail.flagged ? "var(--danger)" : "var(--amber-2)"}
                            className="reveal rounded-lg p-7 text-shell-foreground shadow-lg"
                            style={{ ...delay(60), background: "var(--shell-gradient)" } as CSSProperties}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-shell-foreground/70">
                                        {detail.label}
                                    </p>
                                    <p className="text-xs tabular-nums text-shell-foreground/50">
                                        {detail.rib}
                                    </p>
                                </div>
                                {detail.flagged && (
                                    <span className="rounded-full bg-danger-soft px-3 py-1 text-xs font-semibold text-danger">
                                        Flagged
                                    </span>
                                )}
                            </div>
                            <div className="mt-6 flex items-baseline gap-2">
                                <CountUp
                                    value={detail.balance}
                                    className="font-display text-4xl tracking-tight text-shell-foreground"
                                />
                                <span className="text-sm font-semibold text-amber-2">
                                    {detail.currency}
                                </span>
                            </div>
                            <div className="mt-6 border-t border-shell-foreground/10 pt-4 text-sm text-shell-foreground/70">
                                <p>{detail.ownerName} · {detail.ownerEmail}</p>
                                {detail.flagged && detail.flaggingReason && (
                                    <p className="mt-1 text-shell-foreground/60">
                                        {detail.flaggingReason}
                                        {detail.flaggedAt && ` — ${new Date(detail.flaggedAt).toLocaleString()}`}
                                    </p>
                                )}
                            </div>
                        </SpotlightCard>

                        <h2 className="reveal mb-1 mt-10 font-display text-lg tracking-tight text-foreground" style={delay(100)}>
                            Money flow
                        </h2>

                        {flowsError && (
                            <p className="reveal text-sm text-danger" style={delay(110)}>
                                {flowsError}
                            </p>
                        )}

                        {!flowsError && flowEdgesLoaded && (
                            <div className="reveal mt-3" style={delay(110)}>
                                <FlowGraph flows={flowEdges} centerLabel={detail.rib} centerSublabel={detail.label} />
                            </div>
                        )}

                        <h2 className="reveal mb-1 mt-10 font-display text-lg tracking-tight text-foreground" style={delay(120)}>
                            Transaction history
                        </h2>

                        {transactions.length === 0 && (
                            <div className="reveal mt-3 rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted" style={delay(140)}>
                                No transactions on this account yet.
                            </div>
                        )}

                        {transactions.length > 0 && (
                            <div className="card-shadow reveal mt-3 divide-y divide-border rounded-lg bg-surface" style={delay(140)}>
                                {transactions.map((entry) => {
                                    const isOutgoing = parseFloat(entry.amount) < 0
                                    return (
                                        <div key={entry.id} className="flex items-center justify-between gap-4 px-5 py-4">
                                            <div className="min-w-0">
                                                <p className="truncate text-sm text-foreground">
                                                    {entry.description || "—"}
                                                </p>
                                                <p className="text-xs text-muted">
                                                    {new Date(entry.createdAt).toLocaleString()}
                                                </p>
                                            </div>
                                            <CountUp
                                                value={entry.amount}
                                                className={`shrink-0 text-sm font-bold tabular-nums ${isOutgoing ? "text-danger" : "text-steel"}`}
                                            />
                                        </div>
                                    )
                                })}
                            </div>
                        )}

                        {hasMore && transactions.length > 0 && (
                            <div className="reveal mt-5 text-center" style={delay(180)}>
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
                    </>
                )}
            </div>
        </div>
    )
}
