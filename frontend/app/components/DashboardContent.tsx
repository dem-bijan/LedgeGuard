"use client"

import type { User, Account } from "../types"
import { useEffect, useState, type CSSProperties } from "react"
import api from "../lib/api"
import TransfertForm from "./TransferForm"
import PendingTransfers from "./PendingTransfers"
import AppHeader from "./AppHeader"
import RevealText from "./ui/RevealText"
import SpotlightCard from "./ui/SpotlightCard"
import CountUp from "./ui/CountUp"
import { useLiveUpdates } from "../hooks/useLiveUpdates"

export default function DashboardContent({ user }: { user: User }) {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loading, setLoading] = useState(true)

  function fetchAccounts() {
    api
      .get("/accounts")
      .then((res) => {
        setAccounts(res.data)
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchAccounts()
  }, [])
  useLiveUpdates(fetchAccounts)
  // Staggered entrance: each delay() call hands an element its own spot
  // in the same reveal sequence, via the --reveal-delay custom property
  // the .reveal keyframe in globals.css reads.
  const delay = (ms: number): CSSProperties =>
    ({ "--reveal-delay": `${ms}ms` }) as CSSProperties

  return (
    <div className="min-h-screen bg-background">
      <AppHeader user={user} />

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8">
          <RevealText
            as="h1"
            text="Your accounts"
            className="mb-1 font-display text-3xl tracking-tight text-foreground"
          />
          <p className="reveal text-sm text-muted" style={delay(260)}>
            Balances across every account you own
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {loading && (
              <p className="reveal text-sm text-muted" style={delay(100)}>
                Loading accounts...
              </p>
            )}

            {!loading && accounts.length === 0 && (
              <div
                className="reveal rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted"
                style={delay(100)}
              >
                No accounts yet.
              </div>
            )}

            {!loading && accounts.length > 0 && (
              <div className="flex flex-col gap-4">
                {/* Hero tile: the first account gets the "vault" treatment --
                    the one place on this screen that uses the dark shell
                    gradient, so the primary balance reads as the headline
                    number rather than one tile among equals. */}
                <SpotlightCard
                  spotlightColor="var(--amber-2)"
                  className="reveal rounded-lg p-7 text-shell-foreground shadow-lg"
                  style={{ background: "var(--shell-gradient)" }}
                >
                  <p className="text-sm font-medium text-shell-foreground/70">
                    {accounts[0].label}
                  </p>
                  <p className="text-xs tabular-nums text-shell-foreground/50">
                    {accounts[0].rib}
                  </p>
                  <div className="mt-6 flex items-baseline gap-2">
                    <CountUp
                      value={accounts[0].balance}
                      className="font-display text-4xl tracking-tight text-shell-foreground"
                    />
                    <span className="text-sm font-semibold text-amber-2">
                      {accounts[0].currency}
                    </span>
                  </div>
                </SpotlightCard>

                {accounts.length > 1 && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {accounts.slice(1).map((account, i) => (
                      <SpotlightCard
                        key={account.id}
                        className="reveal shadow-sm rounded-lg border border-border bg-surface p-5 transition-shadow hover:shadow-md"
                        style={delay(140 + i * 40)}
                      >
                        <p className="text-sm font-medium text-foreground">
                          {account.label}
                        </p>
                        <p className="text-xs tabular-nums text-muted">
                          {account.rib}
                        </p>
                        <div className="mt-5 flex items-baseline gap-1.5">
                          <CountUp
                            value={account.balance}
                            className="text-2xl font-bold tabular-nums text-steel"
                          />
                          <span className="text-xs font-medium text-muted">
                            {account.currency}
                          </span>
                        </div>
                      </SpotlightCard>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-8">
            <div className="reveal" style={delay(100 + accounts.length * 40 + 40)}>
              <PendingTransfers />
            </div>

            <div className="reveal" style={delay(100 + accounts.length * 40 + 80)}>
              <TransfertForm accounts={accounts} onTransfertSuccess={fetchAccounts}></TransfertForm>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
