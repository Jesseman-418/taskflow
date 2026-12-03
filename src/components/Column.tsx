"use client";

import { useState, useCallback, useTransition } from "react";
import { useRouter } from "next/navigation";
import { TaskCard } from "./TaskCard";
import { moveTask } from "@/lib/actions";
import type { ColumnConfig, TaskWithLabels } from "@/types";

interface ColumnProps {
  config: ColumnConfig;
  tasks: TaskWithLabels[];
  onTaskClick: (task: TaskWithLabels) => void;
  onAddTask: () => void;
}

export function Column({
  config,
  tasks,
  onTaskClick,
  onAddTask,
}: ColumnProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (!isDragOver) setIsDragOver(true);
    },
    [isDragOver]
  );

  const handleDragLeave = useCallback(
    (e: React.DragEvent<HTMLElement>) => {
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
    (e: React.DragEvent<HTMLElement>) => {
      e.preventDefault();
      setIsDragOver(false);

      const taskId = e.dataTransfer.getData("text/plain");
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
    <section
      className={`board-column ${isDragOver ? "drag-over" : ""}`}
      data-status={config.id}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <header className="column-header">
        <span className="column-dot" aria-hidden="true" />
        <h2>{config.title}</h2>
        <span className="column-count" aria-label={`${tasks.length} tasks`}>{tasks.length}</span>
        <button className="icon-button" onClick={onAddTask} aria-label={`Add task to ${config.title}`}>+</button>
      </header>
      <div className="column-cards">
        {tasks.map((task) => <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task)} />)}
        <button className="column-add" onClick={onAddTask}><span aria-hidden="true">+</span> Add task</button>
      </div>
    </section>
  );
}
