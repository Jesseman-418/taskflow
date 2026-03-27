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
      <SearchFilter
        onSearchChange={setSearch}
        onPriorityFilter={setPriorityFilter}
        activePriority={priorityFilter}
        taskCount={filteredTasks.length}
      />

      <div className="flex-1 overflow-x-auto p-4 sm:p-6">
        <div className="flex gap-4 sm:gap-6 min-h-[calc(100vh-180px)]">
          {COLUMNS.map((column) => (
            <Column
              key={column.id}
              config={column}
              tasks={getColumnTasks(column.id)}
              boardId={board.id}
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
