import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { Copy, Pencil, Search, Settings2, Trash2 } from 'lucide-react';
import type { LearningNote, Topic } from '../types';

interface NoteListProps {
  notes: LearningNote[];
  topics: Topic[];
  selectedTopicId: string | null;
  onSelectTopic: (topicId: string | null) => void;
  onOpenTopicModal: () => void;
  onEditNote: (note: LearningNote) => void;
  onDeleteNote: (id: string) => void;
  onCopyNote: (note: LearningNote) => void;
}

export function NoteList({
  notes,
  topics,
  selectedTopicId,
  onSelectTopic,
  onOpenTopicModal,
  onEditNote,
  onDeleteNote,
  onCopyNote,
}: NoteListProps) {
  const [search, setSearch] = useState('');
  const topicMap = new Map(topics.map((t) => [t.id, t]));

  const visibleNotes = notes.filter((n) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
  });

  const grouped = new Map<string, LearningNote[]>();
  for (const n of visibleNotes) {
    const arr = grouped.get(n.date) ?? [];
    arr.push(n);
    grouped.set(n.date, arr);
  }
  const dateKeys = Array.from(grouped.keys()).sort((a, b) => b.localeCompare(a));

  return (
    <section className="card-surface p-4 sm:p-6 space-y-5">
      {/* Header + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-sans-ui text-base font-semibold tracking-tight text-white">
            Your Notes
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {visibleNotes.length} {visibleNotes.length === 1 ? 'note' : 'notes'} in current view
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search pasted notes…"
            className="w-full rounded-xl bg-[#111214] border border-white/[0.08] pl-9 pr-3.5 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70"
          />
        </div>
      </div>

      {/* Topic Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectTopic(null)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer ${
            selectedTopicId === null
              ? 'border-[#7dd3fc] bg-[#7dd3fc]/15 text-white'
              : 'bg-[#111214] border-white/[0.07] text-slate-400 hover:text-slate-200 hover:border-white/[0.15]'
          }`}
        >
          All Topics
        </button>

        {topics.map((t) => {
          const selected = selectedTopicId === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => onSelectTopic(selected ? null : t.id)}
              style={
                selected
                  ? { borderColor: t.color, backgroundColor: `${t.color}18` }
                  : undefined
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer ${
                selected
                  ? 'text-white'
                  : 'bg-[#111214] border-white/[0.07] text-slate-400 hover:text-slate-200 hover:border-white/[0.15]'
              }`}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.color }} />
              {t.name}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenTopicModal}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border border-dashed border-white/[0.16] text-slate-400 hover:text-[#7dd3fc] hover:border-[#7dd3fc]/50 transition-all cursor-pointer"
        >
          <Settings2 className="w-3 h-3" />
          Manage
        </button>
      </div>

      {/* Grouped Notes */}
      {dateKeys.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.08] bg-[#111214]/60 py-12 px-4 text-center">
          <p className="text-sm font-medium text-slate-300">No notes for this period yet</p>
          <p className="text-xs text-slate-500 mt-1">
            Click <span className="text-[#f472b6]">+ Paste Note</span> to save what you learnt today.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {dateKeys.map((dateKey) => {
            const dayNotes = grouped.get(dateKey) ?? [];
            return (
              <div key={dateKey} className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {format(parseISO(dateKey), 'EEEE, MMM d, yyyy')}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                    {dayNotes.length} {dayNotes.length === 1 ? 'note' : 'notes'}
                  </span>
                </div>

                <div className="space-y-3">
                  {dayNotes.map((note) => {
                    const topic = topicMap.get(note.topicId);
                    return (
                      <article
                        key={note.id}
                        className="rounded-2xl bg-[#111214] border border-white/[0.08] hover:border-white/[0.16] p-4 transition-colors"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1.5 min-w-0 flex-1">
                            {topic && (
                              <span
                                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium border text-white"
                                style={{
                                  borderColor: `${topic.color}88`,
                                  backgroundColor: `${topic.color}18`,
                                }}
                              >
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: topic.color }}
                                />
                                {topic.name}
                              </span>
                            )}
                            <h3 className="font-sans-ui text-sm sm:text-base font-semibold text-white">
                              {note.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onCopyNote(note)}
                              title="Copy note content"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-[#7dd3fc] hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditNote(note)}
                              title="Edit note"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteNote(note.id)}
                              title="Delete note"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-[#fb7185] hover:bg-[#fb7185]/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {note.content && (
                          <p className="mt-2.5 text-xs sm:text-sm text-slate-300 whitespace-pre-line leading-relaxed">
                            {note.content}
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
