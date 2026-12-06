import { useEffect, useState } from "react";
import { api } from "../lib/api";

let cache = null;
let pending = null;

export function invalidateSystemStatus() {
  cache = null;
  pending = null;
}

export function useSystemStatus() {
  const [status, setStatus] = useState(cache);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    let active = true;
    if (cache) {
      setStatus(cache);
      setLoading(false);
      return undefined;
    }
    if (!pending) {
      pending = api.systemStatus();
    }
    pending
      .then((data) => {
        cache = data;
        if (active) {
          setStatus(data);
          setError(null);
        }
      })
      .catch((err) => {
        pending = null;
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return { status, loading, error };
}
