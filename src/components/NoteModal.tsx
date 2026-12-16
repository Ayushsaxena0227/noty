import { useState, type FormEvent } from 'react';
import { format } from 'date-fns';
import { X } from 'lucide-react';
import type { LearningNote, Topic } from '../types';

interface NoteModalProps {
  initialNote: LearningNote | null;
  topics: Topic[];
  onClose: () => void;
  onSave: (note: LearningNote) => void;
}

export function NoteModal({ initialNote, topics, onClose, onSave }: NoteModalProps) {
  const [title, setTitle] = useState(initialNote?.title ?? '');
  const [date, setDate] = useState(initialNote?.date ?? format(new Date(), 'yyyy-MM-dd'));
  const [topicId, setTopicId] = useState(initialNote?.topicId ?? topics[0]?.id ?? 'work');
  const [content, setContent] = useState(initialNote?.content ?? '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;

    const now = Date.now();
    onSave({
      id: initialNote?.id ?? crypto.randomUUID(),
      date,
      title: title.trim() || 'Daily Note',
      content: content.trim(),
      topicId,
      createdAt: initialNote?.createdAt ?? now,
      updatedAt: now,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-lg card-surface p-4 sm:p-6 shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="font-sans-ui text-lg font-semibold tracking-tight text-white">
              {initialNote ? 'Edit Note' : 'Paste Today’s Learning'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Quickly save what you learnt today
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 overflow-y-auto pr-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Redis Streams or Office Task Notes"
                className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#7dd3fc]/70"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              Topic
            </label>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => {
                const selected = topicId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTopicId(t.id)}
                    style={
                      selected
                        ? { borderColor: t.color, backgroundColor: `${t.color}18` }
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer ${
                      selected
                        ? 'text-white'
                        : 'bg-[#111214] border-white/[0.07] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.color }} />
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 uppercase tracking-wider mb-1.5">
              Paste Notes / Code / Takeaways
            </label>
            <textarea
              rows={7}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste whatever you learnt today…"
              className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70 resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#17181c] hover:bg-white/[0.07] border border-white/[0.08] px-4 py-2.5 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] font-semibold text-sm px-5 py-2.5 transition-opacity hover:opacity-90 cursor-pointer"
            >
              {initialNote ? 'Save Changes' : 'Save Note'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
