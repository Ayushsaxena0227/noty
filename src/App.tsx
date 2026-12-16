import { useEffect, useMemo, useRef, useState } from 'react';
import { addDays, addMonths, addWeeks, addYears, subDays, subMonths, subWeeks, subYears } from 'date-fns';
import type { Auth, User } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { X } from 'lucide-react';
import {
  deleteCloudNote,
  deleteCloudTopic,
  getSavedFirebaseConfig,
  initFirebase,
  saveFirebaseConfig,
  signInWithEmail,
  signUpWithEmail,
  signOutFirebase,
  subscribeAuth,
  subscribeUserNotes,
  subscribeUserTopics,
  upsertCloudNote,
  upsertCloudTopic,
} from './lib/firebase';
import {
  clearLocalNotes,
  loadLocalTopics,
  saveLocalTopics,
} from './lib/storage';
import {
  buildActivityChart,
  buildHeatmap,
  computeStreak,
  filterNotesByTimeframe,
  getPeriodBounds,
} from './lib/analytics';
import type { FirebaseConfigInput, LearningNote, SyncStatus, Timeframe, Topic } from './types';
import { Navbar } from './components/Navbar';
import { KpiGrid } from './components/KpiGrid';
import { ActivityOverview } from './components/ActivityOverview';
import { NoteList } from './components/NoteList';
import { NoteModal } from './components/NoteModal';
import { TopicModal } from './components/TopicModal';
import { CloudSyncModal } from './components/CloudSyncModal';

interface ToastItem {
  id: string;
  message: string;
}

export function App() {
  const [notes, setNotes] = useState<LearningNote[]>([]);
  const [topics, setTopics] = useState<Topic[]>(() => loadLocalTopics());
  const [timeframe, setTimeframe] = useState<Timeframe>('month');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);

  // Modals
  const [editingNote, setEditingNote] = useState<LearningNote | null | undefined>(undefined);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const notify = (message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Firebase state
  const [firebaseConfig, setFirebaseConfig] = useState<FirebaseConfigInput | null>(() =>
    getSavedFirebaseConfig()
  );
  const [user, setUser] = useState<User | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local');
  const [authError, setAuthError] = useState<string | null>(null);
  const dbRef = useRef<Firestore | null>(null);
  const authRef = useRef<Auth | null>(null);

  useEffect(() => {
    clearLocalNotes();
  }, []);

  useEffect(() => {
    saveLocalTopics(topics);
  }, [topics]);

  useEffect(() => {
    if (!firebaseConfig) {
      setSyncStatus('local');
      setUser(null);
      return;
    }

    let unsubAuth: (() => void) | undefined;
    let unsubNotes: (() => void) | undefined;
    let unsubTopics: (() => void) | undefined;
    let cancelled = false;

    setSyncStatus('connecting');
    initFirebase(firebaseConfig)
      .then(({ db, auth }) => {
        if (cancelled) return;
        dbRef.current = db;
        authRef.current = auth;

        unsubAuth = subscribeAuth(auth, (fbUser) => {
          setUser(fbUser);
          unsubNotes?.();
          unsubTopics?.();

          if (!fbUser) {
            setSyncStatus('local');
            setNotes([]);
            clearLocalNotes();
            return;
          }

          setSyncStatus('connecting');
          unsubNotes = subscribeUserNotes(
            db,
            fbUser.uid,
            (cloudNotes) => {
              setNotes(cloudNotes);
              setSyncStatus('synced');
            },
            (err) => {
              setAuthError(err.message);
              setSyncStatus('error');
            }
          );

          unsubTopics = subscribeUserTopics(
            db,
            fbUser.uid,
            (cloudTopics) => {
              if (cloudTopics.length > 0) setTopics(cloudTopics);
            },
            () => {}
          );
        });
      })
      .catch(() => {
        if (!cancelled) setSyncStatus('error');
      });

    return () => {
      cancelled = true;
      unsubAuth?.();
      unsubNotes?.();
      unsubTopics?.();
    };
  }, [firebaseConfig]);

  const periodBounds = useMemo(() => getPeriodBounds(timeframe, anchorDate), [timeframe, anchorDate]);

  const handlePrevPeriod = () => {
    setAnchorDate((d) => {
      if (timeframe === 'day') return subDays(d, 1);
      if (timeframe === 'week') return subWeeks(d, 1);
      if (timeframe === 'month') return subMonths(d, 1);
      return subYears(d, 1);
    });
  };

  const handleNextPeriod = () => {
    setAnchorDate((d) => {
      if (timeframe === 'day') return addDays(d, 1);
      if (timeframe === 'week') return addWeeks(d, 1);
      if (timeframe === 'month') return addMonths(d, 1);
      return addYears(d, 1);
    });
  };

  const handleToday = () => setAnchorDate(new Date());

  const filteredNotes = useMemo(
    () => filterNotesByTimeframe(notes, timeframe, anchorDate, selectedTopicId),
    [notes, timeframe, anchorDate, selectedTopicId]
  );

  const activityData = useMemo(
    () => buildActivityChart(notes, timeframe, anchorDate),
    [notes, timeframe, anchorDate]
  );

  const heatmap = useMemo(() => buildHeatmap(notes, 16), [notes]);
  const streak = useMemo(() => computeStreak(notes), [notes]);

  const handleSaveNote = async (saved: LearningNote) => {
    setNotes((prev) => {
      const exists = prev.some((n) => n.id === saved.id);
      return exists ? prev.map((n) => (n.id === saved.id ? saved : n)) : [saved, ...prev];
    });
    setEditingNote(undefined);
    notify(editingNote ? 'Note updated' : 'Note saved');

    if (dbRef.current && user) {
      await upsertCloudNote(dbRef.current, user.uid, saved).catch(() =>
        notify('Saved locally — cloud sync failed')
      );
    }
  };

  const handleDeleteNote = async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    notify('Note deleted');

    if (dbRef.current && user) {
      await deleteCloudNote(dbRef.current, user.uid, id).catch(() => {});
    }
  };

  const handleCopyNote = async (note: LearningNote) => {
    try {
      await navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
      notify('Copied to clipboard');
    } catch {
      notify('Could not copy');
    }
  };

  const handleAddTopic = async (topic: Topic) => {
    if (topics.some((t) => t.id === topic.id)) {
      notify('Topic already exists');
      return;
    }
    setTopics((prev) => [...prev, topic]);
    notify(`Added topic "${topic.name}"`);

    if (dbRef.current && user) {
      await upsertCloudTopic(dbRef.current, user.uid, topic).catch(() => {});
    }
  };

  const handleDeleteTopic = async (id: string) => {
    setTopics((prev) => prev.filter((t) => t.id !== id));
    if (selectedTopicId === id) setSelectedTopicId(null);
    notify('Topic removed');

    if (dbRef.current && user) {
      await deleteCloudTopic(dbRef.current, user.uid, id).catch(() => {});
    }
  };

  const handleSaveFirebaseConfig = (cfg: FirebaseConfigInput) => {
    saveFirebaseConfig(cfg);
    setFirebaseConfig(cfg);
    setAuthError(null);
    notify('Firebase connected — login with Email & Password');
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    if (!authRef.current) return;
    setAuthError(null);
    try {
      await signInWithEmail(authRef.current, email, password);
      setShowSyncModal(false);
      notify('Logged in');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      setAuthError(msg);
      notify('Login failed');
    }
  };

  const handleEmailSignUp = async (email: string, password: string) => {
    if (!authRef.current) return;
    setAuthError(null);
    try {
      await signUpWithEmail(authRef.current, email, password);
      setShowSyncModal(false);
      notify('Account created');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign up failed';
      setAuthError(msg);
      notify('Sign up failed');
    }
  };

  const handleSignOut = async () => {
    if (!authRef.current) return;
    setAuthError(null);
    await signOutFirebase(authRef.current);
    setNotes([]);
    clearLocalNotes();
    setShowSyncModal(false);
    notify('Logged out');
  };

  return (
    <div className="min-h-screen bg-[#111214] ambient-glow text-white overflow-x-hidden">
      <Navbar
        timeframe={timeframe}
        onTimeframeChange={setTimeframe}
        periodLabel={periodBounds.label}
        onPrevPeriod={handlePrevPeriod}
        onNextPeriod={handleNextPeriod}
        onToday={handleToday}
        syncStatus={syncStatus}
        userEmail={user?.email ?? null}
        onOpenSyncModal={() => setShowSyncModal(true)}
        onOpenNewNote={() => setEditingNote(null)}
      />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <KpiGrid
          filteredCount={filteredNotes.length}
          totalCount={notes.length}
          currentStreak={streak.currentStreak}
          activeDays={streak.activeDays}
          periodLabel={periodBounds.label}
        />

        <ActivityOverview activityData={activityData} heatmap={heatmap} />

        <NoteList
          notes={filteredNotes}
          topics={topics}
          selectedTopicId={selectedTopicId}
          onSelectTopic={setSelectedTopicId}
          onOpenTopicModal={() => setShowTopicModal(true)}
          onEditNote={(n) => setEditingNote(n)}
          onDeleteNote={handleDeleteNote}
          onCopyNote={handleCopyNote}
        />
      </main>

      {editingNote !== undefined && (
        <NoteModal
          initialNote={editingNote}
          topics={topics}
          onClose={() => setEditingNote(undefined)}
          onSave={handleSaveNote}
        />
      )}

      {showTopicModal && (
        <TopicModal
          topics={topics}
          onClose={() => setShowTopicModal(false)}
          onAddTopic={handleAddTopic}
          onDeleteTopic={handleDeleteTopic}
        />
      )}

      {showSyncModal && (
        <CloudSyncModal
          hasFirebaseConfig={Boolean(firebaseConfig)}
          userEmail={user?.email ?? null}
          authError={authError}
          onSaveFirebaseConfig={handleSaveFirebaseConfig}
          onEmailSignIn={handleEmailSignIn}
          onEmailSignUp={handleEmailSignUp}
          onSignOut={handleSignOut}
          onClose={() => setShowSyncModal(false)}
        />
      )}

      <div className="fixed top-3 left-3 right-3 sm:left-auto sm:top-5 sm:right-5 sm:w-80 z-[60] flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center justify-between gap-2.5 rounded-2xl bg-[#17181c]/95 backdrop-blur-md border border-[#f472b6]/30 px-3.5 py-2.5 shadow-2xl text-xs text-white"
          >
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
