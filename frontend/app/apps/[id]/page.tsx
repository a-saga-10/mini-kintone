'use client';

import { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { AppData, RecordData } from '@/types/app';

// APIのURL（環境変数、またはデフォルトのlocalhost:8000）
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function AppDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const appId = resolvedParams.id;

  // フォーム用ステート
  const [app, setApp] = useState<AppData | null>(null);
  const [records, setRecords] = useState<RecordData[]>([]);
  const [loading, setLoading] = useState(true);

  // 動的フォームの入力値用ステート（キーは field.code）
  const [formData, setFormData] = useState<Record<string, any>>({});

  // アプリ情報とレコード一覧の取得
  const fetchData = async () => {
    try {
      // アプリ詳細（定義されたフィールド情報付き）を取得
      const appRes = await fetch(`${API_URL}/api/apps/${appId}`);
      if (appRes.ok) {
        const appData: AppData = await appRes.json();
        setApp(appData);
      }

      // レコード一覧を取得
      const recordRes = await fetch(`${API_URL}/api/apps/${appId}/records`);
      if (recordRes.ok) {
        const recordData: RecordData[] = await recordRes.json();
        setRecords(recordData);
      }
    } catch (error) {
      console.error('データの取得に失敗しました', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [appId]);

  // フォーム入力時の更新処理
  const handleInputChange = (code: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [code]: value,
    }));
  };

  // レコードの新規保存
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch(`${API_URL}/api/apps/${appId}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ values: formData }),
      });

      if (res.ok) {
        alert('レコードを登録しました！');
        setFormData({}); // フォームのクリア
        fetchData(); // 一覧の再取得
      } else {
        alert('登録に失敗しました');
      }
    } catch (error) {
      console.error('送信エラー', error);
    }
  };

  // レコード削除
  const handleDeleteRecord = async (recordId: number) => {
    if (!confirm('このデータを削除してもよろしいですか？')) return;

    try {
      const res = await fetch(`${API_URL}/api/records/${recordId}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        fetchData();
      } else {
        alert('削除に失敗しました');
      }
    } catch (error) {
      console.error('削除エラー', error);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">読み込み中...</div>;
  }

  if (!app) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-500 mb-4">アプリが見つかりませんでした。</p>
        <Link href="/" className="text-blue-600 underline">トップへ戻る</Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* ヘッダーエリア */}
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <Link href="/" className="text-xs text-blue-600 hover:underline mb-1 inline-block">
              ← アプリ一覧へ戻る
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">{app.name}</h1>
            {app.description && <p className="text-sm text-gray-600">{app.description}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 左側：フィールド定義に基づく「動的入力フォーム」 */}
          <section className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 h-fit">
            <h2 className="text-lg font-semibold mb-4 text-gray-700 border-b pb-2">新規データ登録</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              {app.fields?.map((field) => (
                <div key={field.code}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.name}
                  </label>
                  
                  {/* field_type に応じて描画する HTML 要素を自動切り替え */}
                  {field.field_type === 'textarea' ? (
                    <textarea
                      value={formData[field.code] || ''}
                      onChange={(e) => handleInputChange(field.code, e.target.value)}
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-blue-500 h-24"
                      required
                    />
                  ) : (
                    <input
                      type={field.field_type} // text, number, date がそのまま動く
                      value={formData[field.code] || ''}
                      onChange={(e) => handleInputChange(field.code, e.target.value)}
                      className="w-full border rounded px-3 py-2 text-sm focus:outline-blue-500"
                      required
                    />
                  )}
                </div>
              ))}

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded text-sm transition mt-4"
              >
                レコードを保存する
              </button>
            </form>
          </section>

          {/* 右側：登録済みレコードの動的テーブル表示 */}
          <section className="md:col-span-2 bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-lg font-semibold mb-4 text-gray-700 border-b pb-2">
              登録データ一覧 ({records.length}件)
            </h2>

            {records.length === 0 ? (
              <p className="text-sm text-gray-500 py-4">まだデータが登録されていません。</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600 border-collapse">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-100 border-b">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      {/* アプリで指定されたフィールド名を動的にテーブルヘッダーにする */}
                      {app.fields?.map((f) => (
                        <th key={f.code} className="px-4 py-3">{f.name}</th>
                      ))}
                      <th className="px-4 py-3">登録日時</th>
                      <th className="px-4 py-3 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((record) => (
                      <tr key={record.id} className="border-b hover:bg-gray-50">
                        <td className="px-4 py-3 font-mono text-xs">{record.id}</td>
                        
                        {/* フィールドの code に従って JSON から動的に値を取り出す */}
                        {app.fields?.map((f) => (
                          <td key={f.code} className="px-4 py-3 whitespace-pre-wrap">
                            {record.values[f.code] ?? '-'}
                          </td>
                        ))}

                        <td className="px-4 py-3 text-xs text-gray-400">
                          {new Date(record.created_at).toLocaleString('ja-JP')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => handleDeleteRecord(record.id)}
                            className="text-red-500 hover:text-red-700 text-xs"
                          >
                            削除
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}