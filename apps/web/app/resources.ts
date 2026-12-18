import { useEffect, useState } from "react";
import { read } from "./core";

// Immutable release assets. Coalesce pending reads and reuse completed ones
// across hash navigation. A failed request can be retried.
const files = new Map<string, Promise<unknown>>();
export function resource<T>(key: string): Promise<T> {
  if (!files.has(key)) {
    files.set(
      key,
      read<T>(key).catch((error) => {
        files.delete(key);
        throw error;
      }),
    );
  }
  return files.get(key) as Promise<T>;
}

export function useResource<T>(key: string | undefined): {
  value?: T;
  failed?: boolean;
} {
  const [state, set] = useState<{ key: string; value?: T; failed?: boolean }>();
  useEffect(() => {
    if (!key) return;
    let active = true;
    resource<T>(key).then(
      (value) => {
        if (active) set({ key, value });
      },
      () => {
        if (active) set({ key, failed: true });
      },
    );
    return () => {
      active = false;
    };
  }, [key]);
  // Never display the previous country's profile under the next country's name.
  return key && state?.key === key ? state : {};
}
