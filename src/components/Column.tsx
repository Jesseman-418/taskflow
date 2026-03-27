"use client";

import { useState, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TaskCard } from "./TaskCard";
import { moveTask } from "@/lib/actions";
import type { ColumnConfig, TaskWithLabels, TaskStatus } from "@/types";

interface ColumnProps {
  config: ColumnConfig;
  tasks: TaskWithLabels[];
  boardId: string;
  onTaskClick: (task: TaskWithLabels) => void;
  onAddTask: () => void;
}

export function Column({
  config,
  tasks,
  boardId,
  onTaskClick,
  onAddTask,
}: ColumnProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (!isDragOver) setIsDragOver(true);
    },
    [isDragOver]
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      // Only trigger if leaving the column container itself
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX;
      const y = e.clientY;
      if (
        x < rect.left ||
        x > rect.right ||
        y < rect.top ||
        y > rect.bottom
      ) {
        setIsDragOver(false);
      }
    },
    []
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);

      const taskId = e.dataTransfer.getData("text/plain");
      const sourceStatus = e.dataTransfer.getData(
        "application/status"
      ) as TaskStatus;

      if (!taskId) return;

      // Calculate drop position based on mouse position relative to existing cards
      const columnEl = e.currentTarget;
      const taskCards = columnEl.querySelectorAll("[data-task-id]");
      let dropIndex = tasks.length;

      for (let i = 0; i < taskCards.length; i++) {
        const card = taskCards[i] as HTMLElement;
        const cardRect = card.getBoundingClientRect();
        const cardCenter = cardRect.top + cardRect.height / 2;

        if (e.clientY < cardCenter) {
          dropIndex = i;
          break;
        }
      }

      startTransition(async () => {
        await moveTask(taskId, config.id, dropIndex);
        router.refresh();
      });
    },
    [config.id, tasks.length, router]
  );

  return (
    <div
      className={`flex flex-col min-w-[300px] w-[340px] rounded-xl transition-all ${
        isDragOver ? "drag-over" : "bg-board-surface/30"
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className={`w-2.5 h-2.5 rounded-full ${config.bgColor}`}>
            <div
              className={`w-2.5 h-2.5 rounded-full ${config.bgColor} animate-pulse`}
            />
          </div>
          <h2 className={`font-semibold text-sm ${config.color}`}>
            {config.title}
          </h2>
          <span className="text-xs text-gray-500 bg-board-bg px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </div>

        <button
          onClick={onAddTask}
          className="text-gray-500 hover:text-gray-300 transition-colors p-1 rounded-lg hover:bg-board-card"
          title={`Add task to ${config.title}`}
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
        </button>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-2">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onClick={() => onTaskClick(task)}
          />
        ))}

        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <svg
              className="w-10 h-10 text-gray-600 mb-3"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
            <p className="text-xs text-gray-500">No tasks yet</p>
            <button
              onClick={onAddTask}
              className="text-xs text-blue-400 hover:text-blue-300 mt-1"
            >
              Add one
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
