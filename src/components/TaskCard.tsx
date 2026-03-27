"use client";

import { useCallback } from "react";
import type { TaskWithLabels, TaskStatus } from "@/types";
import { PRIORITY_CONFIG } from "@/types";

interface TaskCardProps {
  task: TaskWithLabels;
  onClick: () => void;
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  const priorityConfig = PRIORITY_CONFIG[task.priority];

  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== "done";

  const formatDate = (date: Date | null): string => {
    if (!date) return "";
    const d = new Date(date);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const handleDragStart = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.dataTransfer.setData("text/plain", task.id);
      e.dataTransfer.setData("application/status", task.status);
      e.dataTransfer.effectAllowed = "move";

      // Slight delay to allow the drag image to render
      requestAnimationFrame(() => {
        const el = e.currentTarget;
        el.classList.add("dragging");
      });
    },
    [task.id, task.status]
  );

  const handleDragEnd = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.currentTarget.classList.remove("dragging");
    },
    []
  );

  return (
    <div
      data-task-id={task.id}
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
      className="card cursor-pointer hover:border-gray-500 hover:shadow-lg group"
    >
      {/* Labels */}
      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {task.labels.map(({ label }) => (
            <span
              key={label.id}
              className="px-2 py-0.5 rounded-full text-[10px] font-medium"
              style={{
                backgroundColor: `${label.color}20`,
                color: label.color,
              }}
            >
              {label.name}
            </span>
          ))}
        </div>
      )}

      {/* Title */}
      <h3 className="text-sm font-medium text-gray-100 mb-1.5 leading-snug">
        {task.title}
      </h3>

      {/* Description preview */}
      {task.description && (
        <p className="text-xs text-gray-400 mb-3 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {/* Footer: Priority + Due Date */}
      <div className="flex items-center justify-between">
        <span
          className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${priorityConfig.bgColor} ${priorityConfig.color}`}
        >
          {priorityConfig.label}
        </span>

        {task.dueDate && (
          <span
            className={`text-[10px] flex items-center gap-1 ${
              isOverdue ? "text-red-400" : "text-gray-500"
            }`}
          >
            <svg
              className="w-3 h-3"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5"
              />
            </svg>
            {formatDate(task.dueDate)}
          </span>
        )}
      </div>
    </div>
  );
}
