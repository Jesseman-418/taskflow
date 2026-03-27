"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBoard, deleteBoard, renameBoard } from "@/lib/actions";
import type { Board, Label } from "@/types";

interface HeaderProps {
  currentBoard: Board;
  boards: Board[];
  labels: Label[];
}

export function Header({ currentBoard, boards, labels }: HeaderProps) {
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
    <header className="bg-board-surface border-b border-board-border px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Left: Logo + Board Name */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <svg
              className="w-7 h-7 text-blue-500"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125z"
              />
            </svg>
            <span className="text-lg font-bold text-white hidden sm:inline">
              TaskFlow
            </span>
          </div>

          <div className="h-6 w-px bg-board-border hidden sm:block" />

          {/* Board name - click to edit */}
          {isEditing ? (
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleRename();
                if (e.key === "Escape") {
                  setIsEditing(false);
                  setEditName(currentBoard.name);
                }
              }}
              className="input-field text-lg font-semibold max-w-[200px]"
              autoFocus
            />
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="text-lg font-semibold text-white hover:text-blue-400 transition-colors"
              title="Click to rename"
            >
              {currentBoard.name}
            </button>
          )}
        </div>

        {/* Right: Board switcher */}
        <div className="relative">
          <button
            onClick={() => setShowBoardMenu(!showBoardMenu)}
            className="btn-secondary flex items-center gap-2 text-sm"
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
                d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zm0 9.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zm0 9.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z"
              />
            </svg>
            <span className="hidden sm:inline">Boards</span>
            <span className="bg-board-bg px-1.5 py-0.5 rounded text-xs text-gray-400">
              {boards.length}
            </span>
          </button>

          {showBoardMenu && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => {
                  setShowBoardMenu(false);
                  setShowNewBoard(false);
                }}
              />
              <div className="absolute right-0 top-full mt-2 w-72 bg-board-surface border border-board-border rounded-xl shadow-2xl z-20 animate-fade-in overflow-hidden">
                <div className="p-3 border-b border-board-border">
                  <h3 className="text-sm font-semibold text-gray-300">
                    Your Boards
                  </h3>
                </div>

                <div className="max-h-64 overflow-y-auto">
                  {boards.map((board) => (
                    <div
                      key={board.id}
                      className={`flex items-center justify-between px-3 py-2.5 hover:bg-board-card transition-colors group ${
                        board.id === currentBoard.id ? "bg-board-card" : ""
                      }`}
                    >
                      <Link
                        href={`/board/${board.id}`}
                        className="flex-1 text-sm text-gray-200 hover:text-white truncate"
                        onClick={() => setShowBoardMenu(false)}
                      >
                        {board.id === currentBoard.id && (
                          <span className="text-blue-400 mr-2">&#9679;</span>
                        )}
                        {board.name}
                      </Link>
                      {boards.length > 1 && (
                        <button
                          onClick={() => handleDeleteBoard(board.id)}
                          className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 transition-all p-1"
                          title="Delete board"
                        >
                          <svg
                            className="w-3.5 h-3.5"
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
                  ))}
                </div>

                <div className="p-3 border-t border-board-border">
                  {showNewBoard ? (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newBoardName}
                        onChange={(e) => setNewBoardName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleCreateBoard();
                          if (e.key === "Escape") setShowNewBoard(false);
                        }}
                        placeholder="Board name..."
                        className="input-field text-sm flex-1"
                        autoFocus
                      />
                      <button
                        onClick={handleCreateBoard}
                        disabled={isPending}
                        className="btn-primary text-sm px-3"
                      >
                        Add
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowNewBoard(true)}
                      className="w-full text-left text-sm text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-2"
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
                          d="M12 4.5v15m7.5-7.5h-15"
                        />
                      </svg>
                      New Board
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
