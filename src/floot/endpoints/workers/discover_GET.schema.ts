import { z } from "zod";
import { apiFetch } from "../../helpers/apiFetch";
import { Availability } from "../../helpers/schema";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type DiscoverableWorker = {
  userId: number;
  name: string;
  skillsTags: string[];
  hourlyRateMin: number;
  hourlyRateMax: number;
  availability: Availability;
  experienceYears: number;
  bio: string;
  rating: number;
  reviewCount: number;
  gigsCompleted: number;
};

export type OutputType = { workers: DiscoverableWorker[] };

export const getDiscoverWorkers = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "workers/discover", schema.parse(input), init);