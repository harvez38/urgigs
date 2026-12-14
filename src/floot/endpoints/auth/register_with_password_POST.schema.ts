import { z } from "zod";
import { User } from "../../helpers/User";
import superjson from "superjson";

export const schema = z
  .object({
    email: z.string().email("Email is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    displayName: z.string().trim().min(1, "Name is required"),
    accountType: z.enum(["business", "worker"]),
    phone: z.string().trim().max(30).optional(),
    companyName: z.string().trim().max(120).optional(),
  })
  .refine(
    (v) => v.accountType !== "business" || !!v.companyName,
    { message: "Company name is required", path: ["companyName"] }
  );

export type OutputType = {
  user: User;
};

export const postRegister = async (
  body: z.infer<typeof schema>,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/api/auth/register_with_password`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    credentials: "include", // Important for cookies to be sent and received
  });

  if (!result.ok) {
    const errorData = superjson.parse<{ message: string }>(await result.text());
    throw new Error(errorData.message || "Registration failed");
  }

  return superjson.parse<OutputType>(await result.text());
};