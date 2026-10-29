<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('records', function (Blueprint $table) {
            $table->id();
            // どのアプリに属するレコードか
            $table->foreignId('app_id')->constrained()->cascadeOnDelete();
            // フィールドのコードと入力値のペアをJSONで保存（例: {"report_date": "2026-08-07", "company_name": "ABC商事"}）
            $table->json('values');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('records');
    }
};