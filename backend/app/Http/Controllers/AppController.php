<?php

namespace App\Http\Controllers;

use App\Models\App;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AppController extends Controller
{
    /**
     * GET /api/apps
     * アプリ一覧を取得
     */
    public function index(): JsonResponse
    {
        $apps = App::with('fields')->orderBy('created_at', 'desc')->get();

        return response()->json($apps, 200, [], JSON_UNESCAPED_UNICODE);
    }

    /**
     * POST /api/apps
     * アプリを新規作成
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'fields' => 'required|array|min:1',
            'fields.*.name' => 'required|string|max:255',
            'fields.*.code' => ['required', 'string', 'max:255', 'distinct', 'regex:/^[A-Za-z_][A-Za-z0-9_]*$/', 'not_in:__proto__,constructor,prototype'],
            'fields.*.field_type' => 'required|string|in:text,number,date,textarea',
        ]);

        // トランザクションでAppとFieldを安全に同時作成
        $app = DB::transaction(function () use ($validated) {
            $app = App::create([
                'name' => $validated['name'],
                'description' => $validated['description'] ?? null,
            ]);

            foreach ($validated['fields'] as $fieldData) {
                $app->fields()->create($fieldData);
            }

            return $app->load('fields');
        });

        return response()->json($app, 201);
    }

    /**
     * 特定のアプリ詳細を取得
     */
    public function show(string $id)
    {
        $app = App::with('fields')->findOrFail($id);
        return response()->json($app);
    }

    /**
     * アプリを削除（紐づくフィールドとレコードもcascade削除される）
     * DELETE /api/apps/{id}
     */
    public function destroy(string $id): JsonResponse
    {
        $app = App::findOrFail($id);
        $app->delete();

        return response()->json(['message' => 'App deleted successfully'], 200, [], JSON_UNESCAPED_UNICODE);
    }
}
