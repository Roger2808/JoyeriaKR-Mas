"use client";

import { useEffect, useRef, useState } from "react";
import { getClient } from "@/composition/client";
import type { Container } from "@/composition/container";

/**
 * Runs a query and repeats it whenever stored data changes, in this tab or
 * another. Pass `key` when the query depends on a value from the component.
 */
export function useLiveQuery<T>(
  query: (app: Container) => Promise<T>,
  initial: T,
  key: string | number = "",
): T {
  const [data, setData] = useState(initial);
  const latest = useRef(query);
  useEffect(() => {
    latest.current = query;
  });
  useEffect(() => {
    const { container, store } = getClient();
    let active = true;
    const run = () =>
      latest.current(container).then((result) => {
        if (active) setData(result);
      });
    run();
    const unsubscribe = store.subscribe(run);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [key]);
  return data;
}
