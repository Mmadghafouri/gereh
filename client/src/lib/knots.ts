import { carpetById, carpetPage, type CarpetId, type Lang } from '@gereh/shared';
import { fullDetail, knotGrid } from './loom';

/** The carpet page's "Knots drawn" fact: the knots of the large carpet, as the demo counts them. */
export function knotsDrawn(id: CarpetId, lang: Lang): string {
  const carpet = carpetById(id);
  const { across, down } = knotGrid(carpet, fullDetail(carpet).knotsAcross);
  return carpetPage[lang].knotCount(across, down);
}
