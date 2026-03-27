import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getBoards, createBoard } from "@/lib/actions";
import Link from "next/link";

export default async function HomePage() {
  const boards = await getBoards();

  // If boards exist, redirect to the first one
  if (boards.length > 0) {
    redirect(`/board/${boards[0].id}`);
  }

  // No boards — show welcome screen
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-6 max-w-md">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">
            Welcome to TaskFlow
          </h1>
          <p className="text-gray-400 text-lg">
            Create your first board to get started with managing your tasks.
          </p>
        </div>
        <form
          action={async (formData: FormData) => {
            "use server";
            const name = formData.get("name") as string;
            if (name?.trim()) {
              const board = await createBoard(name.trim());
              redirect(`/board/${board.id}`);
            }
          }}
          className="space-y-4"
        >
          <input
            type="text"
            name="name"
            placeholder="Enter board name..."
            className="input-field text-center text-lg"
            autoFocus
            required
          />
          <button type="submit" className="btn-primary w-full text-lg py-3">
            Create Board
          </button>
        </form>
      </div>
    </div>
  );
}
