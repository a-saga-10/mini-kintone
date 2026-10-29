<?php

namespace App\Http\Controllers;

use App\Models\App;
use App\Models\Record;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class RecordController extends Controller
{
    /**
     * 特定アプリのレコード一覧を取得
     * GET /api/apps/{appId}/records
     */
    public function index(string $appId): JsonResponse
    {
        $app = App::findOrFail($appId);
        $records = $app->records()->latest()->get();

        return response()->json($records, 200, [], JSON_UNESCAPED_UNICODE);
    }

    /**
     * レコードを新規保存
     * POST /api/apps/{appId}/records
     */
    public function store(Request $request, string $appId): JsonResponse
    {
        $app = App::findOrFail($appId);

        $validated = $request->validate([
            'values' => 'required|array',
        ]);

        $record = $app->records()->create([
            'values' => $validated['values'],
        ]);

        return response()->json($record, 201, [], JSON_UNESCAPED_UNICODE);
    }

    /**
     * 特定のレコードを削除
     * DELETE /api/records/{id}
     */
    public function destroy(string $id): JsonResponse
    {
        $record = Record::findOrFail($id);
        $record->delete();

        return response()->json(['message' => 'Record deleted successfully']);
    }
}