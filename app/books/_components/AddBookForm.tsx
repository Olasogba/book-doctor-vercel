"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addBook } from "../actions";
import { CATEGORIES } from "../categories";

const initialState: { error?: string; success?: boolean } = {};

export function AddBookForm() {
  const [state, formAction, pending] = useActionState(addBook, initialState);
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setOpen(false);
    }
  }, [state.success]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-md bg-black text-white px-4 py-2 text-sm hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
      >
        + Add book
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-zinc-950"
    >
      <input
        name="title"
        placeholder="Title"
        required
        className="rounded border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm bg-transparent"
      />
      <input
        name="author"
        placeholder="Author"
        required
        className="rounded border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm bg-transparent"
      />
      <input
        name="totalPages"
        type="number"
        min="1"
        placeholder="Total pages (optional)"
        className="rounded border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm bg-transparent"
      />
      <select
        name="category"
        defaultValue=""
        className="rounded border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm bg-transparent"
      >
        <option value="">Category (optional)</option>
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>
      <select
        name="status"
        defaultValue="want_to_read"
        className="rounded border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm bg-transparent sm:col-span-2"
      >
        <option value="want_to_read">Want to read</option>
        <option value="reading">Currently reading</option>
        <option value="finished">Finished</option>
      </select>

      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400 sm:col-span-2">
          {state.error}
        </p>
      )}

      <div className="flex gap-2 sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-black text-white px-4 py-2 text-sm hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
