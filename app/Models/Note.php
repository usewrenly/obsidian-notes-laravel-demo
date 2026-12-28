<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Note extends Model
{
    /**
     * @var list<string>
     */
    public const ACCENTS = ['obsidian', 'acid', 'emerald', 'moss'];

    /**
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'body',
        'pinned',
        'accent',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'pinned' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
