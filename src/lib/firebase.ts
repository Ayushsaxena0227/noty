import { initializeApp, getApps, deleteApp, type FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from 'firebase/auth';
import type { FirebaseConfigInput, LearningNote, Topic } from '../types';

const CONFIG_STORAGE_KEY = 'noty_firebase_config_v1';

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;

export function getEnvFirebaseConfig(): FirebaseConfigInput | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;

  if (apiKey && authDomain && projectId && appId) {
    return {
      apiKey,
      authDomain,
      projectId,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || undefined,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || undefined,
      appId,
    };
  }
  return null;
}

export function getSavedFirebaseConfig(): FirebaseConfigInput | null {
  const envCfg = getEnvFirebaseConfig();
  if (envCfg) return envCfg;

  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as FirebaseConfigInput;
    if (parsed?.apiKey && parsed?.authDomain && parsed?.projectId && parsed?.appId) {
      return parsed;
    }
  } catch {
    // Ignore malformed stored config
  }
  return null;
}

export function saveFirebaseConfig(config: FirebaseConfigInput | null): void {
  if (!config) {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
    return;
  }
  localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
}

export async function initFirebase(config: FirebaseConfigInput): Promise<{
  app: FirebaseApp;
  db: Firestore;
  auth: Auth;
}> {
  if (appInstance && dbInstance && authInstance) {
    return { app: appInstance, db: dbInstance, auth: authInstance };
  }

  const existing = getApps();
  if (existing.length > 0) {
    for (const app of existing) {
      await deleteApp(app);
    }
  }

  appInstance = initializeApp(config);
  dbInstance = getFirestore(appInstance);
  authInstance = getAuth(appInstance);

  return { app: appInstance, db: dbInstance, auth: authInstance };
}

export async function resetFirebaseInstance(): Promise<void> {
  if (appInstance) {
    await deleteApp(appInstance);
  }
  appInstance = null;
  dbInstance = null;
  authInstance = null;
}

export async function signInWithEmail(auth: Auth, email: string, password: string): Promise<User> {
  const result = await signInWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function signUpWithEmail(auth: Auth, email: string, password: string): Promise<User> {
  const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
  return result.user;
}

export async function signOutFirebase(auth: Auth): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(auth: Auth, cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export function subscribeUserNotes(
  db: Firestore,
  uid: string,
  onData: (notes: LearningNote[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'users', uid, 'notes'), orderBy('updatedAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: LearningNote[] = snap.docs.map((d) => d.data() as LearningNote);
      onData(items);
    },
    (err) => onError(err)
  );
}

export function subscribeUserTopics(
  db: Firestore,
  uid: string,
  onData: (topics: Topic[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const q = query(collection(db, 'users', uid, 'topics'));
  return onSnapshot(
    q,
    (snap) => {
      const items: Topic[] = snap.docs.map((d) => d.data() as Topic);
      onData(items);
    },
    (err) => onError(err)
  );
}

export async function upsertCloudNote(db: Firestore, uid: string, note: LearningNote): Promise<void> {
  await setDoc(doc(db, 'users', uid, 'notes', note.id), note, { merge: true });
}

export async function deleteCloudNote(db: Firestore, uid: string, noteId: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'notes', noteId));
}

export async function upsertCloudTopic(db: Firestore, uid: string, topic: Topic): Promise<void> {
  await setDoc(doc(db, 'users', uid, 'topics', topic.id), topic, { merge: true });
}

export async function deleteCloudTopic(db: Firestore, uid: string, topicId: string): Promise<void> {
  await deleteDoc(doc(db, 'users', uid, 'topics', topicId));
}

export async function pushLocalToCloud(
  db: Firestore,
  uid: string,
  notes: LearningNote[],
  topics: Topic[]
): Promise<void> {
  const batch = writeBatch(db);
  for (const topic of topics) {
    batch.set(doc(db, 'users', uid, 'topics', topic.id), topic, { merge: true });
  }
  for (const note of notes) {
    batch.set(doc(db, 'users', uid, 'notes', note.id), note, { merge: true });
  }
  await batch.commit();
}
