type ClassValue = string | undefined | null | false;

/** Merge Tailwind class strings; later tokens win on simple conflicts. */
export function cn(...inputs: ClassValue[]): string {
  const merged = new Map<string, string>();

  for (const input of inputs) {
    if (!input) continue;
    for (const token of input.split(/\s+/)) {
      if (!token) continue;
      const base = token.includes(":") ? token.slice(token.lastIndexOf(":") + 1) : token;
      merged.set(base, token);
    }
  }

  return [...merged.values()].join(" ");
}
