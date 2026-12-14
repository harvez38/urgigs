import { z } from "zod";
import { Selectable } from "kysely";
import { apiFetch } from "../../helpers/apiFetch";
import { Notifications } from "../../helpers/schema";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  notifications: Selectable<Notifications>[];
  unreadCount: number;
};

export const getNotifications = (input: InputType = {}, init?: RequestInit) =>
  apiFetch<OutputType>("GET", "notifications/list", schema.parse(input), init);