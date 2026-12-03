import { notFound } from "next/navigation";
import { getBoard, getBoards, getLabels } from "@/lib/actions";
import { Header } from "@/components/Header";
import { Board } from "@/components/Board";
import type { BoardWithTasks } from "@/types";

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
    <div className="workspace">
      <Header
        key={board.id}
        currentBoard={board}
        boards={boards}
      />
      <main className="workspace-main">
        <Board key={board.id} board={board} labels={labels} />
      </main>
    </div>
  );
}
