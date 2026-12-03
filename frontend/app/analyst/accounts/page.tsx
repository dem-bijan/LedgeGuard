import { getCurrentUser } from "../../lib/getCurrentUser"
import { redirect } from "next/navigation"
import AnalystAccountsContent from "../../components/AnalystAccountsContent"

// Same server-side guard pattern as analyst/page.tsx -- check role before
// anything renders, so there's no flash of the wrong view.
export default async function AnalystAccounts() {
    const user = await getCurrentUser()

    if (!user) {
        redirect("/login")
    }

    if (user.role !== "analyst") {
        redirect("/")
    }

    return <AnalystAccountsContent user={user} />
}
