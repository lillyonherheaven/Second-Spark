import { expect, vi } from "vitest";

type Row = Record<string, unknown>;
type Condition = { field: string; equals?: string; absent?: boolean };

// Keep storage isolated from the SDK and from the objects supplied by callers.
const memory = vi.hoisted(() => {
  const records = new Map<string, unknown>();
  const entities = new Map<string, Map<string, Row>>();
  function table(name: string) {
    const rows = entities.get(name) ?? new Map<string, Row>();
    entities.set(name, rows);
    return rows;
  }
  const set = vi.fn(async (name: string, key: string, value: Row, _options?: unknown) => {
    table(name).set(key, structuredClone(value));
  });
  function entity(name: string) {
    const rows = table(name);
    return {
      get: async (key: string) => structuredClone(rows.get(key)),
      set: (key: string, value: Row, options: unknown) => set(name, key, value, options),
      query: () => ({
        index(index: string, { partition }: { partition: string[] }) {
          const field = { "by-project": "projectKey", "by-status": "status", "by-idea": "ideaId" }[index];
          if (!field) throw new Error("Unknown index");
          const range = name.endsWith("snapshot") ? "capturedAt" : name.endsWith("idea") ? "updatedAt" : "createdAt";
          let offset = 0;
          return {
            sort(direction: string) { expect(direction).toBe("DESC"); return this; },
            limit() { return this; },
            cursor(next: string) { offset = Number(next); return this; },
            async getMany() {
              const all = [...rows].filter(([, value]) => value[field] === partition[0])
                .sort(([, a], [, b]) => String(b[range]).localeCompare(String(a[range])));
              const results = all.slice(offset, offset + 2)
                .map(([key, value]) => ({ key, value: structuredClone(value) }));
              return { results, nextCursor: offset + 2 < all.length ? String(offset + 2) : undefined };
            },
          };
        },
      }),
    };
  }
  function transact() {
    return {
      set(key: string, value: Row, opts: { entityName: string; conditions: Condition }) {
        return {
          async execute() {
            const { entityName: name, conditions } = opts;
            const old = table(name).get(key)?.[conditions.field];
            if (conditions.absent ? old !== undefined : old !== conditions.equals) throw new Error("Conflict");
            await set(name, key, value);
          },
        };
      },
    };
  }
  const kvs = {
    entity, transact,
    get: async (key: string) => structuredClone(records.get(key)),
    set: vi.fn(async (key: string, value: unknown) => { records.set(key, structuredClone(value)); }),
    delete: async (key: string) => { records.delete(key); },
  };
  return { records, entities, table, set, kvs };
});
export { memory };

vi.mock("@forge/kvs", () => ({
  kvs: memory.kvs, Sort: { DESC: "DESC" },
  Filter: class {
    and(field: string, condition: Omit<Condition, "field">) { return { field, ...condition }; }
  },
  FilterConditions: { notExists: () => ({ absent: true }), equalTo: (equals: string) => ({ equals }) },
}));
