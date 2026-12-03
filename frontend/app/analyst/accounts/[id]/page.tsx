import { getCurrentUser } from "../../../lib/getCurrentUser"
import { redirect } from "next/navigation"
import AccountDetailContent from "../../../components/AccountDetailContent"

// Next 16: dynamic route params are async, so this has to be a Promise
// and get awaited -- same guard pattern as the other analyst routes.
export default async function AccountDetail({ params }: { params: Promise<{ id: string }> }) {
    const user = await getCurrentUser()

    if (!user) {
        redirect("/login")
    }

    if (user.role !== "analyst") {
        redirect("/")
    }

    const { id } = await params

    return <AccountDetailContent user={user} accountId={id} />
}
