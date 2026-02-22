import { auth } from "@/lib/auth";
import { UnauthorizedError } from "@/lib/errors";

export async function getRequiredSession() {
    const session = await auth();

    if (!session?.user?.id) {
        throw new UnauthorizedError();
    }

    return {
        userId: session.user.id,
        name: session.user.name || "",
        email: session.user.email || "",
    };
}
