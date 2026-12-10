import { cookies } from "next/headers";
import { JWT_COOKIE_NAME, verifyJwt } from "./serverAuth";
import { PublicUser, findUserById, sanitizeUser } from "./authStore";

export async function getAuthenticatedUser(): Promise<PublicUser | null> {
  try {
    const cookieStore = await cookies();
    const rawJwt = cookieStore.get(JWT_COOKIE_NAME)?.value;
    const payload = verifyJwt(rawJwt);
    if (!payload) return null;

    const user = await findUserById(payload.sub);
    if (!user || !user.is_active) return null;

    return sanitizeUser(user);
  } catch {
    return null;
  }
}
