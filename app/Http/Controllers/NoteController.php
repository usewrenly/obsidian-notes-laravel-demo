<?php

namespace App\Http\Controllers;

use App\Models\Note;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NoteController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $search = trim((string) $request->query('search', ''));
        $accent = trim((string) $request->query('accent', ''));
        $validAccent = in_array($accent, Note::ACCENTS, true) ? $accent : '';

        $query = $user->notes();

        if ($search !== '') {
            $pattern = '%'.Str::lower($search).'%';
            $query->where(function ($subQuery) use ($pattern): void {
                $subQuery->whereRaw('LOWER(title) LIKE ?', [$pattern])
                    ->orWhereRaw('LOWER(body) LIKE ?', [$pattern]);
            });
        }

        if ($validAccent !== '') {
            $query->where('accent', $validAccent);
        }

        $notes = $query
            ->orderByDesc('pinned')
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get(['id', 'title', 'body', 'pinned', 'accent', 'created_at', 'updated_at']);

        $totalCount = $user->notes()->count();
        $pinnedCount = $user->notes()->where('pinned', true)->count();

        return Inertia::render('Notes/Index', [
            'notes' => $notes,
            'filters' => [
                'search' => $search,
                'accent' => $validAccent,
            ],
            'stats' => [
                'total' => $totalCount,
                'pinned' => $pinnedCount,
            ],
            'accents' => Note::ACCENTS,
        ]);
    }

    public function show(Request $request, Note $note): JsonResponse|RedirectResponse
    {
        Gate::authorize('view', $note);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['note' => $note]);
        }

        return redirect()->route('notes.index');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'body' => ['required', 'string', 'max:20000'],
            'pinned' => ['sometimes', 'boolean'],
            'accent' => ['sometimes', 'string', Rule::in(Note::ACCENTS)],
        ]);

        $request->user()->notes()->create([
            'title' => trim($validated['title']),
            'body' => trim($validated['body']),
            'pinned' => (bool) ($validated['pinned'] ?? false),
            'accent' => $validated['accent'] ?? 'obsidian',
        ]);

        return redirect()->route('notes.index')->with('success', 'Note saved.');
    }

    public function update(Request $request, Note $note): RedirectResponse
    {
        Gate::authorize('update', $note);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:160'],
            'body' => ['required', 'string', 'max:20000'],
            'pinned' => ['sometimes', 'boolean'],
            'accent' => ['sometimes', 'string', Rule::in(Note::ACCENTS)],
        ]);

        $note->update([
            'title' => trim($validated['title']),
            'body' => trim($validated['body']),
            'pinned' => array_key_exists('pinned', $validated) ? (bool) $validated['pinned'] : $note->pinned,
            'accent' => $validated['accent'] ?? $note->accent,
        ]);

        return back()->with('success', 'Note updated.');
    }

    public function togglePin(Request $request, Note $note): RedirectResponse
    {
        Gate::authorize('update', $note);

        $note->update([
            'pinned' => ! $note->pinned,
        ]);

        return back()->with('success', $note->pinned ? 'Note pinned.' : 'Note unpinned.');
    }

    public function destroy(Request $request, Note $note): RedirectResponse
    {
        Gate::authorize('delete', $note);

        $note->delete();

        return redirect()->route('notes.index')->with('success', 'Note deleted.');
    }
}
