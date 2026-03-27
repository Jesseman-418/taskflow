"use client";

import { useState } from "react";
import type { TaskPriority } from "@/types";
import { PRIORITY_CONFIG } from "@/types";

interface SearchFilterProps {
  onSearchChange: (search: string) => void;
  onPriorityFilter: (priority: TaskPriority | null) => void;
  activePriority: TaskPriority | null;
  taskCount: number;
}

export function SearchFilter({
  onSearchChange,
  onPriorityFilter,
  activePriority,
  taskCount,
}: SearchFilterProps) {
  const [search, setSearch] = useState("");

  const handleSearchChange = (value: string) => {
    setSearch(value);
    onSearchChange(value);
  };

  const priorities: (TaskPriority | null)[] = [
    null,
    "urgent",
    "high",
    "medium",
    "low",
  ];

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 px-4 sm:px-6 py-3 bg-board-surface/50 border-b border-board-border">
      {/* Search */}
      <div className="relative flex-1 max-w-md w-full">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search tasks..."
          className="input-field pl-10 text-sm"
        />
        {search && (
          <button
            onClick={() => handleSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Priority filters */}
      <div className="flex items-center gap-1.5">
        {priorities.map((p) => (
          <button
            key={p ?? "all"}
            onClick={() => onPriorityFilter(p)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activePriority === p
                ? p === null
                  ? "bg-blue-600 text-white"
                  : `${PRIORITY_CONFIG[p].bgColor} ${PRIORITY_CONFIG[p].color}`
                : "bg-board-card text-gray-400 hover:text-gray-200 hover:bg-board-hover"
            }`}
          >
            {p === null ? "All" : PRIORITY_CONFIG[p].label}
          </button>
        ))}
      </div>

      {/* Task count */}
      <span className="text-xs text-gray-500 hidden sm:inline">
        {taskCount} {taskCount === 1 ? "task" : "tasks"}
      </span>
    </div>
  );
}
