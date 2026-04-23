"use client";

import { useEffect, useMemo, useState } from "react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "completed";

const STORAGE_KEY = "todo-list-2026";

export default function Home() {
  const [input, setInput] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    const frameId = requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          setTodos(JSON.parse(saved) as Todo[]);
        }
      } finally {
        setHasHydrated(true);
      }
    });

    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, hasHydrated]);

  const filteredTodos = useMemo(() => {
    if (filter === "active") return todos.filter((todo) => !todo.completed);
    if (filter === "completed") return todos.filter((todo) => todo.completed);
    return todos;
  }, [filter, todos]);

  const activeCount = todos.filter((todo) => !todo.completed).length;
  const completedCount = todos.length - activeCount;

  function addTodo() {
    const text = input.trim();
    if (!text) return;

    setTodos((current) => [
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: Date.now(),
      },
      ...current,
    ]);
    setInput("");
  }

  function toggleTodo(id: string) {
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    );
  }

  function removeTodo(id: string) {
    setTodos((current) => current.filter((todo) => todo.id !== id));
  }

  function clearCompleted() {
    setTodos((current) => current.filter((todo) => !todo.completed));
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden px-4 py-10 text-zinc-900 sm:px-8">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_10%,#fca5a5_0%,transparent_35%),radial-gradient(circle_at_80%_0%,#f9a8d4_0%,transparent_35%),radial-gradient(circle_at_50%_100%,#c4b5fd_0%,transparent_35%),linear-gradient(145deg,#fff8f1_0%,#fef3c7_45%,#ffe4e6_100%)]" />
      <section className="fade-in mx-auto flex w-full max-w-3xl flex-col gap-6 rounded-3xl border border-white/50 bg-white/70 p-6 shadow-[0_20px_80px_-30px_rgba(159,18,57,0.45)] backdrop-blur-xl sm:p-8">
        <header className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-600">
            justDice
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            To Do List
          </h1>
          <p className="text-sm text-zinc-600 sm:text-base">
            Stores your data in your browser{"'"}s local storage
          </p>
        </header>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") addTodo();
            }}
            placeholder="Write a task and hit Enter..."
            className="h-12 flex-1 rounded-2xl border border-rose-200/70 bg-white/80 px-4 text-base outline-none ring-0 transition placeholder:text-zinc-400 focus:border-rose-400 focus:bg-white"
          />
          <button
            onClick={addTodo}
            className="h-12 rounded-2xl bg-zinc-900 px-6 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-zinc-700"
          >
            Add Task
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["all", "active", "completed"] as const).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                filter === item
                  ? "bg-rose-500 text-white shadow-lg shadow-rose-300/60"
                  : "bg-white/80 text-zinc-700 hover:bg-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <ul className="space-y-2">
          {filteredTodos.length === 0 ? (
            <li className="rounded-2xl border border-dashed border-zinc-300 bg-white/40 p-6 text-center text-sm text-zinc-500">
              {hasHydrated
                ? "No tasks here yet. Add one and keep the streak alive."
                : "Loading your tasks..."}
            </li>
          ) : (
            filteredTodos.map((todo) => (
              <li
                key={todo.id}
                className="slide-in flex items-center gap-3 rounded-2xl border border-zinc-200/70 bg-white/80 p-3"
              >
                <button
                  aria-label={
                    todo.completed ? "Mark as active" : "Mark as completed"
                  }
                  onClick={() => toggleTodo(todo.id)}
                  className={`h-5 w-5 rounded-full border transition ${
                    todo.completed
                      ? "border-emerald-500 bg-emerald-500"
                      : "border-zinc-300 bg-white"
                  }`}
                />

                <span
                  className={`flex-1 text-sm sm:text-base ${
                    todo.completed
                      ? "text-zinc-400 line-through"
                      : "text-zinc-800"
                  }`}
                >
                  {todo.text}
                </span>

                <button
                  onClick={() => removeTodo(todo.id)}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-700"
                >
                  Remove
                </button>
              </li>
            ))
          )}
        </ul>

        <footer className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-zinc-900 px-4 py-3 text-sm text-zinc-100">
          <p>
            {activeCount} active • {completedCount} completed
          </p>
          <button
            onClick={clearCompleted}
            disabled={completedCount === 0}
            className="rounded-lg bg-white/15 px-3 py-1.5 font-medium transition enabled:hover:bg-white/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear Completed
          </button>
        </footer>
      </section>
    </main>
  );
}
