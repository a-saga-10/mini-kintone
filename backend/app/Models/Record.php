<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Record extends Model
{
    use HasFactory;

    protected $fillable = [
        'app_id',
        'values',
    ];

    protected $casts = [
        'values' => 'array', // JSONを自動的にPHPの配列・オブジェクトに変換する
    ];

    // レコードは1つのアプリに属する
    public function app()
    {
        return $this->belongsTo(App::class);
    }
}