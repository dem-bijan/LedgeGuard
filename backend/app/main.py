from app.schemas import AccountFlowEdge, LoginRequest,AccountDetailResponse,TransactionEntryResponse, RegisterRequest,AnalystAccountResponse, FlaggedAccountResponse,RegisterResponse, TransferResponse , TransferRequest , AccountResponse , PendingTransferResponse
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session
from app.ledger import InsufficientFundsException ,NoAccountProvided , AccountFlaggedException , FlaggedRecepientException,NotAccountOwnerException ,PendingTransferNotCancellableException,AccountNotFoundException 
from app.ledger import get_account_by_id ,get_many_accounts ,get_account_flow,get_user_by_id,get_all_accounts,get_transactions_for_account ,cancel_pending_transfer,get_pending_transfers_for_user ,sweeper , get_flagged_accounts ,transfer , account_getter , get_balance
from fastapi import Depends , FastAPI , Response
from fastapi.middleware.cors import CORSMiddleware
from app.users import login, register , EmailAlreadyExistsException
from app.db import check_connection
from app.database import get_db
from app.dependencies import get_current_user, require_role
from app.models import User, PendingTransfer
from app.ws import connectionManager
from fastapi import WebSocket , WebSocketDisconnect
import uuid

app = FastAPI()
manager = connectionManager()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
    allow_credentials=True
)




@app.websocket("/ws/connect")
async def connect(ws: WebSocket , currentUser=Depends(get_current_user)):
    await ws.accept() 
    manager.connect(ws)
    while True:
        try:
            await ws.receive_json()
        except WebSocketDisconnect:
            manager.disconnect(ws)
            break



@app.get("/health")
def health():
    try:
        db_ok = check_connection()
    except Exception:
        db_ok = False
    return {"status": "ok" if db_ok else "degraded", "db": db_ok}
@app.post("/transfer", response_model=TransferResponse | PendingTransferResponse)
async def create_transfer(request: TransferRequest , current_user=Depends(get_current_user), db :Session = Depends(get_db) , ):
    await sweeper(db , current_user.id, manager)
    result =  transfer(db , request.idempotency_key , request.from_rib , request.to_rib , current_user.id , request.amount , request.description ,confirm_flagged_recipient=request.confirm_flagged_recipient)
    if isinstance(result , PendingTransfer):
        await manager.broadCast({"event":"pending_transfer_created"})
        pending_response = PendingTransferResponse(id=result.id, to_rib=get_account_by_id(db, result.to_account_id).rib, idempotency_key=result.idempotency_key, description=result.description, status=result.status, execute_at=result.execute_at, amount=result.amount)
        return JSONResponse(status_code=202 , content=pending_response.model_dump(mode="json"))
    await manager.broadCast({"event":"transfer_created"})
    return JSONResponse(status_code=201,content=TransferResponse.model_validate(result).model_dump(mode="json") )

@app.get("/analyst/account/{account_id}/flows", response_model=list[AccountFlowEdge])
def get_account_flows(account_id:uuid.UUID , db:Session=Depends(get_db) , analyst = Depends(require_role("analyst"))):
    rows = get_account_flow(db, account_id)
    neighbors = get_many_accounts(db, [row.account_id for row in rows])
    accounts_map = {account.id: account for account in neighbors}
    return [
        AccountFlowEdge(
            id=neighbor_id,
            rib=accounts_map[neighbor_id].rib,
            is_outgoing = direction == "outgoing",
            total_amount=total_amount,
            transactions_count=transfer_count
        )
        for neighbor_id, direction, total_amount, transfer_count in rows 
    ]
    

@app.post("/register", response_model=RegisterResponse, status_code=201)
def register_user(request: RegisterRequest, db: Session=Depends(get_db)):
    return register(db, request.full_name, request.email, request.password, request.role)

@app.post("/login")
def login_user(request: LoginRequest,response: Response, db: Session = Depends(get_db)):
    signature = login(db, request.email, request.password)
    if signature is not None:
        response.set_cookie(
            key="access_token",
            value=signature,
            httponly=True,
            samesite="lax",
            secure=False
        )
        return {"message":"Login successful"}
    else :
        raise ValueError("Invalid email or password")
    
@app.get("/accounts")
async def get_accounts(db:Session=Depends(get_db) ,user = Depends(get_current_user)):
    await sweeper(db ,user.id, manager)
    accounts =  account_getter(db,user)
    return [
        AccountResponse(id=a.id  , rib=a.rib , label=a.label,currency = a.currency , balance= get_balance(db,a.id)) for a in accounts
    ]


@app.get("/me", response_model=RegisterResponse)
def get_me(current_user:User= Depends(get_current_user)):
    return current_user

@app.get("/pending-transfers",response_model=list[PendingTransferResponse])
def get_pending_transfers(db:Session=Depends(get_db), user = Depends(get_current_user)):
    transfers = get_pending_transfers_for_user(db , user.id)
    return [
        PendingTransferResponse(id=pt.id ,to_rib=get_account_by_id(db,pt.to_account_id).rib, idempotency_key=pt.idempotency_key ,description= pt.description ,status=pt.status ,execute_at=pt.execute_at ,amount=pt.amount) for pt in transfers
        ]


@app.post("/pending-transfers/{pending_transfer_id}/cancel", response_model=PendingTransferResponse)
async def cancel_transaction_by_id(pending_transfer_id:uuid.UUID,db:Session =Depends(get_db)  ,user=Depends(get_current_user)):
    pt = cancel_pending_transfer(db ,pending_transfer_id , user.id )
    await manager.broadCast({"event":"transfer_cancelled"})
    return PendingTransferResponse(id=pt.id, to_rib=get_account_by_id(db, pt.to_account_id).rib, idempotency_key=pt.idempotency_key, description=pt.description, status=pt.status, execute_at=pt.execute_at, amount=pt.amount)


@app.get("/analyst/flagged-accounts", response_model= list[FlaggedAccountResponse])
def get_flagged_accounts_route(db:Session = Depends(get_db), analyst = Depends(require_role("analyst"))):
    return get_flagged_accounts(db)
@app.get("/analyst/accounts",response_model=list[AnalystAccountResponse])
def get_all_accs(db:Session = Depends(get_db) , offset:int=0  , limit:int=20 ,analyst = Depends(require_role("analyst"))):
    res = get_all_accounts(db, limit,offset)
    return [AnalystAccountResponse(id=acc.id , rib=acc.rib ,label= acc.label,currency=acc.currency,balance=get_balance(db,acc.id),owner_name=usr.full_name,owner_email=usr.email,flagged=acc.flagged,flagging_reason=acc.flagging_reason ,flagged_at= acc.flagged_at)  for (acc,usr) in res]

@app.get("/analyst/account/{account_id}/transactions", response_model=AccountDetailResponse)
def get_account_transactions(account_id:uuid.UUID,db:Session=Depends(get_db),limit :int=20 , offset:int=0, analyst = Depends(require_role("analyst"))):
    account = get_account_by_id(db, account_id)
    owner = get_user_by_id(db, account.owner_id)
    res = get_transactions_for_account(db, account_id, limit, offset)
    transactions = [
        TransactionEntryResponse(id=txn.id, amount=entry.amount, description=txn.description, created_at=entry.created_at)
        for entry, txn in res
    ]
    return AccountDetailResponse(
        id=account.id,
        rib=account.rib,
        label=account.label,
        currency=account.currency,
        balance=get_balance(db, account.id),
        owner_name=owner.full_name,
        owner_email=owner.email,
        flagged=account.flagged,
        flagging_reason=account.flagging_reason,
        flagged_at=account.flagged_at,
        transactions=transactions,
    )

#exception handlers 

@app.exception_handler(InsufficientFundsException)
def insufficient_funds_exception_handler(request, exc):
    return JSONResponse(
        status_code=409,
        content={"detail": str(exc)},
    )

@app.exception_handler(ValueError)
def value_error_exception_handler(request, exc):
    return JSONResponse(
        status_code=400,
        content={"detail": str(exc)},
    )
@app.exception_handler(EmailAlreadyExistsException)
def email_already_exists_exception_handler(request, exc):
    return JSONResponse(
        status_code=409,
        content={"detail": str(exc)},
    )

@app.exception_handler(NotAccountOwnerException)
def not_account_owner_exception_handler(request, exc):
    return JSONResponse(
        status_code=403,
        content={"detail": str(exc)},
    )

@app.exception_handler(AccountNotFoundException)
def account_not_found_exception(req,exc):
    return JSONResponse(status_code=404,content={"detail": str(exc)})

@app.exception_handler(PendingTransferNotCancellableException)
def pending_transfer_not_cancellable(req,exc):
    return JSONResponse(status_code=409 , content={"detail":str(exc)})

@app.exception_handler(FlaggedRecepientException)
def failed_for_flagging_reason(req,exc):
    return JSONResponse(status_code=428 , content={"detail":str(exc)})

@app.exception_handler(AccountFlaggedException)
def failed_for_being_flagged(req,exc):
    return JSONResponse(status_code=403 , content={"detail":str(exc)})

