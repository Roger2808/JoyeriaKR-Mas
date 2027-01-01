"use client";

import { useState } from "react";
import { errorMessage } from "@/ui/shared/labels";

/** Runs a use case and keeps its error ready to show next to the control. */
export function useAction() {
  const [error, setError] = useState("");
  const run = async (action: () => Promise<unknown>): Promise<boolean> => {
    try {
      await action();
      setError("");
      return true;
    } catch (cause) {
      setError(errorMessage(cause));
      return false;
    }
  };
  return { error, run, setError };
}
