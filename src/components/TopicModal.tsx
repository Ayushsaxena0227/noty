import { useState, type FormEvent } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { ACCENT_SWATCHES, type Topic } from '../types';

interface TopicModalProps {
  topics: Topic[];
  onClose: () => void;
  onAddTopic: (topic: Topic) => void;
  onDeleteTopic: (id: string) => void;
}

export function TopicModal({ topics, onClose, onAddTopic, onDeleteTopic }: TopicModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(ACCENT_SWATCHES[0]);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const id = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    onAddTopic({
      id: id || `topic-${Date.now()}`,
      name: name.trim(),
      color,
    });
    setName('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-md card-surface p-4 sm:p-6 shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="font-sans-ui text-lg font-semibold tracking-tight text-white">
              Manage Topics
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Organize your learning streams cleanly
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

        <form onSubmit={handleAdd} className="mt-4 space-y-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New topic (e.g. Rust, K8s)"
              className="flex-1 rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] font-semibold text-xs px-4 py-2 cursor-pointer hover:opacity-90"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>

          <div className="flex items-center gap-2">
            {ACCENT_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColor(swatch)}
                className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                  color === swatch ? 'ring-2 ring-white scale-110' : 'opacity-70 hover:opacity-100'
                }`}
                style={{ backgroundColor: swatch }}
                aria-label={`Select color ${swatch}`}
              />
            ))}
          </div>
        </form>

        <div className="mt-4 space-y-2 overflow-y-auto pr-1">
          {topics.map((t) => (
            <div
              key={t.id}
              className="flex items-center justify-between rounded-xl bg-[#111214] border border-white/[0.07] px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color }} />
                <span className="text-sm font-medium text-white">{t.name}</span>
              </div>
              {topics.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteTopic(t.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#fb7185] hover:bg-[#fb7185]/10 transition-all cursor-pointer"
                  aria-label={`Delete ${t.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
