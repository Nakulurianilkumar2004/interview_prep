import { NextResponse } from "next/server";
import { accountUser, fail } from "@/lib/account-route";
import { changePassword } from "@/services/account.service";
import { passwordSchema } from "@/validators/account";

export async function PUT(request: Request) {
  const userId = await accountUser();
  if (typeof userId !== "string") return userId;
  const parsed = passwordSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Check the passwords.", 400);

  const result = await changePassword(userId, parsed.data.currentPassword, parsed.data.newPassword);
  if (result === "wrong-password") return fail("Your current password is not correct.", 400);
  if (result === "no-password") return fail("This account signs in with Google and has no password.", 400);
  return NextResponse.json({ ok: true });
}
