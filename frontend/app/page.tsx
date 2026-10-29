'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AppData, Field } from '@/types/app';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function Home() {
  const [apps, setApps] = useState<AppData[]>([]);
  const [loading, setLoading] = useState(true);

  // 作成フォームの表示/非表示切り替え
  const [showCreateForm, setShowCreateForm] = useState(false);

  // フォーム用ステート
  const [appName, setAppName] = useState('');
  const [appDescription, setAppDescription] = useState('');
  const [fields, setFields] = useState<Field[]>([
    { name: 'タイトル', code: 'title', field_type: 'text' },
  ]);

  // アプリ一覧の取得
  const fetchApps = async () => {
    try {
      const res = await fetch(`${API_URL}/api/apps`);
      if (res.ok) {
        const data = await res.json();
        setApps(data);
      }
    } catch (error) {
      console.error('アプリ一覧の取得に失敗しました', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  const handleAddField = () => {
    setFields([...fields, { name: '', code: '', field_type: 'text' }]);
  };

  const handleFieldChange = (index: number, key: keyof Field, value: string) => {
    const newFields = [...fields];
    newFields[index] = { ...newFields[index], [key]: value };
    setFields(newFields);
  };

  const handleRemoveField = (index: number) => {
    if (fields.length === 1) return;
    setFields(fields.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) return alert('アプリ名を入力してください');

    try {
      const res = await fetch(`${API_URL}/api/apps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: appName,
          description: appDescription,
          fields: fields,
        }),
      });

      if (res.ok) {
        alert('アプリを作成しました！');
        setAppName('');
        setAppDescription('');
        setFields([{ name: 'タイトル', code: 'title', field_type: 'text' }]);
        setShowCreateForm(false); // フォームを閉じる
        fetchApps();
      } else {
        alert('作成に失敗しました');
      }
    } catch (error) {
      console.error('送信エラー', error);
    }
  };

  const handleDeleteApp = async (e: React.MouseEvent, appId: number, name: string) => {
    e.preventDefault(); // リンク遷移を防止
    if (!confirm(`アプリ「${name}」を削除してもよろしいですか？`)) return;

    try {
      const res = await fetch(`${API_URL}/api/apps/${appId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        fetchApps();
      }
    } catch (error) {
      console.error('削除エラー', error);
    }
  };

  // アプリごとのランダムアイコン（イメージ用）
  const getAppIcon = (id?: number) => {
    const icons = ['📂', '📝', '📋', '👥', '📊', '📌'];
    return icons[(id || 0) % icons.length];
  };

  return (
    <main className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-3xl mx-auto bg-white rounded border border-gray-300 shadow-sm overflow-hidden">
        
        {/* 1. kintone風ヘッダーバー */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-[#70b3e2] text-white p-2 rounded text-lg font-bold flex items-center justify-center w-9 h-9">
              ≡
            </div>
            <h1 className="text-xl font-normal text-gray-800">アプリ</h1>
          </div>

          {/* ＋ボタンを押したら /apps/new へ移動 */}
          <Link
            href="/apps/new"
            className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-gray-600 font-bold text-xl transition"
            title="アプリを作る"
          >
            ＋
          </Link>
        </div>

        {/* 2. サブヘッダー（すべてのアプリ） */}
        <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between text-xs text-blue-500">
          <span className="cursor-pointer hover:underline">すべてのアプリ ∨</span>
        </div>

        {/* 3. 「＋」を押した時にスライド表示されるアプリ作成フォーム */}
        {showCreateForm && (
          <div className="bg-blue-50/50 p-6 border-b border-blue-200 space-y-4">
            <h2 className="text-md font-bold text-gray-700 border-b pb-2">新規アプリの作成</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">アプリ名 *</label>
                <input
                  type="text"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="例: 顧客リスト"
                  className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-900 bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1">説明</label>
                <input
                  type="text"
                  value={appDescription}
                  onChange={(e) => setAppDescription(e.target.value)}
                  placeholder="アプリの説明"
                  className="w-full border border-gray-300 rounded px-3 py-1.5 text-sm text-gray-900 bg-white"
                />
              </div>

              {/* フィールド設定 */}
              <div className="border-t border-gray-200 pt-3">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-bold text-gray-700">フィールド設定</label>
                  <button
                    type="button"
                    onClick={handleAddField}
                    className="text-xs bg-white border border-gray-300 hover:bg-gray-50 px-2 py-0.5 rounded text-gray-700"
                  >
                    + 項目を追加
                  </button>
                </div>

                <div className="space-y-2">
                  {fields.map((field, index) => (
                    <div key={index} className="flex gap-2 items-center bg-white p-2 rounded border border-gray-200">
                      <input
                        type="text"
                        placeholder="項目名"
                        value={field.name}
                        onChange={(e) => handleFieldChange(index, 'name', e.target.value)}
                        className="w-1/3 border rounded px-2 py-1 text-xs text-gray-900"
                        required
                      />
                      <input
                        type="text"
                        placeholder="コード"
                        value={field.code}
                        onChange={(e) => handleFieldChange(index, 'code', e.target.value)}
                        className="w-1/3 border rounded px-2 py-1 text-xs text-gray-900 font-mono"
                        required
                      />
                      <select
                        value={field.field_type}
                        onChange={(e) => handleFieldChange(index, 'field_type', e.target.value as any)}
                        className="w-1/4 border rounded px-1 py-1 text-xs text-gray-900 bg-white"
                      >
                        <option value="text">文字列</option>
                        <option value="number">数値</option>
                        <option value="date">日付</option>
                        <option value="textarea">複数行</option>
                      </select>
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveField(index)}
                          className="text-red-500 text-xs px-1"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-medium px-4 py-2 rounded"
                >
                  キャンセル
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-4 py-2 rounded"
                >
                  アプリを作成
                </button>
              </div>
            </form>
          </div>
        )}

        {/* 4. アプリリスト（本家風行スタイル） */}
        {loading ? (
          <div className="p-8 text-center text-xs text-gray-400">読み込み中...</div>
        ) : apps.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-400">
            アプリがありません。右上の「＋」ボタンから作成してください。
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {apps.map((app, index) => (
              <Link
                key={app.id}
                href={`/apps/${app.id}`}
                className={`flex items-center justify-between px-4 py-3 hover:bg-blue-50/60 transition group ${
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{getAppIcon(app.id)}</span>
                  <span className="text-sm text-gray-700 font-medium group-hover:text-blue-600">
                    {app.name}
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-xs text-gray-400">
                    {app.fields?.length || 0}項目
                  </span>
                  <button
                    onClick={(e) => app.id && handleDeleteApp(e, app.id, app.name)}
                    className="text-xs text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition"
                    title="アプリを削除"
                  >
                    🗑️
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}