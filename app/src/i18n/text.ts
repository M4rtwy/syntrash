/**
 * Picks a text and fills in its {placeholders}. A text that reads wrong for one ("1 dni", "1 freezes")
 * has a second form under the same key plus ".one", used when {n} is 1.
 */
export function format(dict: Record<string, string>, fallback: Record<string, string>, key: string, vars?: Record<string, string | number>): string {
  const one = vars?.n === 1 ? (dict[`${key}.one`] ?? undefined) : undefined;
  const text = one ?? dict[key] ?? fallback[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(vars?.[name] ?? ""));
}
