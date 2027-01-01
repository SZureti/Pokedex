import { useEffect, useState } from "react";

/**
 * Run an async function whenever `key` changes. Results are tagged with their
 * key, so a slow earlier request can never show up under a newer one.
 */
export function useAsync(load, key) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({});
  const id = `${key}:${attempt}`;

  useEffect(() => {
    let active = true;
    load().then(
      (data) => active && setState({ id, data }),
      (error) => active && setState({ id, error }),
    );
    return () => {
      active = false;
    };
    // `load` is recreated each render; `id` says when to run again.
  }, [id]);

  const current = state.id === id ? state : {};
  return { ...current, loading: state.id !== id, retry: () => setAttempt((n) => n + 1) };
}
