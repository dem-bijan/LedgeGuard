"use client"

import { useEffect, useState } from "react"
import { PendingTransfer } from "../types"
import api from "../lib/api"

// Mirrors the backend's COOLING_OFF_PERIOD (ledger.py). The backend
// never sends the window's start, only execute_at -- but execute_at
// really is "requested_at + this constant", so deriving the start as
// executeAt minus this is a real fact, not an invented one.
const COOLING_OFF_WINDOW_MS = 2 * 60 * 1000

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

    useEffect(()=>fetchPendingTransfers()
        ,[])

    // Ticks the countdown bars live. Real-time is the whole point of the
    // signature move -- a bar that only updated on refetch wouldn't be
    // watchable, just another timestamp.
    useEffect(() => {
        const id = setInterval(() => setNow(Date.now()), 1000)
        return () => clearInterval(id)
    }, [])

    function cancelTransfer(id: string) {
        api.post("/pending-transfers/"+id+"/cancel")
        .then(fetchPendingTransfers)
        .catch((err)=>{
            setError( err.response?.data?.detail ?? "Something went wrong")
        })

    }

    return (<div>
        <h1 className="mb-1 text-xl font-bold tracking-tight text-foreground">Pending transfers</h1>

        {error && (
          <p className="text-sm text-danger">{error}</p>
        )}

        {!loading && pendingTransfers.length === 0 && (
          <div
            className="reveal rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
            No pending transfers.
          </div>
        )}

        {!loading && pendingTransfers.length > 0 && (
          <div className="mb-10 flex flex-col gap-3">
            {pendingTransfers.map((transfer) => {
              const fraction = remainingFraction(transfer.executeAt, now)
              const settled = fraction <= 0
              return (
                <div
                  key={transfer.id}
                  className="card-shadow reveal rounded-[20px] bg-surface p-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xl font-bold tabular-nums text-foreground">
                        {transfer.amount}
                      </p>
                      <p className="text-xs tabular-nums text-muted">
                        {transfer.toRib}
                      </p>
                      {transfer.description && (
                        <p className="mt-1 text-xs text-muted">{transfer.description}</p>
                      )}
                    </div>
                    <button
                      onClick={() => cancelTransfer(transfer.id)}
                      className="rounded-full px-4 py-1.5 text-xs font-semibold text-muted transition hover:bg-danger-soft hover:text-danger"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="mt-4">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-background">
                      <div
                        className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear"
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
