export function productMatch(id: string) {
  const matches: Record<string, string>[] = [{ legacyId: id }, { slug: id }];
  if (/^[a-f\d]{24}$/i.test(id)) matches.unshift({ _id: id });
  return { $or: matches };
}
