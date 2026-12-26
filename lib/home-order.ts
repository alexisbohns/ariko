/**
 * The plants the home page opens on, in this order. Every other plant follows
 * in garden order, which is whatever order Mongo returns and so nobody's
 * decision. Reordering the head of the page is an edit to this list.
 */
export const HOME_LEAD: readonly string[] = ["pbbls", "arkaik", "lasource"];

/**
 * Pure. The lead plants first, then the rest as they came.
 *
 * It only ever ranks what it is given: a lead plant that is private is absent
 * from the public dataset and stays absent here.
 */
export function inHomeOrder<T extends { slug: string }>(plants: readonly T[]): T[] {
  const rank = ({ slug }: T) => {
    const at = HOME_LEAD.indexOf(slug);
    return at < 0 ? HOME_LEAD.length : at;
  };
  // A copy: the dataset is shared, and the sort is stable.
  return [...plants].sort((a, b) => rank(a) - rank(b));
}
