"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateTask, deleteTask } from "@/lib/actions";
import type { TaskWithLabels, TaskPriority, TaskStatus, Label } from "@/types";
import { PRIORITY_CONFIG, COLUMNS } from "@/types";

interface TaskDetailProps {
  task: TaskWithLabels;
  labels: Label[];
  onClose: () => void;
}

export function TaskDetail({ task, labels, onClose }: TaskDetailProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [dueDate, setDueDate] = useState(
    task.dueDate
      ? new Date(task.dueDate).toISOString().split("T")[0]
      : ""
  );
  const [selectedLabels, setSelectedLabels] = useState<string[]>(
    task.labels.map((tl) => tl.label.id)
  );
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Track changes
  useEffect(() => {
    const originalLabelIds = task.labels
      .map((tl) => tl.label.id)
      .sort()
      .join(",");
    const currentLabelIds = [...selectedLabels].sort().join(",");
    const originalDueDate = task.dueDate
      ? new Date(task.dueDate).toISOString().split("T")[0]
      : "";

    const changed =
      title !== task.title ||
      description !== task.description ||
      priority !== task.priority ||
      status !== task.status ||
      dueDate !== originalDueDate ||
      currentLabelIds !== originalLabelIds;

    setHasChanges(changed);
  }, [title, description, priority, status, dueDate, selectedLabels, task]);

  // Close on Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleSave = () => {
    startTransition(async () => {
      await updateTask({
        id: task.id,
        title: title.trim(),
        description: description.trim(),
        priority,
        status,
        dueDate: dueDate || null,
        labelIds: selectedLabels,
      });
      router.refresh();
      onClose();
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      await deleteTask(task.id);
      router.refresh();
      onClose();
    });
  };

  const toggleLabel = (labelId: string) => {
    setSelectedLabels((prev) =>
      prev.includes(labelId)
        ? prev.filter((id) => id !== labelId)
        : [...prev, labelId]
    );
  };

  const formatCreatedDate = (date: Date): string => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-stone-950/35 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Side panel */}
      <div role="dialog" aria-modal="true" aria-label="Task Details" onKeyDown={(event) => { if (event.key === "Escape") onClose(); }} className="relative w-full max-w-lg bg-board-surface border-l border-board-border shadow-2xl animate-slide-in overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-board-surface border-b border-board-border px-6 py-4 flex items-center justify-between z-10">
          <h2 className="text-lg font-semibold text-stone-900">Task Details</h2>
          <div className="flex items-center gap-2">
            {hasChanges && (
              <button
                onClick={handleSave}
                disabled={isPending || !title.trim()}
                className="btn-primary text-sm px-3 py-1.5 disabled:opacity-50"
              >
                {isPending ? "Saving..." : "Save"}
              </button>
            )}
            <button
              onClick={onClose}
              aria-label="Close task details"
              autoFocus
              className="text-gray-500 hover:text-stone-700 transition-colors p-1"
            >
              <svg
                className="w-5 h-5"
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
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field text-lg font-medium"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a description..."
              className="input-field resize-none h-32"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
              Status
            </label>
            <div className="flex gap-2">
              {COLUMNS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setStatus(col.id)}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                    status === col.id
                      ? `${col.bgColor} ${col.color} border-current`
                      : "bg-board-card text-stone-600 border-board-border hover:bg-board-hover"
                  }`}
                >
                  {col.title}
                </button>
              ))}
            </div>
          </div>

          {/* Priority */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
              Priority
            </label>
            <div className="flex gap-2">
              {(
                Object.entries(PRIORITY_CONFIG) as [
                  TaskPriority,
                  (typeof PRIORITY_CONFIG)[TaskPriority],
                ][]
              ).map(([key, config]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPriority(key)}
                  className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                    priority === key
                      ? `${config.bgColor} ${config.color} border-current`
                      : "bg-board-card text-stone-600 border-board-border hover:bg-board-hover"
                  }`}
                >
                  {config.label}
                </button>
              ))}
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
              Due Date
            </label>
            <div className="flex gap-2">
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="input-field flex-1"
              />
              {dueDate && (
                <button
                  onClick={() => setDueDate("")}
                  className="btn-secondary text-sm px-3"
                  title="Clear due date"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Labels */}
          {labels.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">
                Labels
              </label>
              <div className="flex flex-wrap gap-2">
                {labels.map((label) => (
                  <button
                    key={label.id}
                    type="button"
                    onClick={() => toggleLabel(label.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                      selectedLabels.includes(label.id)
                        ? "border-current"
                        : "border-transparent opacity-50 hover:opacity-80"
                    }`}
                    style={{
                      backgroundColor: `${label.color}20`,
                      color: label.color,
                    }}
                  >
                    {label.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Metadata */}
          <div className="border-t border-board-border pt-4 space-y-2">
            <p className="text-xs text-gray-500">
              Created {formatCreatedDate(task.createdAt)}
            </p>
            <p className="text-xs text-gray-500">
              Last updated {formatCreatedDate(task.updatedAt)}
            </p>
          </div>

          {/* Delete */}
          <div className="border-t border-board-border pt-4">
            {showDeleteConfirm ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-stone-600">Are you sure?</span>
                <button
                  onClick={handleDelete}
                  disabled={isPending}
                  className="btn-danger text-sm px-3 py-1.5"
                >
                  {isPending ? "Deleting..." : "Yes, delete"}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="btn-secondary text-sm px-3 py-1.5"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="btn-danger text-sm w-full"
              >
                <span className="flex items-center justify-center gap-2">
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
                      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                    />
                  </svg>
                  Delete Task
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
