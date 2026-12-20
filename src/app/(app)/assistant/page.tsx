import type { Metadata } from "next"
import { Suspense } from "react"

import { ChatView } from "@/components/assistant/chat-view"
import { firstParam } from "@/lib/forms"

export const metadata: Metadata = { title: "AI Assistant" }

async function Chat({ searchParams }: { searchParams: PageProps<"/assistant">["searchParams"] }) {
  const q = firstParam((await searchParams).q).slice(0, 4000)
  return <ChatView initialPrompt={q || undefined} />
}

export default function AssistantPage(props: PageProps<"/assistant">) {
  return (
    <Suspense fallback={<ChatView />}>
      <Chat searchParams={props.searchParams} />
    </Suspense>
  )
}
