import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Anichur Rahman",
    short_name: "A. Rahman",
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#1f55b5",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
