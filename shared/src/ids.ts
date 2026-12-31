import { z } from 'zod';
import { carpetIds, dyeIds } from './id-lists';

/** Carpet ids, used in code, URLs, the API and the database. F03 adds the rest of the catalog. */
export const CarpetId = z.enum(carpetIds);
export type CarpetId = z.infer<typeof CarpetId>;

export const DyeId = z.enum(dyeIds);
export type DyeId = z.infer<typeof DyeId>;
