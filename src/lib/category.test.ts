import { describe, expect, it } from "vite-plus/test"

import { createAnchorIdFactory, splitLeadingEmoji } from "@/lib/category"

describe("splitLeadingEmoji", () => {
  it("拆出開頭的 emoji", () => {
    expect(splitLeadingEmoji("🎨 CSS相關")).toEqual({
      emoji: "🎨",
      name: "CSS相關",
    })
    expect(splitLeadingEmoji("👨‍💻開發工具")).toEqual({
      emoji: "👨‍💻",
      name: "開發工具",
    })
    expect(splitLeadingEmoji("❤️ 收藏")).toEqual({ emoji: "❤️", name: "收藏" })
  })

  it("沒有 emoji 或只有 emoji 時保持原樣", () => {
    expect(splitLeadingEmoji("CSS相關")).toEqual({
      emoji: null,
      name: "CSS相關",
    })
    expect(splitLeadingEmoji("🔥")).toEqual({ emoji: null, name: "🔥" })
  })
})

describe("createAnchorIdFactory", () => {
  it("空白轉成 -，並避免重複", () => {
    const toId = createAnchorIdFactory()
    expect(toId("UI 元件庫")).toBe("UI-元件庫")
    expect(toId("UI 元件庫")).toBe("UI-元件庫-2")
    expect(toId("C# 工具")).toBe("C-工具")
  })
})
