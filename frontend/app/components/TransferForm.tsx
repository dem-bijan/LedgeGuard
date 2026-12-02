"use client"
import api from "../lib/api"
import { useRef, useState } from "react"
import { Account ,TransferRequest } from "../types"
import HoldToConfirm from "./ui/HoldToConfirm"



export default function TransfertForm({accounts,onTransfertSuccess}:{accounts:Account[],onTransfertSuccess:()=>void}){
    const formRef = useRef<HTMLFormElement>(null)
    const [idempotencyKey,setIdempotencyKey] = useState(()=>crypto.randomUUID())
    const [amount,setAmount] = useState("")
    const [fromRib , setFromRib] = useState("")
    const [toRib , setToRib] = useState("")
    const [description, setDescription] = useState("")
    const [error, setError] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [flagged, setFlagged] = useState(false)


    function submitTransfer(confirmation:boolean) {
        setSubmitting(true)
        setError("")
        const requested :TransferRequest = {
            idempotency_key: idempotencyKey,
            from_rib: fromRib,
            to_rib:toRib,
            amount: String(amount),
            description: description,
            confirm_flagged_recipient: confirmation
        }
        api.post("/transfer", requested)
        .then(()=>{
            setIdempotencyKey(crypto.randomUUID())
            onTransfertSuccess()
            setToRib("")
            setAmount("")
            setDescription("")
        })
        .catch((err)=>{
            if (! confirmation &&err.response?.status === 428){
                setFlagged(true)
            }
            setError(err.response?.data?.detail ?? "Network error")})
        .finally(()=>{
            setSubmitting(false)
            if (confirmation) {
                setFlagged(false)
            }
        })

    }


    function onSubmit(e:React.FormEvent){
        // The hold-to-confirm button is the real submit action; this
        // only stops Enter-in-a-field from bypassing the hold.
        e.preventDefault()
    }

    return (
        <form
            ref={formRef}
            onSubmit={onSubmit}
            className="card-shadow flex flex-col gap-4 rounded-lg bg-surface p-6"
        >
            <h2 className="font-display text-base tracking-tight text-foreground">
                Send money
            </h2>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="fromRib" className="text-sm font-medium text-foreground">
                    From
                </label>
                <select
                    id="fromRib"
                    value={fromRib}
                    onChange={(e) => setFromRib(e.target.value)}
                    required
                    className="rounded border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/15"
                >
                    <option value="" disabled>
                        Select an account
                    </option>
                    {accounts.map((account) => (
                        <option key={account.id} value={account.rib}>
                            {account.label} — {account.balance} {account.currency}
                        </option>
                    ))}
                </select>
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="toRib" className="text-sm font-medium text-foreground">
                    To (RIB)
                </label>
                <input
                    id="toRib"
                    value={toRib}
                    onChange={(e) => setToRib(e.target.value)}
                    placeholder="24-digit RIB"
                    required
                    className="rounded border border-border bg-background px-3 py-2 text-sm tabular-nums text-foreground outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/15"
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="amount" className="text-sm font-medium text-foreground">
                    Amount
                </label>
                <input
                    id="amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    required
                    className="rounded border border-border bg-background px-3 py-2 text-sm font-semibold tabular-nums text-foreground outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/15"
                />
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor="description" className="text-sm font-medium text-foreground">
                    Note <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="What's this for?"
                    className="rounded border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition focus:border-amber focus:ring-2 focus:ring-amber/15"
                />
            </div>

            {error && (
                <p className="text-sm text-danger">{error}</p>
            )}

            <HoldToConfirm
                onConfirm={() => {
                    // HoldToConfirm is a type="button", not type="submit", so
                    // it never triggers the browser's native constraint
                    // validation the required attributes rely on -- check it
                    // by hand here, or a hold with empty fields goes straight
                    // to the backend and comes back as a confusing error.
                    if (!formRef.current?.reportValidity()) return
                    submitTransfer(false)
                }}
                disabled={submitting}
                className="mt-2 rounded-md bg-amber px-5 py-2.5 text-sm font-semibold text-amber-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
                {submitting ? "Sending..." : "Hold to send"}
            </HoldToConfirm>
            {flagged && (
                <div className="rounded-md bg-warning-soft p-4">
                    <p className="mb-3 text-sm text-warning">
                        This recipient has been flagged as suspicious. Send anyway?
                    </p>
                    <HoldToConfirm
                        onConfirm={() => submitTransfer(true)}
                        className="rounded-md border border-warning px-4 py-1.5 text-xs font-semibold text-warning transition hover:bg-warning hover:text-white"
                    >
                        Hold to send anyway
                    </HoldToConfirm>
                </div>
            )}
        </form>
    )
}
