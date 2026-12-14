import { sql } from "kysely";

/**
 * A shift stays claimable until it is halfway over, so last-minute openings can still be filled.
 * Use inside a Kysely .where(...) on the shifts table.
 */
export const stillClaimable = sql<boolean>`shifts.start_time + (shifts.end_time - shifts.start_time) / 2 > now()`;