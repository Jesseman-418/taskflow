import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clean existing data
  await prisma.taskLabel.deleteMany();
  await prisma.task.deleteMany();
  await prisma.label.deleteMany();
  await prisma.board.deleteMany();

  // Create labels
  const labels = await Promise.all([
    prisma.label.create({ data: { name: "Bug", color: "#ef4444" } }),
    prisma.label.create({ data: { name: "Feature", color: "#3b82f6" } }),
    prisma.label.create({ data: { name: "Enhancement", color: "#8b5cf6" } }),
    prisma.label.create({ data: { name: "Documentation", color: "#06b6d4" } }),
    prisma.label.create({ data: { name: "Design", color: "#ec4899" } }),
    prisma.label.create({ data: { name: "DevOps", color: "#f97316" } }),
  ]);

  // Create boards
  const projectBoard = await prisma.board.create({
    data: { name: "Project Alpha" },
  });

  const personalBoard = await prisma.board.create({
    data: { name: "Personal Tasks" },
  });

  // Create tasks for Project Alpha
  const tasks = [
    {
      title: "Set up CI/CD pipeline",
      description:
        "Configure GitHub Actions for automated testing and deployment. Include linting, type checking, unit tests, and production deployment stages.",
      status: "done",
      priority: "high",
      order: 0,
      boardId: projectBoard.id,
      dueDate: new Date("2026-03-25"),
    },
    {
      title: "Design database schema",
      description:
        "Create the ERD and implement Prisma schema for all core entities. Include proper indexes and relations.",
      status: "done",
      priority: "high",
      order: 1,
      boardId: projectBoard.id,
      dueDate: new Date("2026-03-24"),
    },
    {
      title: "Implement authentication",
      description:
        "Add NextAuth.js with GitHub and Google providers. Include session management, protected routes, and role-based access control.",
      status: "in_progress",
      priority: "urgent",
      order: 0,
      boardId: projectBoard.id,
      dueDate: new Date("2026-03-28"),
    },
    {
      title: "Build REST API endpoints",
      description:
        "Create CRUD endpoints for all resources with proper validation, error handling, and pagination support.",
      status: "in_progress",
      priority: "high",
      order: 1,
      boardId: projectBoard.id,
      dueDate: new Date("2026-03-30"),
    },
    {
      title: "Write unit tests for API",
      description:
        "Achieve 80%+ coverage on all API routes using Vitest. Include edge cases and error scenarios.",
      status: "todo",
      priority: "medium",
      order: 0,
      boardId: projectBoard.id,
      dueDate: new Date("2026-04-02"),
    },
    {
      title: "Add real-time notifications",
      description:
        "Implement WebSocket-based notifications for task assignments and status changes using Socket.io.",
      status: "todo",
      priority: "low",
      order: 1,
      boardId: projectBoard.id,
      dueDate: new Date("2026-04-10"),
    },
    {
      title: "Performance optimization",
      description:
        "Profile and optimize slow queries, implement proper caching strategy, and add database connection pooling.",
      status: "todo",
      priority: "medium",
      order: 2,
      boardId: projectBoard.id,
      dueDate: new Date("2026-04-05"),
    },
    {
      title: "Fix drag and drop on mobile",
      description:
        "Touch events not firing correctly on iOS Safari. Investigate and implement touch-compatible drag handlers.",
      status: "in_progress",
      priority: "high",
      order: 2,
      boardId: projectBoard.id,
      dueDate: new Date("2026-03-29"),
    },
  ];

  const createdTasks = await Promise.all(
    tasks.map((task) => prisma.task.create({ data: task }))
  );

  // Assign labels to tasks
  await Promise.all([
    prisma.taskLabel.create({
      data: { taskId: createdTasks[0].id, labelId: labels[5].id }, // CI/CD -> DevOps
    }),
    prisma.taskLabel.create({
      data: { taskId: createdTasks[1].id, labelId: labels[1].id }, // Schema -> Feature
    }),
    prisma.taskLabel.create({
      data: { taskId: createdTasks[2].id, labelId: labels[1].id }, // Auth -> Feature
    }),
    prisma.taskLabel.create({
      data: { taskId: createdTasks[3].id, labelId: labels[1].id }, // API -> Feature
    }),
    prisma.taskLabel.create({
      data: { taskId: createdTasks[4].id, labelId: labels[3].id }, // Tests -> Documentation
    }),
    prisma.taskLabel.create({
      data: { taskId: createdTasks[5].id, labelId: labels[2].id }, // Notifications -> Enhancement
    }),
    prisma.taskLabel.create({
      data: { taskId: createdTasks[6].id, labelId: labels[2].id }, // Perf -> Enhancement
    }),
    prisma.taskLabel.create({
      data: { taskId: createdTasks[7].id, labelId: labels[0].id }, // DnD fix -> Bug
    }),
    prisma.taskLabel.create({
      data: { taskId: createdTasks[7].id, labelId: labels[4].id }, // DnD fix -> Design
    }),
  ]);

  // Create tasks for Personal board
  const personalTasks = [
    {
      title: "Update portfolio website",
      description: "Add recent projects and update the tech stack section.",
      status: "todo",
      priority: "medium",
      order: 0,
      boardId: personalBoard.id,
    },
    {
      title: "Read System Design Interview book",
      description: "Chapters 5-8 on distributed systems fundamentals.",
      status: "in_progress",
      priority: "low",
      order: 0,
      boardId: personalBoard.id,
    },
    {
      title: "Prep for technical interview",
      description:
        "Review data structures, algorithms, and practice LeetCode mediums.",
      status: "todo",
      priority: "urgent",
      order: 1,
      boardId: personalBoard.id,
      dueDate: new Date("2026-04-01"),
    },
  ];

  await Promise.all(
    personalTasks.map((task) => prisma.task.create({ data: task }))
  );

  console.log("Database seeded successfully!");
  console.log(`Created ${labels.length} labels`);
  console.log(`Created 2 boards`);
  console.log(`Created ${tasks.length + personalTasks.length} tasks`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
