import { z } from 'zod';

/** Carpet ids, used in code, URLs, the API and the database. F03 adds the rest of the catalog. */
export const pieceIds = ['toranj', 'mahi', 'heriz', 'boteh'] as const;
export const PieceId = z.enum(pieceIds);
export type PieceId = z.infer<typeof PieceId>;

export const dyeIds = ['madder', 'indigo', 'turquoise', 'weld'] as const;
export const DyeId = z.enum(dyeIds);
export type DyeId = z.infer<typeof DyeId>;
