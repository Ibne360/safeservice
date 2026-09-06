import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  // A new deploy invalidates old JS chunk URLs. If the browser still holds an
  // old page and tries to load a chunk that no longer exists, reload once.
  if (typeof window !== "undefined") {
    window.addEventListener("vite:preloadError", (event) => {
      event.preventDefault();
      if (!sessionStorage.getItem("chunk-reload")) {
        sessionStorage.setItem("chunk-reload", "1");
        window.location.reload();
      }
    });
    window.setTimeout(() => sessionStorage.removeItem("chunk-reload"), 10000);
  }


  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
