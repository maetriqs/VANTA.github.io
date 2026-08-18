"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Handles GitHub Pages SPA redirect trick
// 404.html encodes the URL as /?/path and redirects here
export function GithubPagesRedirectHandler() {
  const router = useRouter();

  useEffect(() => {
    const search = window.location.search;
    if (search.startsWith("?/")) {
      const path = search.slice(1).replace(/~and~/g, "&");
      const url = new URL(path, window.location.origin);
      const fullPath = url.pathname + url.search + url.hash;
      window.history.replaceState(null, "", fullPath);
      router.replace(fullPath);
    }
  }, [router]);

  return null;
}
