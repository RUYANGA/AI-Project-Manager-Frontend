"use client"

import {
  AlarmClockIcon,
  ArrowUpIcon,
  BarChart3Icon,
  CalendarRangeIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  GlobeIcon,
  RotateCcwIcon,
  SparklesIcon,
  SquarePenIcon,
  TriangleAlertIcon,
  WrenchIcon,
  XIcon,
} from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react"

import { Markdown } from "@/components/assistant/markdown"
import { LogoMark } from "@/components/shared/logo"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useQueryClient } from "@tanstack/react-query"
import { useMe } from "@/hooks/use-auth"
import { api } from "@/lib/api/client"
import { ApiError, errorMessage } from "@/lib/api/errors"
import type { ChatResponse, ToolCallRecord } from "@/lib/api/types"
import { cn } from "@/lib/utils"

const MAX_LENGTH = 4000
const STORAGE_KEY = "apm-chat-v1"
const CONVERSATION_KEY = "apm-chat-conversation"

type Message =
  | { id: string; role: "user"; content: string }
  | { id: string; role: "assistant"; content: string; tools: ToolCallRecord[] }
  | { id: string; role: "error"; content: string; retryAt?: string; retryOf: string }

const SUGGESTIONS = [
  { icon: AlarmClockIcon, title: "What's overdue?", prompt: "Which projects are overdue, and who is responsible for each?" },
  { icon: BarChart3Icon, title: "Portfolio summary", prompt: "Give me a short summary of all projects: status, progress and risks." },
  { icon: CalendarRangeIcon, title: "Upcoming deadlines", prompt: "What is due in the next two weeks? List them by deadline." },
  { icon: GlobeIcon, title: "Mu Kinyarwanda", prompt: "Ni iyihe mishinga ifite ibyihutirwa byinshi (high priority)?" },
]

const TOOL_LABELS: Record<string, string> = {
  list_projects: "Listed projects",
  search_projects: "Searched projects",
  get_project: "Looked up a project",
  project_statistics: "Checked statistics",
  create_project: "Created a project",
  update_project: "Updated a project",
}

const newId = () => Math.random().toString(36).slice(2, 10)

export function ChatView({ initialPrompt }: { initialPrompt?: string }) {
  const { data: me } = useMe()
  const qc = useQueryClient()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const sentInitial = useRef(false)
  const conversationId = useRef<string | null>(null)

  // Restore the conversation for this browser tab.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY)
      if (saved) setMessages(JSON.parse(saved) as Message[])
      conversationId.current = sessionStorage.getItem(CONVERSATION_KEY)
    } catch {
      sessionStorage.removeItem(STORAGE_KEY)
      sessionStorage.removeItem(CONVERSATION_KEY)
    }
  }, [])

  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-50)))
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" })
  }, [messages, pending])

  // A new chat also starts a new conversation on the server, so the assistant forgets the old one.
  const startNewChat = useCallback(() => {
    conversationId.current = null
    sessionStorage.removeItem(CONVERSATION_KEY)
    setMessages([])
  }, [])

  const send = useCallback(
    async (text: string, replaceErrorId?: string) => {
      const content = text.trim()
      if (!content || pending) return
      const userMessage: Message = { id: newId(), role: "user", content }
      setMessages((prev) => [...prev.filter((m) => m.id !== replaceErrorId), ...(replaceErrorId ? [] : [userMessage])])
      setInput("")
      setPending(true)
      try {
        const res = await api<ChatResponse>("chat", {
          method: "POST",
          body: { message: content },
          headers: conversationId.current ? { "X-Conversation-ID": conversationId.current } : undefined,
        })
        if (res.conversation_id) {
          conversationId.current = res.conversation_id
          sessionStorage.setItem(CONVERSATION_KEY, res.conversation_id)
        }
        setMessages((prev) => [...prev, { id: newId(), role: "assistant", content: res.answer, tools: res.tool_calls }])
        // The assistant may have created or updated projects: refresh any project views.
        if (res.tool_calls.some((t) => t.name.startsWith("create") || t.name.startsWith("update"))) {
          void qc.invalidateQueries({ queryKey: ["projects"] })
        }
      } catch (error) {
        const retryAt = error instanceof ApiError && error.code === "ai_rate_limited" ? error.retryAt?.toISOString() : undefined
        setMessages((prev) => [...prev, { id: newId(), role: "error", content: errorMessage(error), retryAt, retryOf: content }])
      } finally {
        setPending(false)
        textareaRef.current?.focus()
      }
    },
    [pending, qc]
  )

  useEffect(() => {
    if (initialPrompt && !sentInitial.current) {
      sentInitial.current = true
      void send(initialPrompt)
      window.history.replaceState(null, "", "/assistant")
    }
  }, [initialPrompt, send])

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      void send(input)
    }
  }

  const empty = messages.length === 0 && !pending
  const firstName = me?.full_name.split(" ")[0]

  return (
    <div className="flex h-[calc(100dvh-3.5rem-1rem)] flex-col md:h-[calc(100dvh-3.5rem-1rem)]">
      {!empty && (
        <div className="flex items-center justify-end gap-2 px-4 pt-3 md:px-6">
          <Button variant="ghost" size="sm" onClick={startNewChat} disabled={pending}>
            <SquarePenIcon /> New chat
          </Button>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-3xl px-4 py-6 md:px-6">
          {empty ? (
            <div className="flex min-h-[55vh] flex-col items-center justify-center gap-8 text-center">
              <div className="space-y-3">
                <LogoMark className="mx-auto size-12 rounded-2xl [&_svg]:size-6" />
                <h1 className="text-2xl font-semibold tracking-tight">
                  {firstName ? `How can I help, ${firstName}?` : "How can I help you today?"}
                </h1>
                <p className="mx-auto max-w-md text-sm text-muted-foreground">
                  Ask about your projects, deadlines and progress, or tell me to create or update a project. I answer in your
                  language: English, Kinyarwanda, Français, Kiswahili…
                </p>
              </div>
              <div className="grid w-full gap-3 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => void send(s.prompt)}
                    className="group flex items-start gap-3 rounded-xl border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <s.icon className="size-4" />
                    </span>
                    <span className="space-y-0.5">
                      <span className="block text-sm font-medium">{s.title}</span>
                      <span className="line-clamp-2 block text-xs text-muted-foreground">{s.prompt}</span>
                    </span>
                  </button>
                ))}
              </div>
              {!me && (
                <p className="text-xs text-muted-foreground">
                  You&apos;re chatting as a guest.{" "}
                  <Link href="/login?next=/assistant" className="font-medium text-foreground underline underline-offset-4">
                    Sign in
                  </Link>{" "}
                  to also manage projects in the app.
                </p>
              )}
            </div>
          ) : (
            <ol className="space-y-6" aria-live="polite">
              {messages.map((m) => (
                <li key={m.id}>
                  {m.role === "user" ? (
                    <UserBubble content={m.content} name={me?.full_name} />
                  ) : m.role === "assistant" ? (
                    <AssistantBubble content={m.content} tools={m.tools} />
                  ) : (
                    <ErrorBubble message={m} disabled={pending} onRetry={() => void send(m.retryOf, m.id)} onDismiss={() => setMessages((prev) => prev.filter((x) => x.id !== m.id))} />
                  )}
                </li>
              ))}
              {pending && (
                <li>
                  <TypingIndicator />
                </li>
              )}
            </ol>
          )}
        </div>
      </div>

      <div className="bg-gradient-to-t from-background via-background to-transparent px-4 pt-2 pb-4 md:px-6">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void send(input)
          }}
          className="mx-auto w-full max-w-3xl"
        >
          <div className="relative rounded-2xl border bg-card shadow-sm transition-shadow focus-within:border-primary/40 focus-within:ring-3 focus-within:ring-primary/10">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, MAX_LENGTH))}
              onKeyDown={onKeyDown}
              placeholder="Ask about your projects…"
              rows={1}
              autoFocus
              aria-label="Message the assistant"
              className="max-h-48 min-h-14 resize-none border-0 bg-transparent px-4 py-4 pr-14 shadow-none focus-visible:ring-0 dark:bg-transparent"
            />
            <Button type="submit" size="icon" className="absolute right-2.5 bottom-2.5 rounded-xl" disabled={!input.trim() || pending} aria-label="Send message">
              <ArrowUpIcon />
            </Button>
          </div>
          <p className="mt-2 flex justify-between px-1 text-[11px] text-muted-foreground">
            <span>
              <kbd className="font-sans">Enter</kbd> to send · <kbd className="font-sans">Shift + Enter</kbd> for a new line
            </span>
            {input.length > MAX_LENGTH * 0.8 && (
              <span className={cn(input.length >= MAX_LENGTH && "text-destructive")}>
                {input.length}/{MAX_LENGTH}
              </span>
            )}
          </p>
        </form>
      </div>
    </div>
  )
}

function UserBubble({ content, name }: { content: string; name?: string }) {
  return (
    <div className="flex justify-end gap-3">
      <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-sm whitespace-pre-wrap text-primary-foreground">{content}</div>
      {name && <UserAvatar name={name} className="hidden sm:flex" />}
    </div>
  )
}

function AssistantBubble({ content, tools }: { content: string; tools: ToolCallRecord[] }) {
  const [copied, setCopied] = useState(false)
  const [showTools, setShowTools] = useState(false)
  return (
    <div className="group flex gap-3">
      <LogoMark className="mt-0.5 size-7 rounded-lg [&_svg]:size-4" />
      <div className="min-w-0 flex-1 space-y-2">
        <Markdown>{content}</Markdown>
        <div className="flex flex-wrap items-center gap-1">
          {tools.length > 0 && (
            <button
              type="button"
              onClick={() => setShowTools((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted"
              aria-expanded={showTools}
            >
              <WrenchIcon className="size-3" />
              Used {tools.length} tool{tools.length === 1 ? "" : "s"}
              <ChevronDownIcon className={cn("size-3 transition-transform", showTools && "rotate-180")} />
            </button>
          )}
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                  onClick={() => {
                    void navigator.clipboard.writeText(content)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 1500)
                  }}
                  aria-label="Copy answer"
                />
              }
            >
              {copied ? <CheckIcon /> : <CopyIcon />}
            </TooltipTrigger>
            <TooltipContent>{copied ? "Copied" : "Copy"}</TooltipContent>
          </Tooltip>
        </div>
        {showTools && (
          <ul className="space-y-1.5 rounded-lg border bg-muted/30 p-3 text-xs">
            {tools.map((t, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className={cn("mt-1 size-1.5 shrink-0 rounded-full", t.ok ? "bg-emerald-500" : "bg-rose-500")} />
                <span className="font-medium">{TOOL_LABELS[t.name] ?? t.name}</span>
                {Object.keys(t.arguments).length > 0 && (
                  <code className="truncate text-muted-foreground">
                    {Object.entries(t.arguments)
                      .filter(([, v]) => v !== null && v !== undefined)
                      .map(([k, v]) => `${k}: ${String(v)}`)
                      .join(", ")}
                  </code>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function ErrorBubble({
  message,
  disabled,
  onRetry,
  onDismiss,
}: {
  message: Extract<Message, { role: "error" }>
  disabled: boolean
  onRetry: () => void
  onDismiss: () => void
}) {
  const retryAt = message.retryAt ? new Date(message.retryAt) : null
  const [waiting, setWaiting] = useState(Boolean(message.retryAt))
  useEffect(() => {
    if (!message.retryAt) return
    const id = setTimeout(() => setWaiting(false), Math.max(0, new Date(message.retryAt).getTime() - Date.now()))
    return () => clearTimeout(id)
  }, [message.retryAt])
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
        <TriangleAlertIcon className="size-4" />
      </span>
      <div className="flex-1 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm">
        <p>{message.content}</p>
        {retryAt && (
          <p className="mt-1 text-xs text-muted-foreground">
            Available again at {retryAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.
          </p>
        )}
        <div className="mt-2 flex gap-2">
          <Button size="xs" variant="outline" onClick={onRetry} disabled={disabled || waiting}>
            <RotateCcwIcon /> Try again
          </Button>
          <Button size="xs" variant="ghost" onClick={onDismiss}>
            <XIcon /> Dismiss
          </Button>
        </div>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-3" role="status" aria-label="The assistant is thinking">
      <LogoMark className="size-7 rounded-lg [&_svg]:size-4" />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <span className="flex gap-1">
          {[0, 150, 300].map((delay) => (
            <span key={delay} className="size-1.5 animate-bounce rounded-full bg-primary/60" style={{ animationDelay: `${delay}ms` }} />
          ))}
        </span>
        <span className="flex items-center gap-1">
          <SparklesIcon className="size-3.5 text-primary" /> Checking your projects…
        </span>
      </div>
    </div>
  )
}
