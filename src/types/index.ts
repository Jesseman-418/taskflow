export type TaskStatus = "todo" | "in_progress" | "done";

export type TaskPriority = "low" | "medium" | "high" | "urgent";

export interface Label {
  id: string;
  name: string;
  color: string;
}

export interface TaskWithLabels {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  order: number;
  dueDate: Date | null;
  boardId: string;
  labels: { label: Label }[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Board {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BoardWithTasks extends Board {
  tasks: TaskWithLabels[];
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  boardId: string;
  labelIds?: string[];
}

export interface UpdateTaskInput {
  id: string;
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  order?: number;
  dueDate?: string | null;
  labelIds?: string[];
}

export interface ColumnConfig {
  id: TaskStatus;
  title: string;
  color: string;
  bgColor: string;
}

export const COLUMNS: ColumnConfig[] = [
  {
    id: "todo",
    title: "To Do",
    color: "text-blue-400",
    bgColor: "bg-blue-500/10",
  },
  {
    id: "in_progress",
    title: "In Progress",
    color: "text-amber-400",
    bgColor: "bg-amber-500/10",
  },
  {
    id: "done",
    title: "Done",
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
  },
];

export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; color: string; bgColor: string }
> = {
  low: { label: "Low", color: "text-green-400", bgColor: "bg-green-500/20" },
  medium: {
    label: "Medium",
    color: "text-amber-400",
    bgColor: "bg-amber-500/20",
  },
  high: {
    label: "High",
    color: "text-orange-400",
    bgColor: "bg-orange-500/20",
  },
  urgent: { label: "Urgent", color: "text-red-400", bgColor: "bg-red-500/20" },
};
