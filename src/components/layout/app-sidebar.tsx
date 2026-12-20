"use client"

import {
  BotIcon,
  ChevronsUpDownIcon,
  FolderKanbanIcon,
  LayoutDashboardIcon,
  LogInIcon,
  LogOutIcon,
  SettingsIcon,
  SparklesIcon,
  UsersIcon,
} from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Suspense } from "react"
import { toast } from "sonner"

import { LogoMark } from "@/components/shared/logo"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar"
import { useLogout, useMe } from "@/hooks/use-auth"
import { APP_NAME } from "@/lib/constants"

const WORKSPACE = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon, private: true },
  { href: "/projects", label: "Projects", icon: FolderKanbanIcon, private: true },
  { href: "/assistant", label: "AI Assistant", icon: BotIcon, private: false },
]

export function AppSidebar() {
  const { data: me, isPending } = useMe()
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href={me ? "/dashboard" : "/"} />}>
              <LogoMark />
              <div className="grid flex-1 text-left leading-tight">
                <span className="truncate font-semibold">{APP_NAME}</span>
                <span className="truncate text-xs text-muted-foreground">Workspace</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <Suspense fallback={<NavSkeleton />}>
          <SidebarNav />
        </Suspense>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>{me ? <UserMenu /> : !isPending && <GuestButton />}</SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}

function NavSkeleton() {
  return (
    <SidebarGroup>
      <SidebarMenu>
        {Array.from({ length: 3 }, (_, i) => (
          <SidebarMenuItem key={i}>
            <SidebarMenuSkeleton showIcon />
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function SidebarNav() {
  const pathname = usePathname()
  const { data: me, isPending } = useMe()
  const { setOpenMobile } = useSidebar()
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)
  const items = WORKSPACE.filter((item) => !item.private || me)
  if (isPending) return <NavSkeleton />

  return (
    <>
      <SidebarGroup>
        <SidebarGroupLabel>Workspace</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {items.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  isActive={isActive(item.href)}
                  tooltip={item.label}
                  render={<Link href={item.href} onClick={() => setOpenMobile(false)} />}
                >
                  <item.icon />
                  <span>{item.label}</span>
                  {item.href === "/assistant" && (
                    <Badge variant="secondary" className="ml-auto h-4 px-1.5 text-[10px] group-data-[collapsible=icon]:hidden">
                      <SparklesIcon /> AI
                    </Badge>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      {me?.role === "admin" && (
        <SidebarGroup>
          <SidebarGroupLabel>Administration</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={isActive("/admin/users")}
                  tooltip="Users"
                  render={<Link href="/admin/users" onClick={() => setOpenMobile(false)} />}
                >
                  <UsersIcon />
                  <span>Users</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      )}
    </>
  )
}

function GuestButton() {
  return (
    <SidebarMenuButton size="lg" tooltip="Sign in" render={<Link href="/login?next=/dashboard" />}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <LogInIcon className="size-4" />
      </span>
      <div className="grid flex-1 text-left leading-tight">
        <span className="font-medium">Sign in</span>
        <span className="text-xs text-muted-foreground">to manage your projects</span>
      </div>
    </SidebarMenuButton>
  )
}

function UserMenu() {
  const router = useRouter()
  const { data: me } = useMe()
  const logout = useLogout()
  const { isMobile } = useSidebar()
  if (!me) return null

  const signOut = () =>
    logout.mutate(undefined, {
      onSettled: () => {
        toast.success("You have been signed out.")
        router.replace("/login")
        router.refresh()
      },
    })

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<SidebarMenuButton size="lg" className="data-popup-open:bg-sidebar-accent" />}>
        <UserAvatar name={me.full_name} />
        <div className="grid flex-1 text-left leading-tight">
          <span className="truncate font-medium">{me.full_name}</span>
          <span className="truncate text-xs text-muted-foreground">{me.email}</span>
        </div>
        <ChevronsUpDownIcon className="ml-auto size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side={isMobile ? "bottom" : "right"} align="end" sideOffset={8} className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <div className="flex items-center gap-2.5">
              <UserAvatar name={me.full_name} />
              <div className="grid leading-tight">
                <span className="truncate font-medium text-foreground">{me.full_name}</span>
                <span className="truncate text-xs text-muted-foreground">{me.email}</span>
              </div>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/settings" />}>
          <SettingsIcon /> Account settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={signOut} disabled={logout.isPending}>
          <LogOutIcon /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
