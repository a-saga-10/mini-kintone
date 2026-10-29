<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class App extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
    ];

    public function fields(): HasMany
    {
        return $this->hasMany(Field::class);
    }

    // 1つのアプリは複数のレコード（登録データ）を持つ
    public function records()
    {
        return $this->hasMany(Record::class);
    }
}