import {
  AlarmClockIcon,
  ArrowRightIcon,
  BotIcon,
  ChartPieIcon,
  GlobeIcon,
  LockKeyholeIcon,
  SparklesIcon,
  UsersIcon,
  WrenchIcon,
} from "lucide-react"
import { cookies } from "next/headers"
import Link from "next/link"
import { Suspense, type ReactNode } from "react"

import { Logo, LogoMark } from "@/components/shared/logo"
import { ThemeToggle } from "@/components/shared/theme-toggle"
import { Button } from "@/components/ui/button"
import { REFRESH_COOKIE } from "@/lib/session-cookies"

const FEATURES = [
  { icon: BotIcon, title: "A real assistant, not a chatbot", text: "It reads your live project data and can create or update projects when you ask." },
  { icon: GlobeIcon, title: "Answers in your language", text: "Ask in Kinyarwanda, English, French, Swahili or any other language and get the answer in the same one." },
  { icon: AlarmClockIcon, title: "Deadlines that don't slip", text: "Overdue and upcoming work is flagged automatically on your dashboard." },
  { icon: ChartPieIcon, title: "Portfolio at a glance", text: "Status, priority and progress across every project, visualised in real time." },
  { icon: UsersIcon, title: "Team and admin controls", text: "Roles, account locking, session revocation and a full user directory for administrators." },
  { icon: LockKeyholeIcon, title: "Secure by default", text: "Verified emails, strong passwords, httpOnly sessions. The AI can never touch user accounts." },
]

const LANGS = [
  { lang: "Kinyarwanda", q: "Ni iyihe mishinga yarengeje igihe?", a: "Imishinga 2 yarengeje igihe: Website redesign (iminsi 5) na Mobile app (iminsi 2)." },
  { lang: "English", q: "Which projects are overdue?", a: "2 projects are overdue: Website redesign (5 days) and Mobile app (2 days)." },
  { lang: "Français", q: "Quels projets sont en retard ?", a: "2 projets sont en retard : Website redesign (5 jours) et Mobile app (2 jours)." },
]

/** Renders `member` for signed-in visitors and `guest` otherwise, streaming so the page stays static. */
async function SessionSwitch({ member, guest }: { member: ReactNode; guest: ReactNode }) {
  return (await cookies()).has(REFRESH_COOKIE) ? member : guest
}

function ForSession({ member, guest }: { member: ReactNode; guest: ReactNode }) {
  return (
    <Suspense fallback={guest}>
      <SessionSwitch member={member} guest={guest} />
    </Suspense>
  )
}

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
          <Logo />
          <nav className="hidden flex-1 gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="hover:text-foreground">Features</a>
            <a href="#languages" className="hover:text-foreground">Languages</a>
            <Link href="/assistant" className="hover:text-foreground">Try the assistant</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <ForSession
              member={<Button render={<Link href="/dashboard" />}>Open dashboard <ArrowRightIcon /></Button>}
              guest={
                <>
                  <Button variant="ghost" className="hidden sm:inline-flex" render={<Link href="/login" />}>Sign in</Button>
                  <Button render={<Link href="/register" />}>Get started</Button>
                </>
              }
            />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden">
          <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
          <div className="absolute top-0 left-1/2 -z-10 h-[32rem] w-[60rem] -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 py-20 lg:grid-cols-2 lg:py-28">
            <div className="space-y-7">
              <span className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-xs font-medium backdrop-blur">
                <SparklesIcon className="size-3.5 text-primary" /> AI project management, in your language
              </span>
              <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                Manage every project{" "}
                <span className="bg-gradient-to-r from-indigo-500 to-violet-500 bg-clip-text text-transparent">by conversation.</span>
              </h1>
              <p className="max-w-lg text-lg text-muted-foreground">
                Track progress, deadlines and priorities, then just ask: “What&apos;s at risk this week?” Your assistant
                answers from live data in seconds.
              </p>
              <div className="flex flex-wrap gap-3">
                <ForSession
                  member={<Button size="lg" className="h-11 px-5" render={<Link href="/dashboard" />}>Go to dashboard <ArrowRightIcon /></Button>}
                  guest={<Button size="lg" className="h-11 px-5" render={<Link href="/register" />}>Create free account <ArrowRightIcon /></Button>}
                />
                <Button size="lg" variant="outline" className="h-11 px-5" render={<Link href="/assistant" />}>
                  <BotIcon /> Try the assistant
                </Button>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-violet-500/10 blur-2xl" />
              <div className="rounded-2xl border bg-card p-5 shadow-xl shadow-indigo-500/5">
                <div className="mb-4 flex items-center gap-2 border-b pb-4">
                  <LogoMark className="size-7 [&_svg]:size-4" />
                  <span className="text-sm font-medium">AI Assistant</span>
                  <span className="ml-auto flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                    <span className="size-1.5 rounded-full bg-emerald-500" /> Online
                  </span>
                </div>
                <div className="space-y-4 text-sm">
                  <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-tr-md bg-primary px-4 py-2.5 text-primary-foreground">
                    Which projects are behind schedule?
                  </div>
                  <div className="flex gap-3">
                    <LogoMark className="size-7 shrink-0 [&_svg]:size-4" />
                    <div className="space-y-3">
                      <p>Two projects need attention:</p>
                      <div className="space-y-2">
                        {[
                          { name: "Website redesign", owner: "Alice", late: "5 days late", pct: 70 },
                          { name: "Mobile app launch", owner: "Jean", late: "2 days late", pct: 45 },
                        ].map((p) => (
                          <div key={p.name} className="rounded-lg border bg-background p-3">
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-medium">{p.name}</span>
                              <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-600 dark:text-rose-400">{p.late}</span>
                            </div>
                            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                              <span>{p.owner}</span>
                              <div className="h-1.5 flex-1 rounded-full bg-muted">
                                <div className="h-full rounded-full bg-indigo-500" style={{ width: `${p.pct}%` }} />
                              </div>
                              <span className="tabular-nums">{p.pct}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground">
                        <WrenchIcon className="size-3" /> Used 1 tool
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
          <div className="mx-auto mb-12 max-w-2xl space-y-3 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Everything you need to deliver on time</h2>
            <p className="text-muted-foreground">A focused project workspace with an AI teammate built in.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border bg-card p-6 transition-shadow hover:shadow-md">
                <span className="mb-4 flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mb-1.5 font-semibold">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="languages" className="scroll-mt-20 border-y bg-muted/30">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="mx-auto mb-12 max-w-2xl space-y-3 text-center">
              <h2 className="text-3xl font-semibold tracking-tight">Ask in any language. Get answers in yours.</h2>
              <p className="text-muted-foreground">The assistant detects your language automatically, from Kinyarwanda to French and beyond.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {LANGS.map((l) => (
                <div key={l.lang} className="space-y-3 rounded-2xl border bg-card p-5">
                  <span className="text-xs font-semibold tracking-wide text-primary uppercase">{l.lang}</span>
                  <p className="ml-auto w-fit rounded-2xl rounded-tr-md bg-primary px-3.5 py-2 text-sm text-primary-foreground">{l.q}</p>
                  <p className="rounded-2xl rounded-tl-md bg-muted px-3.5 py-2 text-sm">{l.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 px-8 py-14 text-center text-white">
            <div className="bg-grid absolute inset-0 opacity-20" />
            <div className="relative mx-auto max-w-xl space-y-5">
              <h2 className="text-3xl font-semibold tracking-tight">Ready to take control of your projects?</h2>
              <p className="text-indigo-100">Create your account in under a minute. No credit card required.</p>
              <ForSession
                member={<Button size="lg" variant="secondary" className="h-11 px-6" render={<Link href="/dashboard" />}>Open dashboard <ArrowRightIcon /></Button>}
                guest={<Button size="lg" variant="secondary" className="h-11 px-6" render={<Link href="/register" />}>Get started <ArrowRightIcon /></Button>}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row">
          <Logo />
          <p>© AI Project Manager. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
