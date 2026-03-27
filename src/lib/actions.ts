"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import type {
  CreateTaskInput,
  UpdateTaskInput,
  TaskStatus,
  Board,
  TaskWithLabels,
  Label,
} from "@/types";

// ─── Board Actions ───────────────────────────────────────────────────────────

export async function getBoards(): Promise<Board[]> {
  return prisma.board.findMany({
    orderBy: { createdAt: "asc" },
  });
}

export async function getBoard(id: string) {
  return prisma.board.findUnique({
    where: { id },
    include: {
      tasks: {
        include: {
          labels: {
            include: { label: true },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });
}

export async function createBoard(name: string): Promise<Board> {
  const board = await prisma.board.create({
    data: { name },
  });
  revalidatePath("/");
  return board;
}

export async function deleteBoard(id: string): Promise<void> {
  await prisma.board.delete({ where: { id } });
  revalidatePath("/");
}

export async function renameBoard(id: string, name: string): Promise<Board> {
  const board = await prisma.board.update({
    where: { id },
    data: { name },
  });
  revalidatePath("/");
  revalidatePath(`/board/${id}`);
  return board;
}

// ─── Task Actions ────────────────────────────────────────────────────────────

export async function createTask(
  input: CreateTaskInput
): Promise<TaskWithLabels> {
  const maxOrder = await prisma.task.aggregate({
    where: {
      boardId: input.boardId,
      status: input.status ?? "todo",
    },
    _max: { order: true },
  });

  const task = await prisma.task.create({
    data: {
      title: input.title,
      description: input.description ?? "",
      status: input.status ?? "todo",
      priority: input.priority ?? "medium",
      order: (maxOrder._max.order ?? -1) + 1,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      boardId: input.boardId,
      labels: input.labelIds
        ? {
            create: input.labelIds.map((labelId) => ({ labelId })),
          }
        : undefined,
    },
    include: {
      labels: { include: { label: true } },
    },
  });

  revalidatePath("/");
  revalidatePath(`/board/${input.boardId}`);
  return task as TaskWithLabels;
}

export async function updateTask(
  input: UpdateTaskInput
): Promise<TaskWithLabels> {
  const existingTask = await prisma.task.findUniqueOrThrow({
    where: { id: input.id },
  });

  // Handle label updates
  if (input.labelIds !== undefined) {
    await prisma.taskLabel.deleteMany({ where: { taskId: input.id } });
    if (input.labelIds.length > 0) {
      await prisma.taskLabel.createMany({
        data: input.labelIds.map((labelId) => ({
          taskId: input.id,
          labelId,
        })),
      });
    }
  }

  const task = await prisma.task.update({
    where: { id: input.id },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && {
        description: input.description,
      }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.priority !== undefined && { priority: input.priority }),
      ...(input.order !== undefined && { order: input.order }),
      ...(input.dueDate !== undefined && {
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      }),
    },
    include: {
      labels: { include: { label: true } },
    },
  });

  revalidatePath("/");
  revalidatePath(`/board/${existingTask.boardId}`);
  return task as TaskWithLabels;
}

export async function deleteTask(id: string): Promise<void> {
  const task = await prisma.task.findUniqueOrThrow({ where: { id } });
  await prisma.task.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath(`/board/${task.boardId}`);
}

export async function moveTask(
  taskId: string,
  newStatus: TaskStatus,
  newOrder: number
): Promise<void> {
  const task = await prisma.task.findUniqueOrThrow({ where: { id: taskId } });

  // Get all tasks in the target column
  const targetTasks = await prisma.task.findMany({
    where: {
      boardId: task.boardId,
      status: newStatus,
      id: { not: taskId },
    },
    orderBy: { order: "asc" },
  });

  // Reorder: insert at newOrder position
  const updates: Promise<unknown>[] = [];

  targetTasks.forEach((t, index) => {
    const adjustedOrder = index >= newOrder ? index + 1 : index;
    updates.push(
      prisma.task.update({
        where: { id: t.id },
        data: { order: adjustedOrder },
      })
    );
  });

  updates.push(
    prisma.task.update({
      where: { id: taskId },
      data: { status: newStatus, order: newOrder },
    })
  );

  await Promise.all(updates);

  revalidatePath("/");
  revalidatePath(`/board/${task.boardId}`);
}

// ─── Label Actions ───────────────────────────────────────────────────────────

export async function getLabels(): Promise<Label[]> {
  return prisma.label.findMany({
    orderBy: { name: "asc" },
  });
}

export async function createLabel(name: string, color: string): Promise<Label> {
  return prisma.label.create({
    data: { name, color },
  });
}
