import axios from "axios"

import { mapUser , mapPendingTransfer, mapFlaggedAccount, mapAnalystAccount, mapAccountDetail, mapAccountFlowEdge } from "./maps"

// withCredentials: true makes the browser send the httpOnly auth cookie
// on every request through this instance. No token is attached manually
// here on purpose -- the backend reads it straight from the cookie, and
// JS never has access to it at all (that's the whole point of httpOnly).
const api = axios.create({
    baseURL:process.env.NEXT_PUBLIC_API_URL,
    withCredentials: true
})

// Reshapes /me's response into the frontend's camelCase User shape, in
// one place, so every caller (StoreProvider, Login, ...) gets already-
// mapped data automatically instead of calling mapUser() themselves.
// Scoped to the /me URL specifically -- this instance also carries
// /login, /accounts, /transfer, etc, which have unrelated shapes.
api.interceptors.response.use((response)=>{
    if(response.config.url === undefined){
        return response
    }
    // Requests carrying a query string (?limit=...&offset=...) still show
    // up here with the query string attached to config.url -- match on the
    // path alone so pagination doesn't silently fall through every check
    // below.
    const path = response.config.url.split("?")[0]
    if(path === "/me"){
        response.data = mapUser(response.data);
    }
    if(path ==="/pending-transfers"){
        const data = response.data.map(mapPendingTransfer)
        response.data =  data
    }
    if (path ==="/analyst/flagged-accounts"){
        const data = response.data.map(mapFlaggedAccount)
        response.data = data
    }
    if(/^\/analyst\/accounts$/.test(path)){
        response.data = response.data.map(mapAnalystAccount)
    }
    if(/^\/analyst\/account\/[^/]+\/transactions$/.test(path)){
        response.data = mapAccountDetail(response.data)
    }
    if(/^\/analyst\/account\/[^/]+\/flows$/.test(path)){
        response.data = response.data.map(mapAccountFlowEdge)
    }
    return response
})

export default api
