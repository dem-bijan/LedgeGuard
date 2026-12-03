"""
Seeds the local dev database with a large volume of test data: thousands
of customer users/accounts and tens of thousands of transactions, so the
analyst pagination/detail views have real volume to page through.

Bypasses the app's transfer()/ledger business logic entirely (balance
checks, flagging, pending-transfer cooling-off) on purpose -- this is
raw bulk data generation for load/volume testing, not a simulation of
real transfer behavior. Run from backend/ with the venv active:

    .venv/bin/python3 scripts/seed_large_dataset.py
"""

import random
import uuid
import datetime
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from sqlalchemy import insert
from app.database import engine
from app.models import User, Account, Transaction, LedgerEntry
from app.auth import hash_password
from app.rib import generate_rib

N_USERS = 3000
ACCOUNTS_PER_USER = (1, 2)   # inclusive random range
N_TRANSACTIONS = 50_000
FLAG_RATE = 0.02             # fraction of accounts flagged
BATCH_SIZE = 5000
DAYS_OF_HISTORY = 90

SEED_PASSWORD_HASH = hash_password("SeedPass123!")


def random_past_timestamp() -> datetime.datetime:
    seconds_ago = random.randint(0, DAYS_OF_HISTORY * 24 * 3600)
    return datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(seconds=seconds_ago)


def chunked(items, size):
    for i in range(0, len(items), size):
        yield items[i:i + size]


def main():
    # A short random tag per run, folded into every email -- makes the
    # script safe to rerun against a DB that already has seed data from
    # a previous run (sequential "seed-user-0@..." emails would collide
    # on the unique constraint instead of just adding more volume).
    run_tag = uuid.uuid4().hex[:8]

    seen_ribs = set()
    users = []
    accounts = []

    print(f"Generating {N_USERS} users (run tag: {run_tag})...")
    for i in range(N_USERS):
        users.append({
            "id": uuid.uuid4(),
            "full_name": f"Seed User {i}",
            "email": f"seed-user-{run_tag}-{i}@example.com",
            "hashed_password": SEED_PASSWORD_HASH,
            "role": "customer",
        })

    print("Generating accounts...")
    for user in users:
        for _ in range(random.randint(*ACCOUNTS_PER_USER)):
            rib = generate_rib()
            while rib in seen_ribs:
                rib = generate_rib()
            seen_ribs.add(rib)

            flagged = random.random() < FLAG_RATE
            accounts.append({
                "id": uuid.uuid4(),
                "owner_id": user["id"],
                "rib": rib,
                "label": "Checking",
                "currency": "MAD",
                "flagged": flagged,
                "flagging_reason": "Suspicious activity" if flagged else None,
                "flagged_at": random_past_timestamp() if flagged else None,
            })

    account_ids = [a["id"] for a in accounts]

    print(f"Generating {N_TRANSACTIONS} transactions ({N_TRANSACTIONS * 2} ledger entries)...")
    transactions = []
    ledger_entries = []
    descriptions = [None, "Payment", "Transfer", "Invoice settlement", "Refund", "Subscription"]
    for _ in range(N_TRANSACTIONS):
        from_id, to_id = random.sample(account_ids, 2)
        amount = round(random.uniform(1, 2000), 2)
        txn_id = uuid.uuid4()
        created_at = random_past_timestamp()

        transactions.append({
            "id": txn_id,
            "idempotency_key": None,
            "description": random.choice(descriptions),
            "created_at": created_at,
        })
        ledger_entries.append({
            "id": uuid.uuid4(),
            "account_id": from_id,
            "transaction_id": txn_id,
            "amount": -amount,
            "created_at": created_at,
        })
        ledger_entries.append({
            "id": uuid.uuid4(),
            "account_id": to_id,
            "transaction_id": txn_id,
            "amount": amount,
            "created_at": created_at,
        })

    with engine.begin() as conn:
        print("Inserting users...")
        for batch in chunked(users, BATCH_SIZE):
            conn.execute(insert(User), batch)

        print("Inserting accounts...")
        for batch in chunked(accounts, BATCH_SIZE):
            conn.execute(insert(Account), batch)

        print("Inserting transactions...")
        for batch in chunked(transactions, BATCH_SIZE):
            conn.execute(insert(Transaction), batch)

        print("Inserting ledger entries...")
        for batch in chunked(ledger_entries, BATCH_SIZE):
            conn.execute(insert(LedgerEntry), batch)

    print("Done.")
    print(f"  users:          +{len(users)}")
    print(f"  accounts:       +{len(accounts)}")
    print(f"  transactions:   +{len(transactions)}")
    print(f"  ledger_entries: +{len(ledger_entries)}")


if __name__ == "__main__":
    main()
