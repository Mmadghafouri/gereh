/**
 * Every carpet id and dye id. Kept apart from their schemas in ids.ts, which load Zod, so that a
 * page that only shows carpets does not load Zod with them.
 */
export const carpetIds = ['toranj', 'mahi', 'heriz', 'boteh'] as const;
export const dyeIds = ['madder', 'indigo', 'turquoise', 'weld'] as const;
