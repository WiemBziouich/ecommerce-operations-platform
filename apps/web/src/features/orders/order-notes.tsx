"use client";

import { MessageSquareText, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";

export function OrderNotes({
  initialNotes,
}: {
  initialNotes: string[];
}) {
  const [notes, setNotes] = useState(initialNotes);
  const [draft, setDraft] = useState("");

  function addNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setNotes((current) => [...current, text]);
    setDraft("");
  }

  return (
    <section aria-labelledby="internal-notes-heading" className="rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
        <MessageSquareText size={16} className="text-slate-500" />
        <div>
          <h2 id="internal-notes-heading" className="text-sm font-semibold text-slate-900">Internal notes</h2>
          <p className="mt-0.5 text-[11px] text-slate-500">Visible to workspace staff only · local demo</p>
        </div>
      </div>
      <div className="space-y-3 px-5 py-4">
        {notes.length === 0 ? (
          <p className="text-xs text-slate-500">No notes yet. Add a private note for the team.</p>
        ) : (
          notes.map((note, index) => (
            <div key={`${index}-${note}`} className="rounded-lg bg-slate-50 px-3 py-2.5">
              <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-700">{note}</p>
              <p className="mt-1.5 text-[10px] text-slate-400">{index === notes.length - 1 && index >= initialNotes.length ? "Just now · Amira M." : "Earlier · workspace team"}</p>
            </div>
          ))
        )}
        <form onSubmit={addNote} className="flex flex-col gap-2 pt-1 sm:flex-row">
          <label className="sr-only" htmlFor="internal-note">Write an internal note</label>
          <input
            id="internal-note"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write an internal note…"
            className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-3 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <Plus size={14} /> Add note
          </button>
        </form>
        <p aria-live="polite" className="sr-only">{notes.length} internal notes</p>
      </div>
    </section>
  );
}
