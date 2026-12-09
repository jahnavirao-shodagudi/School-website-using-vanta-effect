import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ExternalLink,
  FilePlus2,
  FileText,
  LogOut,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  clearCachedAccessToken,
  getAccessToken,
  googleSignIn,
  initAuth,
  logout,
} from '../services/googleAuth';
import {
  createGoogleDoc,
  getGoogleDoc,
  listGoogleDocs,
  trashGoogleDoc,
  updateGoogleDocContent,
  type DriveDocSummary,
  type ParsedGoogleDoc,
} from '../services/googleDocsApi';

export interface DocsDraftPreset {
  title: string;
  body: string;
}

interface GoogleDocsModalProps {
  open: boolean;
  onClose: () => void;
  draftPreset: DocsDraftPreset | null;
  onClearDraft: () => void;
}

type PendingMutation =
  | { type: 'update'; documentId: string; title: string; newText: string }
  | { type: 'trash'; documentId: string; title: string };

export function GoogleDocsModal({
  open,
  onClose,
  draftPreset,
  onClearDraft,
}: GoogleDocsModalProps) {
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => getAccessToken());
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [docs, setDocs] = useState<DriveDocSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingList, setIsLoadingList] = useState(false);

  const [selectedDoc, setSelectedDoc] = useState<ParsedGoogleDoc | null>(null);
  const [editorText, setEditorText] = useState('');
  const [isLoadingDoc, setIsLoadingDoc] = useState(false);

  const [isCreating, setIsCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingMutation, setPendingMutation] = useState<PendingMutation | null>(null);

  useEffect(() => {
    const unsub = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
      },
      () => {
        setToken(null);
        setNeedsAuth(true);
      },
    );
    return unsub;
  }, []);

  // Pre-fill create form when opened from Campus Wing or Admissions summary
  useEffect(() => {
    if (open && draftPreset) {
      setIsCreating(true);
      setSelectedDoc(null);
      setNewTitle(draftPreset.title);
      setNewBody(draftPreset.body);
      setErrorMessage(null);
      setStatusMessage(null);
      onClearDraft();
    }
  }, [open, draftPreset, onClearDraft]);

  const handleApiError = useCallback((err: unknown, fallback: string) => {
    const status = (err as { status?: number })?.status;
    if (status === 401 || status === 403) {
      clearCachedAccessToken();
      setToken(null);
      setNeedsAuth(true);
      setErrorMessage('Your Google session expired or needs permissions. Please sign in again.');
      return;
    }
    setErrorMessage(err instanceof Error ? err.message : fallback);
  }, []);

  const loadDocsList = useCallback(
    async (activeToken: string, query = '') => {
      setIsLoadingList(true);
      setErrorMessage(null);
      try {
        const files = await listGoogleDocs(activeToken, query);
        setDocs(files);
      } catch (err) {
        handleApiError(err, 'Unable to load Google Docs.');
      } finally {
        setIsLoadingList(false);
      }
    },
    [handleApiError],
  );

  useEffect(() => {
    if (open && token && !needsAuth) {
      void loadDocsList(token, '');
    }
  }, [open, token, needsAuth, loadDocsList]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthError(null);
    setErrorMessage(null);
    try {
      const res = await googleSignIn();
      setUser(res.user);
      setToken(res.accessToken);
      setNeedsAuth(false);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Google Sign-In did not complete.',
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setDocs([]);
    setSelectedDoc(null);
    setStatusMessage(null);
  };

  const handleOpenDoc = async (docId: string) => {
    const activeToken = token ?? getAccessToken();
    if (!activeToken) {
      setNeedsAuth(true);
      return;
    }
    setIsCreating(false);
    setIsLoadingDoc(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const parsed = await getGoogleDoc(activeToken, docId);
      setSelectedDoc(parsed);
      setEditorText(parsed.bodyText);
    } catch (err) {
      handleApiError(err, 'Failed to open Google Doc.');
    } finally {
      setIsLoadingDoc(false);
    }
  };

  const handleCreateDoc = async () => {
    const activeToken = token ?? getAccessToken();
    if (!activeToken) {
      setNeedsAuth(true);
      return;
    }
    if (!newTitle.trim()) {
      setErrorMessage('Please enter a document title.');
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const created = await createGoogleDoc(activeToken, newTitle, newBody);
      setIsCreating(false);
      setSelectedDoc(created);
      setEditorText(created.bodyText);
      setStatusMessage(`Created "${created.title}" in Google Docs.`);
      await loadDocsList(activeToken, searchQuery);
    } catch (err) {
      handleApiError(err, 'Failed to create Google Doc.');
    } finally {
      setIsSaving(false);
    }
  };

  const executeConfirmedMutation = async () => {
    if (!pendingMutation) return;
    const activeToken = token ?? getAccessToken();
    if (!activeToken) {
      setPendingMutation(null);
      setNeedsAuth(true);
      return;
    }

    const action = pendingMutation;
    setPendingMutation(null);
    setIsSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      if (action.type === 'update') {
        const updated = await updateGoogleDocContent(
          activeToken,
          action.documentId,
          action.newText,
        );
        setSelectedDoc(updated);
        setEditorText(updated.bodyText);
        setStatusMessage(`Saved changes to "${updated.title}".`);
      } else if (action.type === 'trash') {
        await trashGoogleDoc(activeToken, action.documentId);
        setSelectedDoc(null);
        setEditorText('');
        setStatusMessage(`Moved "${action.title}" to Google Drive Trash.`);
        await loadDocsList(activeToken, searchQuery);
      }
    } catch (err) {
      handleApiError(err, 'Unable to complete document update.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-docs-modal-title"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-white bg-[#F8FBFF] text-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-sky-100 bg-white px-6 py-4">
          <div>
            <div className="text-[11px] font-semibold tracking-wider text-sky-600 font-mono-tabular">
              VANTA SCHOOL · GOOGLE DOCS WORKSPACE
            </div>
            <h2 id="google-docs-modal-title" className="font-display text-xl font-extrabold text-slate-900">
              Campus Notes, Proposals &amp; Admissions Docs
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {!needsAuth && user && (
              <div className="hidden sm:flex items-center gap-3 text-xs text-slate-600">
                <span className="truncate max-w-[180px] font-medium">
                  {user.email ?? user.displayName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Google Docs Workspace"
              className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        {needsAuth || !token ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
              <FileText className="h-7 w-7" />
            </div>
            <h3 className="mt-4 font-display text-2xl font-extrabold text-slate-900">
              Connect Your Google Docs
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
              Sign in with Google to browse, read, create, and update VANTA SCHOOL tour notes, wing specifications, and admissions documents directly in your Drive.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button"
              >
                <div className="gsi-material-button-state" />
                <div className="gsi-material-button-content-wrapper">
                  <div className="gsi-material-button-icon">
                    <svg
                      version="1.1"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 48 48"
                      style={{ display: 'block' }}
                    >
                      <path
                        fill="#EA4335"
                        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                      />
                      <path
                        fill="#34A853"
                        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                      />
                      <path fill="none" d="M0 0h48v48H0z" />
                    </svg>
                  </div>
                  <span className="gsi-material-button-contents">
                    {isLoggingIn ? 'Signing in...' : 'Sign in with Google'}
                  </span>
                </div>
              </button>
            </div>

            {authError && (
              <p role="alert" className="mt-4 max-w-md text-xs font-semibold text-rose-600">
                {authError}
              </p>
            )}
          </div>
        ) : (
          <div className="grid min-h-[460px] flex-1 grid-cols-1 overflow-hidden md:grid-cols-12">
            {/* Left Sidebar: Docs List & Search */}
            <div className="flex flex-col border-b border-sky-100 bg-white md:col-span-5 md:border-r md:border-b-0">
              <div className="border-b border-slate-100 p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && token) {
                          void loadDocsList(token, searchQuery);
                        }
                      }}
                      placeholder="Search Google Docs..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => token && void loadDocsList(token, searchQuery)}
                    aria-label="Refresh Google Docs list"
                    className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingList ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(true);
                      setSelectedDoc(null);
                      setNewTitle('VANTA SCHOOL Campus Notes');
                      setNewBody('');
                      setErrorMessage(null);
                      setStatusMessage(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0"
                  >
                    <FilePlus2 className="h-3.5 w-3.5" />
                    New Doc
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                {isLoadingList ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    Loading your Google Docs...
                  </div>
                ) : docs.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-500">
                    No Google Docs matched your filter. Click New Doc to create one.
                  </div>
                ) : (
                  docs.map((doc) => {
                    const active = selectedDoc?.documentId === doc.id && !isCreating;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => void handleOpenDoc(doc.id)}
                        className={`w-full rounded-2xl border p-3 text-left transition-colors ${
                          active
                            ? 'border-sky-500 bg-sky-50/70'
                            : 'border-slate-100 bg-white hover:border-sky-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <FileText className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                          <div className="min-w-0 flex-1">
                            <div className="truncate font-display text-xs font-bold text-slate-900">
                              {doc.name}
                            </div>
                            {doc.modifiedTime && (
                              <div className="mt-0.5 text-[11px] text-slate-500 font-mono-tabular">
                                Updated {new Date(doc.modifiedTime).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Pane: Create / Read / Edit Google Doc */}
            <div className="flex flex-col overflow-y-auto p-5 md:col-span-7">
              {statusMessage && (
                <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
                  {statusMessage}
                </div>
              )}
              {errorMessage && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
                >
                  {errorMessage}
                </div>
              )}

              {isCreating ? (
                <div className="flex flex-1 flex-col space-y-4">
                  <div>
                    <div className="text-xs font-bold text-violet-600 font-mono-tabular">
                      NEW GOOGLE DOC
                    </div>
                    <h3 className="mt-0.5 font-display text-lg font-extrabold text-slate-900">
                      Create Document in Google Drive
                    </h3>
                  </div>

                  <div>
                    <label htmlFor="new-doc-title" className="block text-xs font-semibold text-slate-700">
                      Document Title
                    </label>
                    <input
                      id="new-doc-title"
                      type="text"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="e.g. VANTA SCHOOL — Academic Wing Brief"
                      className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-1 flex-col">
                    <label htmlFor="new-doc-body" className="block text-xs font-semibold text-slate-700">
                      Content
                    </label>
                    <textarea
                      id="new-doc-body"
                      rows={9}
                      value={newBody}
                      onChange={(e) => setNewBody(e.target.value)}
                      placeholder="Write campus notes, admission questions, or a classroom overview..."
                      className="mt-1.5 flex-1 w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-900 focus:border-sky-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => void handleCreateDoc()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-violet-500 px-5 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
                    >
                      <FilePlus2 className="h-3.5 w-3.5" />
                      {isSaving ? 'Creating...' : 'Create in Google Docs'}
                    </button>
                  </div>
                </div>
              ) : isLoadingDoc ? (
                <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
                  Loading document content...
                </div>
              ) : selectedDoc ? (
                <div className="flex flex-1 flex-col space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold text-sky-700 font-mono-tabular">
                        GOOGLE DOC EDITOR
                      </div>
                      <h3 className="mt-0.5 font-display text-lg font-extrabold text-slate-900">
                        {selectedDoc.title}
                      </h3>
                    </div>

                    <a
                      href={selectedDoc.webViewLink}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Open in Docs
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <textarea
                    value={editorText}
                    onChange={(e) => setEditorText(e.target.value)}
                    rows={11}
                    aria-label="Google Document body text"
                    className="flex-1 w-full rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800 focus:border-sky-500 focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        setPendingMutation({
                          type: 'trash',
                          documentId: selectedDoc.documentId,
                          title: selectedDoc.title,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Move to Trash
                    </button>

                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() =>
                        setPendingMutation({
                          type: 'update',
                          documentId: selectedDoc.documentId,
                          title: selectedDoc.title,
                          newText: editorText,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-sky-500 disabled:opacity-60"
                    >
                      <Save className="h-3.5 w-3.5" />
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center text-center px-6">
                  <FileText className="h-10 w-10 text-sky-300" />
                  <h3 className="mt-3 font-display text-base font-bold text-slate-800">
                    Select a Google Doc or Create One
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-slate-500">
                    Choose a document on the left to read or edit its contents, or click New Doc to save VANTA SCHOOL campus notes directly to Google Drive.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Explicit User Confirmation Overlay for Mutating / Destructive Google Docs Actions */}
        {pendingMutation && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/50 p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <h4 className="font-display text-lg font-extrabold text-slate-900">
                {pendingMutation.type === 'trash'
                  ? 'Move Document to Trash?'
                  : 'Update Google Doc Content?'}
              </h4>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {pendingMutation.type === 'trash'
                  ? `Are you sure you want to move "${pendingMutation.title}" to Google Drive Trash?`
                  : `Confirm updating "${pendingMutation.title}" in Google Docs? This will overwrite its existing document text with your edits.`}
              </p>
              <div className="mt-5 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPendingMutation(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void executeConfirmedMutation()}
                  className={`rounded-xl px-4 py-2 text-xs font-bold text-white ${
                    pendingMutation.type === 'trash'
                      ? 'bg-rose-600 hover:bg-rose-500'
                      : 'bg-sky-600 hover:bg-sky-500'
                  }`}
                >
                  {pendingMutation.type === 'trash' ? 'Move to Trash' : 'Confirm Update'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
