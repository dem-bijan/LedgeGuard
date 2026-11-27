import { getCurrentUser } from "../lib/getCurrentUser"
import { redirect } from "next/navigation"
import AnalystContent from "../components/AnalystContent"

// Same server-side guard pattern as the customer dashboard (page.tsx):
// check role before anything renders, so there's no flash of the wrong
// view while a client-side check would still be catching up.
export default async function Analyst(){
    const user = await getCurrentUser()

    if(!user){
        redirect("/login")
    }

    if(user.role !== "analyst"){
        redirect("/")
    }

    return <AnalystContent user={user} />
}
