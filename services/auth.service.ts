import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import type { RegisterInput } from "@/validators/auth";

const SALT_ROUNDS = 10;

export class EmailTakenError extends Error {
  constructor() {
    super("An account with this email already exists. Try signing in instead.");
    this.name = "EmailTakenError";
  }
}

export async function findUserByEmail(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return user ?? null;
}

export async function registerUser(input: RegisterInput) {
  if (await findUserByEmail(input.email)) throw new EmailTakenError();

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
  try {
    const [created] = await db
      .insert(users)
      .values({
        email: input.email,
        name: input.name,
        passwordHash,
        authProvider: "credentials",
        // Not verified: nobody has proven they own this inbox yet. A later
        // Google sign-in for the same email is what verifies it (see
        // lib/auth/index.ts).
        isVerified: false,
      })
      .returning({ id: users.id });
    return created;
  } catch (err) {
    // Lost a race with a concurrent registration of the same email.
    if (err instanceof Error && /unique|duplicate/i.test(`${err.message} ${String(err.cause)}`)) {
      throw new EmailTakenError();
    }
    throw err;
  }
}

// Compared against when the email doesn't exist, so a wrong email and a
// wrong password take the same time and can't be told apart by timing.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", SALT_ROUNDS);

export async function verifyCredentials(email: string, password: string) {
  const user = await findUserByEmail(email);
  const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
  return user && user.passwordHash && valid ? user : null;
}
