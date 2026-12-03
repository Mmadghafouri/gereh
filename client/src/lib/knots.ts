import { carpetById, type CarpetId } from '@gereh/shared';
import { fullDetail, knotGrid } from './loom';

const count = (n: number) => n.toLocaleString('en-US');

/** The carpet page's "Knots drawn" fact: the knots of the large carpet, as the demo counts them. */
export function knotsDrawn(id: CarpetId): string {
  const carpet = carpetById(id);
  const { across, down } = knotGrid(carpet, fullDetail(carpet).knotsAcross);
  return `${count(across)} across, ${count(down)} down, ${count(across * down)} in all`;
}
