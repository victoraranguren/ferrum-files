import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ferrum Files",
    short_name: "Ferrum",
    description: "Native Linux file manager and disk cleaner built with Rust + Tauri v2.",
    start_url: "/",
    display: "standalone",
    background_color: "#0a0b0e",
    theme_color: "#0a0b0e",
    icons: [
      { src: "/ferrum-icon-128.png", sizes: "128x128", type: "image/png" },
      { src: "/ferrum-icon.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
