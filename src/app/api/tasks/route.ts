import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { TaskStatus, TaskPriority } from "@/types";

const VALID_STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];
const VALID_PRIORITIES: TaskPriority[] = ["low", "medium", "high", "urgent"];

interface TaskCreateBody {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string;
  boardId: string;
  labelIds?: string[];
}

interface TaskUpdateBody {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  order?: number;
  dueDate?: string | null;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const boardId = searchParams.get("boardId");
  const status = searchParams.get("status") as TaskStatus | null;
  const priority = searchParams.get("priority") as TaskPriority | null;
  const search = searchParams.get("search");

  const where: Record<string, unknown> = {};

  if (boardId) where.boardId = boardId;
  if (status && VALID_STATUSES.includes(status)) where.status = status;
  if (priority && VALID_PRIORITIES.includes(priority))
    where.priority = priority;
  if (search) {
    where.OR = [
      { title: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const tasks = await prisma.task.findMany({
    where,
    include: {
      labels: { include: { label: true } },
    },
    orderBy: { order: "asc" },
  });

  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as TaskCreateBody;

  if (!body.title?.trim()) {
    return NextResponse.json(
      { error: "Title is required" },
      { status: 400 }
    );
  }

  if (!body.boardId) {
    return NextResponse.json(
      { error: "Board ID is required" },
      { status: 400 }
    );
  }

  if (body.status && !VALID_STATUSES.includes(body.status)) {
    return NextResponse.json(
      { error: "Invalid status" },
      { status: 400 }
    );
  }

  if (body.priority && !VALID_PRIORITIES.includes(body.priority)) {
    return NextResponse.json(
      { error: "Invalid priority" },
      { status: 400 }
    );
  }

  const maxOrder = await prisma.task.aggregate({
    where: {
      boardId: body.boardId,
      status: body.status ?? "todo",
    },
    _max: { order: true },
  });

  const task = await prisma.task.create({
    data: {
      title: body.title.trim(),
      description: body.description?.trim() ?? "",
      status: body.status ?? "todo",
      priority: body.priority ?? "medium",
      order: (maxOrder._max.order ?? -1) + 1,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      boardId: body.boardId,
      labels: body.labelIds
        ? { create: body.labelIds.map((labelId) => ({ labelId })) }
        : undefined,
    },
    include: {
      labels: { include: { label: true } },
    },
  });

  return NextResponse.json(task, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "Task ID is required" },
      { status: 400 }
    );
  }

  const body = (await request.json()) as TaskUpdateBody;

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(body.title !== undefined && { title: body.title.trim() }),
      ...(body.description !== undefined && {
        description: body.description.trim(),
      }),
      ...(body.status !== undefined && { status: body.status }),
      ...(body.priority !== undefined && { priority: body.priority }),
      ...(body.order !== undefined && { order: body.order }),
      ...(body.dueDate !== undefined && {
        dueDate: body.dueDate ? new Date(body.dueDate) : null,
      }),
    },
    include: {
      labels: { include: { label: true } },
    },
  });

  return NextResponse.json(task);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "Task ID is required" },
      { status: 400 }
    );
  }

  await prisma.task.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
