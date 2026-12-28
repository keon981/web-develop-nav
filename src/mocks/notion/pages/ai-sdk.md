## 核心

### 產生文字

```ts
import { generateText } from "ai"

const { text } = await generateText({
  model: "anthropic/claude-sonnet-5.5",
  prompt: "用一句話介紹 React",
})
```

### 結構化輸出

```ts
import { generateText, Output } from "ai"
import { z } from "zod"

const { output } = await generateText({
  model: "anthropic/claude-sonnet-5.5",
  output: Output.object({
    schema: z.object({
      title: z.string(),
      tags: z.array(z.string()),
    }),
  }),
  prompt: "替這篇文章下標題與標籤：…",
})
```

### 工具

```ts
import { generateText, isStepCount, tool } from "ai"

await generateText({
  model: "anthropic/claude-sonnet-5.5",
  tools: {
    weather: tool({
      description: "查詢天氣",
      inputSchema: z.object({ city: z.string() }),
      execute: async ({ city }) => getWeather(city),
    }),
  },
  stopWhen: isStepCount(5),
  prompt: "台北今天要帶傘嗎？",
})
```

<callout icon="💡" color="yellow_bg">
結構化輸出本身也算一個步驟，與工具並用時 <code>stopWhen</code> 至少多加 1。
</callout>

## 聊天介面

### 伺服器端

```ts
export async function POST(req: Request) {
  const { messages } = await req.json()

  const result = streamText({
    model: "anthropic/claude-sonnet-5.5",
    messages: await convertToModelMessages(messages),
  })

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  })
}
```

### 前端

```ts
import { useChat } from "@ai-sdk/react"

const { messages, sendMessage, status } = useChat()

sendMessage({ text: input })
```
