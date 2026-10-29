<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Field extends Model
{
    use HasFactory;

    protected $fillable = [
        'app_id',
        'name',
        'field_type',
        'code',
    ];

    public function app(): BelongsTo
    {
        return $this->belongsTo(App::class);
    }
}