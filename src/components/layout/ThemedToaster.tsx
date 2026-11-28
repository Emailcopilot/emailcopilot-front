"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";

/** Sonner toaster that follows the dashboard's dark class on <html>. */
export default function ThemedToaster() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const el = document.documentElement;
    const update = () => setDark(el.classList.contains("dark"));
    update();
    const observer = new MutationObserver(update);
    observer.observe(el, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <Toaster
      theme={dark ? "dark" : "light"}
      position="top-right"
      closeButton={true}
      richColors={true}
    />
  );
}
