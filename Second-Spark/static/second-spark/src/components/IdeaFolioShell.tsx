import { useEffect, useRef, type ReactNode } from "react";
import { SparkMark } from "./SparkMark";
import { MOTION_ENABLED } from "../motion/config";

const paths = {
  archive: "M3 4h18v4H3z M5 8v12h14V8 M10 12h4",
  settings: "M3 6h4m4 0h10M3 12h11m4 0h3M3 18h5m4 0h9 M7 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M14 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0 M8 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  analyze: "M3 11a9 9 0 0 1 15-5l2 2m0-5v5h-5 M21 13a9 9 0 0 1-15 5l-2-2m0 5v-5h5",
  back: "M20 12H4m7-7-7 7 7 7",
  arrow: "M4 12h16m-7-7 7 7-7 7",
  clock: "M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0 M12 7v5l3 2",
};

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

interface ShellProps {
  children: ReactNode;
  projectKey?: string;
  page: "archive" | "detail" | "settings";
  onArchive: () => void;
  onSettings: () => void;
}

export function IdeaFolioShell({ children, projectKey, page, onArchive, onSettings }: ShellProps) {
  const main = useRef<HTMLElement>(null);
  const previousPage = useRef(page);
  useEffect(() => {
    if (previousPage.current === page) return;
    previousPage.current = page;
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <div className="folio" data-motion={MOTION_ENABLED}>
      <header className="masthead">
        <div className="wrap masthead-inner">
          <div className="wordmark"><SparkMark />Second Spark</div>
          {projectKey && <>
            <nav aria-label="Main">
              <button aria-current={page !== "settings" ? "page" : undefined} onClick={onArchive}>
                <Icon name="archive" />Archive
              </button>
              <button aria-current={page === "settings" ? "page" : undefined} onClick={onSettings}>
                <Icon name="settings" />Settings
              </button>
            </nav>
            <div className="project"><span className="product-glyph" aria-hidden="true">J</span>
              <span className="sr-only">Source project</span>{projectKey}
            </div>
          </>}
        </div>
      </header>
      <main ref={main} tabIndex={-1} className="wrap content">{children}</main>
    </div>
  );
}

// Static pen-and-ink drawing for the welcome and first-scan states.
export function ArchiveIllustration() {
  return (
    <svg className="archive-art" viewBox="0 0 300 198" aria-hidden="true" fill="none"
      stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="148" cy="169" rx="119" ry="10" fill="var(--color-paper-deep)" stroke="none" />
      <path d="M34 171l79-1m81 1 71-2m-40 7h22M47 176l14 1" stroke="var(--color-line-strong)" />
      <g fill="var(--color-sage-soft)" stroke="var(--color-sage-ink)">
        <path d="M208 155q13-35 41-69M228 114q-8-12 3-36q9 19-3 36ZM239 100q-2-16 21-30q-2 21-21 30ZM222 126q12-17 41-17q-14 19-41 17ZM210 151q15-15 38-12q-15 13-38 12Z" />
      </g>
      <path d="M61 91l35-31 121 8 9 70-32 33-126-6Z" fill="var(--color-terracotta-soft)" />
      <path d="M61 91l35-31 121 8-29 33Z" fill="var(--color-terracotta-ink)" />
      <g transform="rotate(9 140 75)">
        <path d="M88 110V39h63l7-12h31q5 0 5 5v83Z" fill="var(--color-sage-soft)" />
        <path d="M160 34h23" stroke="var(--color-sage-ink)" />
      </g>
      <g transform="rotate(-9 129 82)">
        <path d="M87 104V32h81l14 14v75Z" fill="var(--color-surface-raised)" />
        <path d="M168 32v15l14-1M99 49h28" />
        <path d="M99 59h60m-60 7h50m-50 7h58" stroke="var(--color-line-strong)" />
      </g>
      <g transform="rotate(5 140 85)">
        <path d="M72 106V67q0-4 4-4h38l8 10h70v49Z" fill="var(--color-amber-soft)" />
        <path d="M84 70h22M79 86h100" stroke="var(--color-amber-ink)" />
      </g>
      <path d="M62 91l43 3 7 10 28 2 8-10 43 2 3 73-126-6Z" fill="var(--color-paper-light)" />
      <path d="M191 98l26-30 9 70-32 33Z" fill="var(--color-terracotta-soft)" />
      <path d="M197 101l16-19m-15 26 16-19m-16 26 17-19m-16 26 17-19m-16 26 16-19m-16 26 17-19m-16 26 16-19m-16 26 17-19" stroke="var(--color-terracotta)" strokeWidth="1.2" />
      <path d="M95 119l65 3 1 22-65-3Z" fill="var(--color-terracotta)" />
      <path d="M103 124l49 2 1 13-50-2Z" fill="var(--color-surface-raised)" />
      <path d="M115 131l25 1M74 158l25 1" />
      <path d="M53 57 38 47m23 1-5-20m14 16 4-13" stroke="var(--color-terracotta)" strokeWidth="3.5" />
    </svg>
  );
}
