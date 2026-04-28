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
        className="rounded-md bg-amber-600 text-white px-4 py-2 text-sm font-medium hover:bg-amber-700 shadow-sm transition-colors"
      >
        + Add book
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="rounded-xl border border-amber-200/60 dark:border-stone-800 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white dark:bg-stone-900 shadow-sm"
    >
      <input
        name="title"
        placeholder="Title"
        required
        className="rounded-md border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-amber-400/50"
      />
      <input
        name="author"
        placeholder="Author"
        required
        className="rounded-md border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-amber-400/50"
      />
      <input
        name="totalPages"
        type="number"
        min="1"
        placeholder="Total pages (optional)"
        className="rounded-md border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-amber-400/50"
      />
      <select
        name="category"
        defaultValue=""
        className="rounded-md border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-amber-400/50"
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
        className="rounded-md border border-stone-300 dark:border-stone-700 px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-amber-400/50 sm:col-span-2"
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
          className="rounded-md bg-amber-600 text-white px-4 py-2 text-sm font-medium hover:bg-amber-700 shadow-sm disabled:opacity-50 transition-colors"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-md border border-stone-300 dark:border-stone-700 px-4 py-2 text-sm hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
