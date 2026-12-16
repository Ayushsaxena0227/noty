import { useState, type FormEvent } from 'react';
import { LogIn, LogOut, UserCheck, UserPlus, X } from 'lucide-react';
import type { FirebaseConfigInput } from '../types';

interface CloudSyncModalProps {
  hasFirebaseConfig: boolean;
  userEmail: string | null;
  authError: string | null;
  onSaveFirebaseConfig: (cfg: FirebaseConfigInput) => void;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
  onSignOut: () => void;
  onClose: () => void;
}

export function CloudSyncModal({
  hasFirebaseConfig,
  userEmail,
  authError,
  onSaveFirebaseConfig,
  onEmailSignIn,
  onEmailSignUp,
  onSignOut,
  onClose,
}: CloudSyncModalProps) {
  const [jsonInput, setJsonInput] = useState('');
  const [parseError, setParseError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSaveConfig = (e: FormEvent) => {
    e.preventDefault();
    setParseError(null);
    try {
      const cleaned = jsonInput
        .trim()
        .replace(/^const\s+firebaseConfig\s*=\s*/, '')
        .replace(/;$/, '')
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      const parsed = JSON.parse(cleaned) as FirebaseConfigInput;
      if (!parsed.apiKey || !parsed.authDomain || !parsed.projectId || !parsed.appId) {
        setParseError('Config must include apiKey, authDomain, projectId, and appId.');
        return;
      }
      onSaveFirebaseConfig(parsed);
      setJsonInput('');
    } catch {
      setParseError('Could not parse Firebase config. Paste valid JSON.');
    }
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setSubmitting(true);
    try {
      if (isSignUp) {
        await onEmailSignUp(email, password);
      } else {
        await onEmailSignIn(email, password);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-md card-surface p-4 sm:p-6 shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden">
        <div className="flex items-start justify-between pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="font-sans-ui text-lg font-semibold tracking-tight text-white">
              Account
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Login with Email & Password to access your notes anywhere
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

        <div className="mt-4 space-y-4 overflow-y-auto pr-1">
          {userEmail ? (
            <div className="rounded-2xl bg-[#111214] border border-white/[0.08] p-4 space-y-4">
              <div className="flex items-center gap-2.5">
                <UserCheck className="w-4 h-4 text-[#7dd3fc]" />
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">Logged in as</p>
                  <p className="text-sm font-medium text-white truncate">{userEmail}</p>
                </div>
              </div>

              {authError && (
                <p className="text-xs text-[#fb7185] bg-[#fb7185]/10 border border-[#fb7185]/30 rounded-xl p-2.5">
                  {authError}
                </p>
              )}

              <button
                type="button"
                onClick={onSignOut}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#17181c] hover:bg-[#fb7185]/10 border border-white/[0.08] hover:border-[#fb7185]/40 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:text-[#fda4af] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          ) : hasFirebaseConfig ? (
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <div className="flex gap-2 p-1 rounded-xl bg-[#111214] border border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    !isSignUp
                      ? 'bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    isSignUp
                      ? 'bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password (min 6 chars)"
                className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70"
              />

              {authError && (
                <p className="text-xs text-[#fb7185] bg-[#fb7185]/10 border border-[#fb7185]/30 rounded-xl p-2.5">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] font-semibold text-xs py-2.5 cursor-pointer hover:opacity-90 disabled:opacity-50"
              >
                {isSignUp ? <UserPlus className="w-3.5 h-3.5" /> : <LogIn className="w-3.5 h-3.5" />}
                {submitting ? 'Please wait…' : isSignUp ? 'Create Account' : 'Login'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSaveConfig} className="space-y-2.5">
              <p className="text-xs text-slate-400 leading-relaxed">
                Paste your Firebase <code className="text-[#7dd3fc]">firebaseConfig</code> below to
                enable Login & Account saving.
              </p>
              <textarea
                rows={4}
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='{"apiKey": "...", "authDomain": "...", "projectId": "...", "appId": "..."}'
                className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70 font-mono"
              />
              {parseError && <p className="text-xs text-[#fb7185]">{parseError}</p>}
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] font-semibold text-xs py-2.5 cursor-pointer hover:opacity-90"
              >
                Connect Firebase
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
