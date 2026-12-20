import { BotIcon, GlobeIcon, ShieldCheckIcon } from "lucide-react"

import { Logo } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"

const POINTS = [
  { icon: BotIcon, title: "Ask, don't search", text: "“Which projects are overdue?” Get the answer in seconds." },
  { icon: GlobeIcon, title: "Speaks your language", text: "English, Kinyarwanda, French, Swahili and many more." },
  { icon: ShieldCheckIcon, title: "Secure by design", text: "Verified accounts, locked-down sessions, admin controls." },
]

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden overflow-hidden bg-zinc-950 p-10 text-white lg:flex lg:flex-col">
        <div className="bg-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
        <div className="absolute -top-32 -left-24 size-[28rem] rounded-full bg-indigo-600/40 blur-3xl" />
        <div className="absolute -bottom-40 right-0 size-[24rem] rounded-full bg-violet-600/30 blur-3xl" />
        <div className="relative">
          <Logo className="text-white" />
        </div>
        <div className="relative mt-auto max-w-md space-y-8">
          <div className="space-y-3">
            <h2 className="text-3xl font-semibold leading-tight tracking-tight">Every project, one conversation away.</h2>
            <p className="text-zinc-400">
              Plan work, track deadlines and keep your team aligned, with an assistant that understands your projects.
            </p>
          </div>
          <ul className="space-y-5">
            {POINTS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon className="size-4.5" />
                </span>
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-zinc-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative mt-12 text-xs text-zinc-500">© AI Project Manager</p>
      </aside>

      <main className="flex flex-col">
        <header className="flex items-center justify-between p-5 lg:justify-end">
          <Logo className="lg:hidden" />
          <ThemeToggle />
        </header>
        <div className="flex flex-1 items-center justify-center px-5 pb-16">
          <div className="w-full max-w-sm">{children}</div>
        </div>
      </main>
    </div>
  )
}
