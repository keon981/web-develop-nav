// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig, envField } from "astro/config"
import react from "@astrojs/react"

// https://astro.build/config
export default defineConfig({
  env: {
    // build 時讀取，不會打包進前端
    schema: {
      NOTION_TOKEN: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      NOTION_DATABASE_ID: envField.string({
        context: "server",
        access: "secret",
        optional: true,
      }),
      NOTION_MOCK: envField.boolean({
        context: "server",
        access: "secret",
        default: false,
      }),
    },
  },
  image: {
    // build 時下載 Notion 上傳的圖片（網址約 1 小時後失效）
    remotePatterns: [
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "**.notion.so" },
      { protocol: "https", hostname: "**.notion-static.com" },
    ],
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react()],
})
