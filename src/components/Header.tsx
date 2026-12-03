"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBoard, deleteBoard, renameBoard } from "@/lib/actions";
import type { Board } from "@/types";

interface HeaderProps {
  currentBoard: Board;
  boards: Board[];
}

export function Header({ currentBoard, boards }: HeaderProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showBoardMenu, setShowBoardMenu] = useState(false);
  const [showNewBoard, setShowNewBoard] = useState(false);
  const [newBoardName, setNewBoardName] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentBoard.name);

  const handleCreateBoard = () => {
    if (!newBoardName.trim()) return;
    startTransition(async () => {
      const board = await createBoard(newBoardName.trim());
      setNewBoardName("");
      setShowNewBoard(false);
      setShowBoardMenu(false);
      router.push(`/board/${board.id}`);
    });
  };

  const handleDeleteBoard = (boardId: string) => {
    if (boards.length <= 1) return;
    startTransition(async () => {
      await deleteBoard(boardId);
      if (boardId === currentBoard.id) {
        const remaining = boards.filter((b) => b.id !== boardId);
        if (remaining.length > 0) {
          router.push(`/board/${remaining[0].id}`);
        } else {
          router.push("/");
        }
      }
      setShowBoardMenu(false);
    });
  };

  const handleRename = () => {
    if (!editName.trim() || editName.trim() === currentBoard.name) {
      setIsEditing(false);
      setEditName(currentBoard.name);
      return;
    }
    startTransition(async () => {
      await renameBoard(currentBoard.id, editName.trim());
      setIsEditing(false);
      router.refresh();
    });
  };

  return (
    <aside className="workspace-sidebar">
      <Link href="/" className="workspace-brand"><span className="brand-mark" aria-hidden="true">✳</span> TaskFlow</Link>
      <nav aria-label="Boards">
        <div className="sidebar-heading">
          <span>Boards</span>
          <button type="button" className="icon-button" aria-label="New board" onClick={() => setShowNewBoard(!showNewBoard)}>+</button>
        </div>
        {boards.map((board) => (
          <div key={board.id} className="board-link-row">
            <Link href={`/board/${board.id}`} aria-current={board.id === currentBoard.id ? "page" : undefined} className="board-link">
              <span className="board-glyph" aria-hidden="true">▦</span><span className="truncate">{board.name}</span>
            </Link>
          </div>
        ))}
        {showNewBoard && (
          <form className="sidebar-form" onSubmit={(event) => { event.preventDefault(); handleCreateBoard(); }}>
            <input aria-label="Board name" className="input-field" value={newBoardName} onChange={(event) => setNewBoardName(event.target.value)} required autoFocus />
            <button className="btn-primary" disabled={isPending}>Create</button>
          </form>
        )}
      </nav>
      <div className="sidebar-settings">
        <button type="button" className="board-link" aria-expanded={showBoardMenu} onClick={() => setShowBoardMenu(!showBoardMenu)}>
          <span aria-hidden="true">⚙</span> Board settings
        </button>
        {showBoardMenu && (
          <div className="sidebar-form">
            {isEditing ? (
              <form className="sidebar-form" onSubmit={(event) => { event.preventDefault(); handleRename(); }}>
                <input className="input-field" aria-label="Rename board" required value={editName} onChange={(event) => setEditName(event.target.value)} autoFocus />
                <button className="btn-primary" disabled={isPending}>Save name</button>
              </form>
            ) : (
              <button type="button" className="btn-secondary" onClick={() => { setEditName(currentBoard.name); setIsEditing(true); }}>Rename board</button>
            )}
            {boards.length > 1 && <button type="button" className="btn-danger" disabled={isPending} onClick={() => {
              if (window.confirm(`Delete “${currentBoard.name}” and its tasks?`)) handleDeleteBoard(currentBoard.id);
            }}>Delete board</button>}
          </div>
        )}
      </div>
    </aside>
  );
}
