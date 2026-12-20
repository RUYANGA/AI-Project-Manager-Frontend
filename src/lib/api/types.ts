/** Types mirroring the FastAPI schemas (see the backend's /docs). */

export type UserRole = "user" | "admin"

export interface User {
  id: number
  email: string
  full_name: string
  role: UserRole
  is_active: boolean
  is_verified: boolean
  last_login_at: string | null
  created_at: string
}

export interface AdminUser extends User {
  failed_login_attempts: number
  locked_until: string | null
  updated_at: string
}

export interface Paginated<T> {
  total: number
  items: T[]
}

export type ProjectStatus = "planned" | "in_progress" | "on_hold" | "completed" | "cancelled"
export type ProjectPriority = "low" | "medium" | "high"

export interface Project {
  id: number
  name: string
  owner: string
  description: string | null
  status: ProjectStatus
  priority: ProjectPriority
  progress: number
  deadline: string | null
  is_overdue: boolean
  created_at: string
  updated_at: string
}

export interface ProjectInput {
  name: string
  /** Email of the owning account. Leave out to own it yourself; only admins can choose someone else. */
  owner?: string
  description?: string | null
  status?: ProjectStatus
  priority?: ProjectPriority
  progress?: number
  deadline?: string | null
}

export interface OverdueProject {
  id: number
  name: string
  owner: string
  deadline: string
  days_overdue: number
}

export interface ProjectStatistics {
  total: number
  by_status: Partial<Record<ProjectStatus, number>>
  by_priority: Partial<Record<ProjectPriority, number>>
  average_progress: number
  overdue_count: number
  overdue: OverdueProject[]
  due_within_14_days: Project[]
}

export interface ToolCallRecord {
  name: string
  arguments: Record<string, unknown>
  result: unknown
  ok: boolean
}

export interface ChatResponse {
  answer: string
  tool_calls: ToolCallRecord[]
  model: string
  /** Sent back with the next message so the assistant remembers the conversation. */
  conversation_id?: string
}

export interface MessageResponse {
  message: string
}

export interface ResetTokenResponse {
  reset_token: string
  expires_in: number
}

export interface AdminUserInput {
  email?: string
  full_name?: string
  password?: string
  role?: UserRole
  is_active?: boolean
  is_verified?: boolean
}
