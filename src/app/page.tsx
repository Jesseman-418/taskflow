import { redirect } from "next/navigation";
import { getBoards, createBoard } from "@/lib/actions";
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const boards = await getBoards();

  // If boards exist, redirect to the first one
  if (boards.length > 0) {
    redirect(`/board/${boards[0].id}`);
  }

  // No boards — show welcome screen
  return (
    <div className="welcome">
      <div className="welcome-panel space-y-5">
        <div className="space-y-2">
          <span className="brand-mark" aria-hidden="true">✳</span>
          <h1>
            Welcome to TaskFlow
          </h1>
          <p className="text-stone-600 text-sm">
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
            className="input-field text-sm"
            aria-label="Board name"
            autoFocus
            required
          />
          <button type="submit" className="btn-primary w-full py-3">
            Create Board
          </button>
        </form>
      </div>
    </div>
  );
}
