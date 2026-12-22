import { useEffect, useState } from "react";
import type { AnalysisError } from "../../../../src/types/resolver-contracts";
import type { ResolverError } from "../bridge/invoke";

type Issue = string | AnalysisError | ResolverError;
const sources = { jira: "Jira", confluence: "Confluence", storage: "Storage", analysis: "Analysis" };

interface Props {
  rows?: readonly (string | AnalysisError)[];
  error?: ResolverError;
  onRetry?: () => void;
}

export function useRetryAfter(error?: ResolverError, rows?: Props["rows"]) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const delay = [...(rows ?? []), ...(error?.errors ?? [])].reduce<number>((max, row) =>
      typeof row === "string" ? max : Math.max(max, row.retryAfterSeconds ?? 0), error?.retryAfterSeconds ?? 0);
    if (!delay || delay < 0) {
      setSeconds(0);
      return;
    }
    const end = Date.now() + delay * 1000;
    setSeconds(Math.ceil(delay));
    const timer = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (!left) window.clearInterval(timer);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [error, rows]);
  return seconds;
}

export function ErrorRows({ rows, error, onRetry }: Props) {
  const seconds = useRetryAfter(onRetry ? error : undefined, onRetry ? rows : undefined);
  const issues: Issue[] = [...(rows ?? []), ...(error?.errors ?? [])];
  if (error && !issues.some(row => typeof row !== "string" && row.message === error.message &&
      row.retryAfterSeconds === error.retryAfterSeconds)) issues.push(error);
  if (!issues.length) return null;
  return (
    <div className="error-rows" role="alert">
      {issues.map((item, index) => {
        const detail = typeof item === "string" ? undefined : item;
        const source = detail && "source" in detail && detail.source;
        const key = detail && "key" in detail && detail.key;
        const delay = detail?.retryAfterSeconds;
        return (
          <div className="notice" key={index}>
            <span>
              {source && <strong>{sources[source]}{key && " · " + key} — </strong>}
              {typeof item === "string" ? item : item.message}
              {delay !== undefined && <span> Retry after {delay} {delay === 1 ? "second" : "seconds"}.</span>}
            </span>
            {index === 0 && onRetry &&
              <button type="button" className="text-button" disabled={seconds > 0} onClick={onRetry}>
                {seconds > 0 ? "Retry in " + seconds + "s" : "Try again"}
              </button>}
          </div>
        );
      })}
    </div>
  );
}
