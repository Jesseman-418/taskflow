import { notFound } from "next/navigation";
import { getBoard, getBoards, getLabels } from "@/lib/actions";
import { Header } from "@/components/Header";
import { Board } from "@/components/Board";
import type { BoardWithTasks, TaskWithLabels, Label } from "@/types";

interface BoardPageProps {
  params: { id: string };
}

export default async function BoardPage({ params }: BoardPageProps) {
  const [boardData, boards, labels] = await Promise.all([
    getBoard(params.id),
    getBoards(),
    getLabels(),
  ]);

  if (!boardData) {
    notFound();
  }

  const board = boardData as unknown as BoardWithTasks;

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        currentBoard={board}
        boards={boards}
        labels={labels}
      />
      <main className="flex-1 overflow-hidden">
        <Board board={board} labels={labels} />
      </main>
    </div>
  );
}
