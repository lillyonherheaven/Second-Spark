import { useCallback, useEffect, useRef, useState } from "react";
import { invoke, ResolverError, type ResolverName, type ResolverRequest, type Result } from "../bridge/invoke";

// Calls are explicit so mounting a component cannot accidentally perform a mutation.
export function useResolver<K extends ResolverName>(name: K) {
  const [data, setData] = useState<Result<K>>();
  const [error, setError] = useState<ResolverError<string>>();
  const [pending, setPending] = useState(false);
  const generation = useRef(0);

  useEffect(() => () => { generation.current++; }, [name]);

  const run = useCallback(async (request: ResolverRequest<K>) => {
    const id = ++generation.current;
    setError(undefined);
    setPending(true);
    try {
      const value = await invoke(name, request);
      if (id !== generation.current) return;
      setData(value);
      return value;
    } catch (cause) {
      if (id === generation.current) {
        setError(cause instanceof ResolverError ? cause : new ResolverError("UPSTREAM", "Request failed."));
      }
    } finally {
      if (id === generation.current) setPending(false);
    }
  }, [name]);

  return { data, pending, error, run };
}
