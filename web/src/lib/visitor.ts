// Anonymous, stable visitor identity used for Flagsmith bucketing. Browser-only.
const KEY = "aoa_visitor_id";

export function getOrCreateVisitorId(): string {
  let id = window.localStorage.getItem(KEY);
  if (!id) {
    id = `v-${crypto.randomUUID()}`;
    window.localStorage.setItem(KEY, id);
  }
  return id;
}

export function resetVisitor(): void {
  window.localStorage.removeItem(KEY);
}
