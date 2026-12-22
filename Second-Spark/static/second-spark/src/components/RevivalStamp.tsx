import type { RevivalStamp as Stamp } from "../../../../src/types/domain";

export function RevivalStamp({ stamp }: { stamp?: Stamp }) {
  if (!stamp) return null;
  return <span className={"stamp stamp-" + stamp.toLowerCase().replaceAll(" ", "-")}>{stamp}</span>;
}
