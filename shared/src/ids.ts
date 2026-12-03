import { z } from 'zod';

/** Carpet ids, used in code, URLs, the API and the database. F03 adds the rest of the catalog. */
export const carpetIds = ['toranj', 'mahi', 'heriz', 'boteh'] as const;
export const CarpetId = z.enum(carpetIds);
export type CarpetId = z.infer<typeof CarpetId>;

export const dyeIds = ['madder', 'indigo', 'turquoise', 'weld'] as const;
export const DyeId = z.enum(dyeIds);
export type DyeId = z.infer<typeof DyeId>;
