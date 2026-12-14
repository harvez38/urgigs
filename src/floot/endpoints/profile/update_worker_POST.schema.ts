import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";

export const schema = z
  .object({
    skillsTags: z.array(z.string().trim().toLowerCase().min(1).max(40)).max(20),
    hourlyRateMin: z.number().min(0).max(500),
    hourlyRateMax: z.number().min(0).max(500),
    availability: z.enum(["full_time", "part_time", "flexible"]),
    experienceYears: z.number().int().min(0).max(60),
    bio: z.string().trim().max(1000),
    phone: z.string().trim().max(30),
  })
  .refine((v) => v.hourlyRateMax >= v.hourlyRateMin, {
    message: "Maximum rate must be at least the minimum rate",
    path: ["hourlyRateMax"],
  });

export type InputType = z.infer<typeof schema>;

export type OutputType = { ok: true };

export const postUpdateWorkerProfile = (input: InputType, init?: RequestInit) =>
  apiFetch<OutputType>("POST", "profile/update_worker", schema.parse(input), init);