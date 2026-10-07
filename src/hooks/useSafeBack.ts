import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

/** Go back one screen, or to Home when the page was opened directly. */
export const useSafeBack = (fallback = "/") => {
  const navigate = useNavigate();
  return useCallback(() => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(fallback, { replace: true });
  }, [navigate, fallback]);
};
