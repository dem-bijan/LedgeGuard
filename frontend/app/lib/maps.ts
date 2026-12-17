import type { PendingTransfer, User , FlaggedAccount , AnalystAccount , AccountDetail , TransactionEntry, AccountFlowEdge} from "../types";

// The one translation boundary between the backend's snake_case JSON and
// the frontend's camelCase User type. Called from both the client-side
// axios path (api.ts's response interceptor) and the server-side path
// (lib/getCurrentUser.ts) -- shaping is just data transformation, so the
// same function works regardless of how the raw data was fetched.
export function mapUser(data: { id: string; email: string; full_name: string; role: string }): User {
  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name,
    role: data.role,
  };
}


export function mapPendingTransfer(data:{id:string, idempotency_key:string|null , description:string|null , status:string, execute_at:string  , amount:string , to_rib:string }): PendingTransfer{
  return {
    id: data.id,
  idempotencyKey: data.idempotency_key,
  description: data.description,
  status: data.status,
  executeAt: data.execute_at,
  amount: data.amount,
  toRib: data.to_rib
  }
}

export function mapFlaggedAccount(data:{id:string,rib: string,flagging_reason: string,flagged_at: string | null }): FlaggedAccount{
  return{
    id :data.id,
    rib:data.rib,
    flaggingReason:data.flagging_reason,
    flaggedAt: data.flagged_at || null
  }
}

export function mapAnalystAccount(data:{
  id: string,
  rib: string,
  label: string,
  currency: string,
  balance: string,
  owner_name: string,
  owner_email: string,
  flagged: boolean,
  flagging_reason: string | null,
  flagged_at: string | null
}): AnalystAccount{


  return{id: data.id , rib: data.rib , label: data.label ,currency: data.currency ,
     balance: data.balance , ownerName: data.owner_name , ownerEmail:data.owner_email,
    flagged: data.flagged ,flaggingReason: data.flagging_reason ,flaggedAt: data.flagged_at  }
}


export function mapTransaction(data:{
  id: string,
  amount: string,
  description: string | null,
  created_at: string
}): TransactionEntry{
  return{
    id: data.id,
    amount: data.amount,
    description: data.description,
    createdAt: data.created_at
  }
}

export function mapAccountFlowEdge(data:{
  id: string,
  rib: string,
  is_outgoing: boolean,
  total_amount: string,
  transactions_count: number
}): AccountFlowEdge{
  return{
    id: data.id,
    rib: data.rib,
    isOutgoing: data.is_outgoing,
    totalAmount: data.total_amount,
    transactionsCount: data.transactions_count
  }
}

export function mapAccountDetail(data:{
  id: string,
  rib: string,
  label: string,
  currency: string,
  balance: string,
  owner_name: string,
  owner_email: string,
  flagged: boolean,
  flagging_reason: string | null,
  flagged_at: string | null,
  transactions: {id: string,amount: string,description: string | null,created_at: string}[] 
}): AccountDetail{
  return{
    id: data.id , rib: data.rib , label: data.label ,currency: data.currency ,
     balance: data.balance , ownerName: data.owner_name , ownerEmail:data.owner_email,
    flagged: data.flagged ,flaggingReason: data.flagging_reason ,flaggedAt: data.flagged_at , 
    transactions: data.transactions.map(tr => mapTransaction(tr))

  }
}