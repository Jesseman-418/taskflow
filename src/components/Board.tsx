"use client";

import { useState, useCallback } from "react";
import { Column } from "./Column";
import { SearchFilter } from "./SearchFilter";
import { TaskDetail } from "./TaskDetail";
import { CreateTaskModal } from "./CreateTaskModal";
import type {
  BoardWithTasks,
  TaskWithLabels,
  TaskStatus,
  TaskPriority,
  Label,
} from "@/types";
import { COLUMNS } from "@/types";

interface BoardProps {
  board: BoardWithTasks;
  labels: Label[];
}

export function Board({ board, labels }: BoardProps) {
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | null>(
    null
  );
  const [selectedTask, setSelectedTask] = useState<TaskWithLabels | null>(null);
  const [createModalStatus, setCreateModalStatus] =
    useState<TaskStatus | null>(null);

  const filteredTasks = board.tasks.filter((task) => {
    const matchesSearch =
      !search ||
      task.title.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase());

    const matchesPriority =
      !priorityFilter || task.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

  const getColumnTasks = useCallback(
    (status: TaskStatus): TaskWithLabels[] => {
      return filteredTasks
        .filter((task) => task.status === status)
        .sort((a, b) => a.order - b.order);
    },
    [filteredTasks]
  );

  return (
    <>
      <div className="workspace-topbar"><span>Workspace</span><span aria-hidden="true">/</span><strong>{board.name}</strong></div>
      <header className="board-hero">
        <div>
          <h1>{board.name}</h1>
          <p>{board.tasks.length} {board.tasks.length === 1 ? "task" : "tasks"} <span aria-hidden="true">·</span> {board.tasks.filter((task) => task.status === "done").length} completed</p>
        </div>
        <button className="btn-primary new-task" onClick={() => setCreateModalStatus("todo")}><span aria-hidden="true">+</span> New task</button>
      </header>
      <SearchFilter
        onSearchChange={setSearch}
        onPriorityFilter={setPriorityFilter}
        activePriority={priorityFilter}
        taskCount={filteredTasks.length}
      />

      <div className="board-scroll">
        <div className="board-columns">
          {COLUMNS.map((column) => (
            <Column
              key={column.id}
              config={column}
              tasks={getColumnTasks(column.id)}
              onTaskClick={setSelectedTask}
              onAddTask={() => setCreateModalStatus(column.id)}
            />
          ))}
        </div>
      </div>

      {/* Task detail side panel */}
      {selectedTask && (
        <TaskDetail
          task={selectedTask}
          labels={labels}
          onClose={() => setSelectedTask(null)}
        />
      )}

      {/* Create task modal */}
      {createModalStatus !== null && (
        <CreateTaskModal
          boardId={board.id}
          defaultStatus={createModalStatus}
          labels={labels}
          onClose={() => setCreateModalStatus(null)}
        />
      )}
    </>
  );
}
