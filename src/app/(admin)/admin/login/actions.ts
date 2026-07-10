"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSessionCookie } from "@/lib/auth";

/**
 * `email` is echoed back so the field survives React 19's post-action form
 * reset. The password deliberately is not: it would be re-serialised into the
 * page for no benefit, since the user has to retype it anyway.
 */
export type LoginState = { error: string | null; email?: string };

// A bcrypt hash of a value nobody knows, compared against when the email does
// not exist so that a wrong email and a wrong password cost the same time.
const DUMMY_HASH = "$2b$12$xs0DsZSmS.S.VvD6reEgWOFeAZfVETCjCI0q3bMQTQStK2bb8wdP6";

/** Redirect target must stay inside the admin area. */
function safeNext(next: FormDataEntryValue | null): string {
  if (typeof next !== "string") return "/admin";
  if (!next.startsWith("/admin") || next.startsWith("//")) return "/admin";
  return next;
}

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password.", email };
  }

  const user = await prisma.adminUser.findUnique({ where: { email } });
  const ok = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

  if (!user || !ok) {
    return { error: "Incorrect email or password.", email };
  }

  await createSessionCookie({ userId: user.id, email: user.email });
  redirect(safeNext(formData.get("next")));
}
