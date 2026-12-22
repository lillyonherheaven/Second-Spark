import type { Idea } from "../../../../src/types/domain";

export function ThreadMap({ idea }: { idea: Idea }) {
  const nodes = idea.blockers.filter(b => b.ref.url);
  if (!nodes.length || !idea.url) return null;
  const height = Math.max(72, nodes.length * 32);
  const fit = (key: string) => key.length > 10 ? { textLength: 80, lengthAdjust: "spacingAndGlyphs" } : {};
  return <figure className="thread-map">
    <figcaption className="meta">Idea and blockers</figcaption>
    <svg viewBox={"0 0 256 " + height} role="img"
      aria-label={idea.jiraKey + " and its blockers " + nodes.map(b => b.key).join(", ")}>
      {nodes.map((b, index) => {
        const y = (index + 0.5) * height / nodes.length;
        return <g key={b.key}>
          <path d={"M94 " + height / 2 + " C124 " + height / 2 + " 128 " + y + " 158 " + y} />
          <circle cx="158" cy={y} r="5" fill="var(--color-sage)" />
          <text x="170" y={y + 4} {...fit(b.key)}>{b.key}</text>
        </g>;
      })}
      <circle cx="94" cy={height / 2} r="6" fill="var(--color-terracotta)" />
      <text textAnchor="end" x="82" y={height / 2 + 4} {...fit(idea.jiraKey)}>{idea.jiraKey}</text>
    </svg>
  </figure>;
}
