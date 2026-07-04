import { useEffect, useRef, useState } from "react";
import { Btn, Empty, Hint, TextInput } from "../ui/kit";

interface Task {
  id: string;
  text: string;
  done: boolean;
}

const KEY = "wdp-todo-tasks";

export default function TodoTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const dragIndex = useRef<number | null>(null);

  useEffect(() => {
    chrome.storage?.local?.get(KEY).then((r) => {
      if (Array.isArray(r?.[KEY])) setTasks(r[KEY]);
    }).catch(() => {});
  }, []);

  const save = (next: Task[]) => {
    setTasks(next);
    chrome.storage?.local?.set({ [KEY]: next }).catch(() => {});
  };

  const add = () => {
    const text = input.trim();
    if (!text) return;
    save([...tasks, { id: String(Date.now()), text, done: false }]);
    setInput("");
  };

  const open = tasks.filter((t) => !t.done).length;

  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex gap-2">
        <TextInput
          placeholder="Add a task… (Enter)"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && add()}
          className="flex-1"
        />
        <Btn variant="primary" onClick={add} disabled={!input.trim()}>
          +
        </Btn>
      </div>

      {tasks.length === 0 ? (
        <Empty>No tasks — enjoy the silence.</Empty>
      ) : (
        <div className="flex flex-col gap-1">
          {tasks.map((t, i) => (
            <div
              key={t.id}
              draggable
              onDragStart={() => (dragIndex.current = i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                const from = dragIndex.current;
                if (from === null || from === i) return;
                const next = [...tasks];
                const [moved] = next.splice(from, 1);
                next.splice(i, 0, moved);
                save(next);
                dragIndex.current = null;
              }}
              className="group flex cursor-grab items-center gap-2.5 rounded-tool border border-white/[0.06] px-3 py-2 active:cursor-grabbing"
            >
              <input
                type="checkbox"
                checked={t.done}
                onChange={(e) =>
                  save(tasks.map((x) => (x.id === t.id ? { ...x, done: e.target.checked } : x)))
                }
                className="accent-[var(--wdp-accent)]"
              />
              <span
                className={`min-w-0 flex-1 break-words text-[12px] ${
                  t.done ? "text-mist-500 line-through" : "text-mist-300"
                }`}
              >
                {t.text}
              </span>
              <button
                onClick={() => save(tasks.filter((x) => x.id !== t.id))}
                className="text-[10px] text-mist-500 opacity-0 transition-opacity hover:text-rose-300 group-hover:opacity-100"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between">
        <Hint>
          {open} open · {tasks.length - open} done
        </Hint>
        {tasks.some((t) => t.done) && (
          <Btn onClick={() => save(tasks.filter((t) => !t.done))}>Clear completed</Btn>
        )}
      </div>
    </div>
  );
}
