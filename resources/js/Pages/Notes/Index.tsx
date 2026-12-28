import React, { useEffect, useRef, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import {
  ArrowRightIcon,
  CloseIcon,
  EditIcon,
  LogOutIcon,
  PinIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../../components/Icons';

type Accent = 'obsidian' | 'acid' | 'emerald' | 'moss';

interface NoteItem {
  id: number;
  title: string;
  body: string;
  pinned: boolean;
  accent: Accent;
  created_at: string;
  updated_at: string;
}

interface SharedProps {
  auth: {
    user: {
      id: number;
      name: string;
      email: string;
    } | null;
  };
  flash?: {
    success?: string | null;
    error?: string | null;
  };
}

interface NotesIndexProps {
  notes: NoteItem[];
  filters: {
    search: string;
    accent: string;
  };
  stats: {
    total: number;
    pinned: number;
  };
  accents: Accent[];
}

function formatTimestamp(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }
  return parsed.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function NotesIndex({ notes, filters, stats, accents }: NotesIndexProps) {
  const { props } = usePage<SharedProps>();
  const user = props.auth?.user;
  const safeNotes = Array.isArray(notes) ? notes : null;
  const accentOptions: Accent[] = Array.isArray(accents) && accents.length > 0
    ? accents
    : ['obsidian', 'acid', 'emerald', 'moss'];

  const [composerOpen, setComposerOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<NoteItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState(filters?.search ?? '');
  const [activeAccent, setActiveAccent] = useState(filters?.accent ?? '');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  const form = useForm({
    title: '',
    body: '',
    accent: 'obsidian' as Accent,
    pinned: false,
  });

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      const params: Record<string, string> = {};
      if (searchTerm.trim() !== '') {
        params.search = searchTerm.trim();
      }
      if (activeAccent !== '') {
        params.accent = activeAccent;
      }
      router.get('/notes', params, {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        onSuccess: () => setRequestError(null),
        onError: () => setRequestError('Could not refresh notes. Please try again.'),
      });
    }, 200);

    return () => window.clearTimeout(timer);
  }, [searchTerm, activeAccent]);

  const openCreateComposer = () => {
    setEditingNote(null);
    setRequestError(null);
    form.clearErrors();
    form.setData({
      title: '',
      body: '',
      accent: 'obsidian',
      pinned: false,
    });
    setComposerOpen(true);
  };

  const openEditComposer = (note: NoteItem) => {
    setEditingNote(note);
    setRequestError(null);
    form.clearErrors();
    form.setData({
      title: note.title,
      body: note.body,
      accent: note.accent,
      pinned: note.pinned,
    });
    setComposerOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeComposer = () => {
    setComposerOpen(false);
    setEditingNote(null);
    form.clearErrors();
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    setRequestError(null);

    if (editingNote) {
      form.put(`/notes/${editingNote.id}`, {
        preserveScroll: true,
        onSuccess: () => closeComposer(),
        onError: (errs) => {
          if (Object.keys(errs).length === 0) {
            setRequestError('Unable to update note. Please try again.');
          }
        },
      });
      return;
    }

    form.post('/notes', {
      preserveScroll: true,
      onSuccess: () => closeComposer(),
      onError: (errs) => {
        if (Object.keys(errs).length === 0) {
          setRequestError('Unable to create note. Please try again.');
        }
      },
    });
  };

  const handleTogglePin = (note: NoteItem) => {
    setRequestError(null);
    router.patch(
      `/notes/${note.id}/pin`,
      {},
      {
        preserveState: true,
        preserveScroll: true,
        onError: () => setRequestError('Unable to update pin state. Please retry.'),
      },
    );
  };

  const handleDelete = (noteId: number) => {
    setRequestError(null);
    router.delete(`/notes/${noteId}`, {
      preserveScroll: true,
      onSuccess: () => {
        setConfirmDeleteId(null);
        if (editingNote?.id === noteId) {
          closeComposer();
        }
      },
      onError: () => setRequestError('Unable to delete note. Please retry.'),
    });
  };

  const handleSignOut = () => {
    router.post('/logout');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setActiveAccent('');
  };

  const hasFilters = searchTerm.trim() !== '' || activeAccent !== '';
  const sidebarNotes = pinnedOnly ? safeNotes?.filter((note) => note.pinned) : safeNotes;
  const errorMessage = requestError ?? props.flash?.error ?? (safeNotes === null ? 'Could not load notes. Please try again.' : null);
  const initial = user?.name?.trim().charAt(0).toUpperCase() || 'U';

  return (
    <>
      <Head title="Notes" />
      <div className="workspace-shell">
        <header className="topbar">
          <div className="topbar-inner">
            <div className="brand-lockup">
              <span className="brand-mark">O</span>
              <span>Obsidian Notes</span>
            </div>

            <div className="topbar-actions">
              {user && (
                <div className="user-pill">
                  <span className="user-avatar" aria-hidden="true">
                    {initial}
                  </span>
                  <span>{user.name}</span>
                  <span className="user-email">{user.email}</span>
                </div>
              )}
              <button type="button" className="btn-secondary" onClick={handleSignOut}>
                <LogOutIcon />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="workspace-main">
          {props.flash?.success && (
            <div className="banner banner-info" role="status">
              <span>{props.flash.success}</span>
            </div>
          )}

          {errorMessage && (
            <div className="banner banner-error" role="alert">
              <span>{errorMessage}</span>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  router.reload({
                    onSuccess: () => setRequestError(null),
                    onError: () => setRequestError('Could not refresh notes. Please try again.'),
                  });
                }}
              >
                Retry
              </button>
            </div>
          )}

          <div className="workspace-header">
            <div>
              <h1 className="workspace-title">Workspace</h1>
              <div className="workspace-meta-row">
                <span className="stat-pill">
                  <strong>{stats?.total ?? safeNotes?.length ?? 0}</strong> total notes
                </span>
                <span className="stat-pill">
                  <strong>{stats?.pinned ?? 0}</strong> pinned
                </span>
              </div>
            </div>

            <button type="button" className="btn-primary" onClick={openCreateComposer}>
              <PlusIcon />
              <span>New note</span>
            </button>
          </div>

          {composerOpen && (
            <section className="editor-card" aria-label={editingNote ? 'Edit note' : 'Create note'}>
              <div className="editor-header">
                <h2 className="editor-title">
                  {editingNote ? 'Edit note' : 'New note'}
                </h2>
                <button
                  type="button"
                  className="btn-ghost"
                  aria-label="Close editor"
                  onClick={closeComposer}
                >
                  <CloseIcon />
                </button>
              </div>

              <form className="form-stack" onSubmit={handleSave} noValidate>
                <div className="field-group">
                  <label className="field-label" htmlFor="note-title">
                    Title
                  </label>
                  <input
                    id="note-title"
                    type="text"
                    required
                    maxLength={160}
                    className={`field-input${form.errors.title ? ' is-invalid' : ''}`}
                    placeholder="Architecture checklist, sprint notes, reading list..."
                    value={form.data.title}
                    onChange={(e) => form.setData('title', e.target.value)}
                  />
                  {form.errors.title && <p className="field-error">{form.errors.title}</p>}
                </div>

                <div className="field-group">
                  <label className="field-label" htmlFor="note-body">
                    Content
                  </label>
                  <textarea
                    id="note-body"
                    required
                    className={`field-textarea${form.errors.body ? ' is-invalid' : ''}`}
                    placeholder="Write your note..."
                    value={form.data.body}
                    onChange={(e) => form.setData('body', e.target.value)}
                  />
                  {form.errors.body && <p className="field-error">{form.errors.body}</p>}
                </div>

                <div className="editor-footer">
                  <div className="accent-picker" role="radiogroup" aria-label="Accent color">
                    {accentOptions.map((accent) => (
                      <button
                        key={accent}
                        type="button"
                        role="radio"
                        aria-checked={form.data.accent === accent}
                        className={`accent-option${form.data.accent === accent ? ' is-selected' : ''}`}
                        onClick={() => form.setData('accent', accent)}
                      >
                        <span className={`swatch-dot swatch-${accent}`} />
                        <span>{accent}</span>
                      </button>
                    ))}

                    <label className="checkbox-row" style={{ marginLeft: '6px' }}>
                      <input
                        type="checkbox"
                        checked={form.data.pinned}
                        onChange={(e) => form.setData('pinned', e.target.checked)}
                      />
                      <span>Pin note</span>
                    </label>
                  </div>

                  <div className="editor-actions">
                    <button type="button" className="btn-secondary" onClick={closeComposer}>
                      Cancel
                    </button>
                    <button type="submit" className="btn-primary" disabled={form.processing}>
                      <span>
                        {form.processing
                          ? 'Saving...'
                          : editingNote
                            ? 'Save changes'
                            : 'Create note'}
                      </span>
                      <ArrowRightIcon />
                    </button>
                  </div>
                </div>
              </form>
            </section>
          )}

          <div className="toolbar">
            <div className="search-box">
              <span className="search-icon">
                <SearchIcon />
              </span>
              <input
                type="search"
                className="search-input"
                placeholder="Search notes by title or body..."
                aria-label="Search notes"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm !== '' && (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Clear search"
                  onClick={() => setSearchTerm('')}
                >
                  <CloseIcon size={13} />
                </button>
              )}
            </div>

            <div className="filter-pills" role="group" aria-label="Filter by accent">
              <button
                type="button"
                className={`filter-pill${activeAccent === '' ? ' is-active' : ''}`}
                onClick={() => setActiveAccent('')}
              >
                All
              </button>
              {accentOptions.map((accent) => (
                <button
                  key={accent}
                  type="button"
                  className={`filter-pill${activeAccent === accent ? ' is-active' : ''}`}
                  onClick={() => setActiveAccent(activeAccent === accent ? '' : accent)}
                >
                  <span className={`swatch-dot swatch-${accent}`} />
                  <span>{accent}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="notes-layout">
            <aside className="notes-sidebar" aria-labelledby="notes-sidebar-title">
              <header className="notes-sidebar-header">
                <h2 id="notes-sidebar-title" className="editor-title">Notes</h2>
                <button
                  type="button"
                  className={`btn-ghost${pinnedOnly ? ' is-active' : ''}`}
                  aria-pressed={pinnedOnly}
                  aria-controls="notes-sidebar-results"
                  onClick={() => setPinnedOnly((current) => !current)}
                >
                  <PinIcon size={13} />
                  <span>Pinned only</span>
                </button>
              </header>
              <div id="notes-sidebar-results">
                <div className="notes-sidebar-status" role="status">
                  {sidebarNotes?.length === 0 && (
                    <p>{pinnedOnly ? 'No pinned notes match.' : 'No notes to show.'}</p>
                  )}
                </div>
                {sidebarNotes && sidebarNotes.length > 0 && (
                  <ul className="notes-sidebar-list">
                    {sidebarNotes.map((note) => (
                      <li key={note.id}>
                        <a href={`#note-card-${note.id}`}>
                          <span>{note.title}</span>
                          {note.pinned && <PinIcon size={12} />}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>

            {safeNotes && (safeNotes.length === 0 ? (
              <section className="empty-state">
                <div className="empty-badge">
                  <PlusIcon size={20} />
                </div>
                <h2 className="empty-title">
                  {hasFilters ? 'No matching notes' : 'Your workspace is empty'}
                </h2>
                <p className="empty-copy">
                  {hasFilters
                    ? 'Try a different keyword or reset your accent filter to view all notes.'
                    : 'Capture your first note, tag it with an accent, and pin essentials to the top.'}
                </p>
                {hasFilters ? (
                  <button type="button" className="btn-secondary" onClick={clearFilters}>
                    Clear filters
                  </button>
                ) : (
                  <button type="button" className="btn-primary" onClick={openCreateComposer}>
                    <span>Create your first note</span>
                    <ArrowRightIcon />
                  </button>
                )}
              </section>
            ) : (
              <section className="notes-grid" aria-label="Notes list">
                {safeNotes.map((note) => (
                  <article key={note.id} id={`note-card-${note.id}`} tabIndex={-1} className={`note-card accent-${note.accent}`}>
                    <div>
                      <div className="note-card-top">
                        <div className="note-badges">
                          <span className="accent-badge">
                            <span className={`swatch-dot swatch-${note.accent}`} />
                            <span>{note.accent}</span>
                          </span>
                          {note.pinned && (
                            <span className="pinned-badge">
                              <PinIcon size={11} />
                              <span>Pinned</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="note-title">{note.title}</h3>
                      <p className="note-body">{note.body}</p>
                    </div>

                    <div className="note-card-footer">
                      <time className="note-timestamp" dateTime={note.updated_at}>
                        {formatTimestamp(note.updated_at)}
                      </time>

                      <div className="note-actions">
                        <button
                          type="button"
                          className={`btn-ghost${note.pinned ? ' is-active' : ''}`}
                          title={note.pinned ? 'Unpin note' : 'Pin note'}
                          aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                          onClick={() => handleTogglePin(note)}
                        >
                          <PinIcon />
                        </button>

                        <button
                          type="button"
                          className="btn-ghost"
                          title="Edit note"
                          aria-label="Edit note"
                          onClick={() => openEditComposer(note)}
                        >
                          <EditIcon />
                        </button>

                        {confirmDeleteId === note.id ? (
                          <button
                            type="button"
                            className="btn-ghost btn-danger"
                            onClick={() => handleDelete(note.id)}
                            onMouseLeave={() => setConfirmDeleteId(null)}
                          >
                            Delete?
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn-ghost"
                            title="Delete note"
                            aria-label="Delete note"
                            onClick={() => setConfirmDeleteId(note.id)}
                          >
                            <TrashIcon />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </section>
            ))}
          </div>
        </main>
      </div>
    </>
  );
}
