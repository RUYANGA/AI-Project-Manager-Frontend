"use client"

import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"

import type { ProjectStatistics } from "@/lib/api/types"
import { PRIORITY_OPTIONS, PRIORITY_STYLE, STATUS_OPTIONS, STATUS_STYLE } from "@/lib/constants"

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { name?: string; value?: number; payload?: { label?: string } }[] }) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-xs shadow-md">
      <span className="text-muted-foreground">{item.payload?.label ?? item.name}: </span>
      <span className="font-semibold tabular-nums">{item.value}</span>
    </div>
  )
}

export function StatusChart({ stats }: { stats: ProjectStatistics }) {
  const data = STATUS_OPTIONS.map((o) => ({ label: o.label, value: stats.by_status[o.value] ?? 0, fill: STATUS_STYLE[o.value].chart }))
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }}>
          <XAxis type="number" hide allowDecimals={false} />
          <YAxis type="category" dataKey="label" width={84} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--muted-foreground)" }} />
          <Tooltip cursor={{ fill: "var(--muted)", opacity: 0.6 }} content={<ChartTooltip />} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={18}>
            {data.map((d) => (
              <Cell key={d.label} fill={d.fill} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function PriorityChart({ stats }: { stats: ProjectStatistics }) {
  const data = PRIORITY_OPTIONS.map((o) => ({ label: o.label, value: stats.by_priority[o.value] ?? 0, fill: PRIORITY_STYLE[o.value].chart }))
  const total = data.reduce((sum, d) => sum + d.value, 0)
  return (
    <div className="flex items-center gap-6">
      <div className="relative size-40 shrink-0">
        <ResponsiveContainer>
          <PieChart>
            <Tooltip content={<ChartTooltip />} />
            <Pie data={total ? data : [{ label: "None", value: 1, fill: "var(--muted)" }]} dataKey="value" nameKey="label" innerRadius={52} outerRadius={72} paddingAngle={total ? 3 : 0} strokeWidth={0}>
              {(total ? data : [{ label: "None", fill: "var(--muted)" }]).map((d) => (
                <Cell key={d.label} fill={d.fill} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{total}</span>
          <span className="text-xs text-muted-foreground">projects</span>
        </div>
      </div>
      <ul className="flex-1 space-y-3 text-sm">
        {data.map((d) => (
          <li key={d.label} className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full" style={{ background: d.fill }} />
            <span className="flex-1 text-muted-foreground">{d.label}</span>
            <span className="font-medium tabular-nums">{d.value}</span>
            <span className="w-10 text-right text-xs tabular-nums text-muted-foreground">
              {total ? Math.round((d.value / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
