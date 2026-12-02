"use client"

import { useEffect, useState } from "react"
import { PendingTransfer } from "../types"
import api from "../lib/api"
import HoldToConfirm from "./ui/HoldToConfirm"
import CountUp from "./ui/CountUp"
import { useLiveUpdates } from "../hooks/useLiveUpdates"

// Mirrors the backend's COOLING_OFF_PERIOD (ledger.py). The backend
// never sends the window's start, only execute_at -- but execute_at
// really is "requested_at + this constant", so deriving the start as
// executeAt minus this is a real fact, not an invented one.
const COOLING_OFF_WINDOW_MS = 2 * 60 * 1000

// How long a cancelled row shows its stamp before it's actually removed
// from the list -- long enough to read, short enough not to feel stuck.
const STAMP_DISPLAY_MS = 700

function remainingFraction(executeAt: string, now: number): number {
    const deadline = new Date(executeAt).getTime()
    const start = deadline - COOLING_OFF_WINDOW_MS
    const elapsed = now - start
    const fraction = 1 - elapsed / COOLING_OFF_WINDOW_MS
    return Math.min(1, Math.max(0, fraction))
}

export default function PendingTransfers(){
    const [pendingTransfers , setPendingTransfers] = useState<PendingTransfer[]>([])
    const [error, setError] = useState("")
    const [loading , setLoading] = useState(true)
    const [now, setNow] = useState(() => Date.now())
    // Holds a transfer's id for the brief window between "cancel
    // succeeded" and "refetch the list" -- a cancelled transfer stamps
    // its row rather than just vanishing (the ticket-wallet discipline:
    // a cancelled state marks itself, it doesn't silently disappear).
    const [stampedId, setStampedId] = useState<string | null>(null)


    function fetchPendingTransfers(){
         api.get("/pending-transfers")
        .then((res)=>{
            setPendingTransfers(res.data)
        })
        .catch((err)=>{
            setError( err.response?.data?.detail ?? "Something went wrong")
        })
        .finally(()=>{
            setLoading(false)
        })

    }

    useEffect(()=>{
      fetchPendingTransfers()
    }
        ,[])

    useLiveUpdates(fetchPendingTransfers)

    // Ticks the countdown bars live. Real-time is the whole point of the
    // signature move -- a bar that only updated on refetch wouldn't be
    // watchable, just another timestamp.
    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(id)
    }, [])

    function cancelTransfer(id: string) {
        api.post("/pending-transfers/"+id+"/cancel")
        .then(()=>{
            setStampedId(id)
            setTimeout(()=>{
                setStampedId(null)
                fetchPendingTransfers()
            }, STAMP_DISPLAY_MS)
        })
        .catch((err)=>{
            setError( err.response?.data?.detail ?? "Something went wrong")
        })

    }

    return (<div>
        <h1 className="mb-1 font-display text-lg tracking-tight text-foreground">Pending transfers</h1>

        {error && (
          <p className="text-sm text-danger">{error}</p>
        )}

        {!loading && pendingTransfers.length === 0 && (
          <div
            className="reveal rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted">
            No pending transfers.
          </div>
        )}

        {!loading && pendingTransfers.length > 0 && (
          <div className="card-shadow reveal mt-3 divide-y divide-border rounded-lg bg-surface">
            {pendingTransfers.map((transfer) => {
              const fraction = remainingFraction(transfer.executeAt, now)
              const settled = fraction <= 0
              const stamped = stampedId === transfer.id
              return (
                <div
                  key={transfer.id}
                  className="relative overflow-hidden px-5 py-4"
                >
                  {stamped && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-surface/90">
                      <span className="stamp rounded border-2 border-danger px-3 py-1 text-sm font-bold uppercase tracking-wider text-danger">
                        Cancelled
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="flow-arrow text-amber" aria-hidden="true">→</span>
                        <CountUp value={transfer.amount} className="text-xl font-bold tabular-nums text-amber" />
                      </div>
                      <p className="text-xs tabular-nums text-muted">
                        {transfer.toRib}
                      </p>
                      {transfer.description && (
                        <p className="mt-1 text-xs text-muted">{transfer.description}</p>
                      )}
                    </div>
                    <HoldToConfirm
                      onConfirm={() => cancelTransfer(transfer.id)}
                      className="rounded-md px-3 py-1.5 text-xs font-semibold text-muted transition hover:bg-danger-soft hover:text-danger"
                    >
                      Hold to cancel
                    </HoldToConfirm>
                  </div>

                  <div className="mt-3">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
                      <div
                        className="h-full rounded-full bg-amber transition-[width] duration-1000 ease-linear"
                        style={{ width: `${fraction * 100}%` }}
                      />
                    </div>
                    <p className={`mt-1.5 text-xs text-muted ${settled ? "settling" : ""}`}>
                      {settled
                        ? "Settling…"
                        : `Available at ${new Date(transfer.executeAt).toLocaleTimeString()}`}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        )}

    </div>)
}
