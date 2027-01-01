import { cookies } from "next/headers";
import { z } from "zod";
import { adminRoleSchema } from "@/features/admin/lib/types";

const sessionUserSchema = z.object({
  id: z.string(),
  name: z.string().default("Administrator"),
  email: z.string().nullable().optional(),
  role: adminRoleSchema,
  isActive: z.boolean(),
});

const sessionResponseSchema = z
  .object({ user: sessionUserSchema })
  .nullable();

export type AdminSessionUser = z.infer<typeof sessionUserSchema>;

function apiOrigin(): string {
  const value = process.env.NEXT_PUBLIC_API_URL ?? "https://api.sphereline.in";
  return value.replace(/\/+$/, "");
}

export async function getAdminSession(): Promise<AdminSessionUser | null> {
  const cookieHeader = (await cookies()).toString();
  if (!cookieHeader) return null;

  try {
    const response = await fetch(`${apiOrigin()}/api/auth/get-session`, {
      headers: { cookie: cookieHeader, accept: "application/json" },
      credentials: "include",
      cache: "no-store",
    });
    if (!response.ok) return null;

    const data: unknown = await response.json();
    const parsed = sessionResponseSchema.safeParse(data);
    return parsed.success ? parsed.data?.user ?? null : null;
  } catch {
    return null;
  }
}
