'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Field } from '@/types/app';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// パレット項目（本家kintoneの主要パーツ群）
const PALETTE_ITEMS = [
  // 通常入力項目
  { label: '文字列 (1行)', type: 'text', defaultName: '文字列 (1行)', category: 'input' },
  { label: '文字列 (複数行)', type: 'textarea', defaultName: '文字列 (複数行)', category: 'input' },
  { label: '数値', type: 'number', defaultName: '数値', category: 'input' },
  { label: '日付', type: 'date', defaultName: '日付', category: 'input' },
  { label: '時刻', type: 'time', defaultName: '時刻', category: 'input' },
  { label: '日時', type: 'datetime', defaultName: '日時', category: 'input' },
  
  // 選択項目
  { label: 'チェックボックス', type: 'checkbox', defaultName: 'チェックボックス', category: 'select', defaultOptions: ['sample1', 'sample2'] },
  { label: 'ラジオボタン', type: 'radio', defaultName: 'ラジオボタン', category: 'select', defaultOptions: ['sample1', 'sample2'] },
  { label: 'ドロップダウン', type: 'select', defaultName: 'ドロップダウン', category: 'select', defaultOptions: ['-----', 'sample1', 'sample2'] },
  
  // ファイル
  { label: '添付ファイル', type: 'file', defaultName: '添付ファイル', category: 'input' },

  // システム自動判定項目
  { label: '作成日時', type: 'created_at', defaultName: '作成日時', category: 'system' },
  { label: '更新日時', type: 'updated_at', defaultName: '更新日時', category: 'system' },
  { label: '作成者', type: 'created_by', defaultName: '作成者', category: 'system' },
  { label: '更新者', type: 'updated_by', defaultName: '更新者', category: 'system' },
];

export default function NewAppPage() {
  const router = useRouter();
  const [appName, setAppName] = useState('');
  const [appDescription, setAppDescription] = useState('');
  
  const [fields, setFields] = useState<Field[]>([]);
  const [openMenuIndex, setOpenMenuIndex] = useState<number | null>(null);

  // 設定ダイアログ用ステート
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editOptions, setEditOptions] = useState(''); // カンマ区切りの文字列

  // ----------------------------------------------------
  // ドラッグ＆ドロップ処理
  // ----------------------------------------------------
  const handlePaletteDragStart = (e: React.DragEvent, item: typeof PALETTE_ITEMS[0]) => {
    e.dataTransfer.setData('dragType', 'new');
    e.dataTransfer.setData('item', JSON.stringify(item));
  };

  const handleCanvasDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('dragType', 'reorder');
    e.dataTransfer.setData('fromIndex', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex?: number) => {
    e.preventDefault();
    const dragType = e.dataTransfer.getData('dragType');

    if (dragType === 'new') {
      const itemData = e.dataTransfer.getData('item');
      if (!itemData) return;
      const item = JSON.parse(itemData);

      const count = fields.length + 1;
      const newField: Field = {
        name: item.defaultName,
        code: `field_${count}`,
        field_type: item.type as any,
        options: item.defaultOptions ? [...item.defaultOptions] : undefined,
      };

      if (targetIndex !== undefined) {
        const updated = [...fields];
        updated.splice(targetIndex, 0, newField);
        setFields(updated);
      } else {
        setFields([...fields, newField]);
      }
    } else if (dragType === 'reorder') {
      const fromIndexStr = e.dataTransfer.getData('fromIndex');
      if (fromIndexStr === '') return;
      const fromIndex = parseInt(fromIndexStr, 10);
      
      if (targetIndex === undefined || fromIndex === targetIndex) return;

      const updated = [...fields];
      const [movedItem] = updated.splice(fromIndex, 1);
      updated.splice(targetIndex, 0, movedItem);
      setFields(updated);
    }
  };

  // ----------------------------------------------------
  // コンテキスト操作 (複製 / 削除 / 設定)
  // ----------------------------------------------------
  const handleDuplicate = (index: number) => {
    const target = fields[index];
    const newField: Field = {
      ...target,
      name: `${target.name}_コピー`,
      code: `${target.code}_copy_${Date.now().toString().slice(-4)}`,
      options: target.options ? [...target.options] : undefined,
    };
    const updated = [...fields];
    updated.splice(index + 1, 0, newField);
    setFields(updated);
    setOpenMenuIndex(null);
  };

  const handleDelete = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
    setOpenMenuIndex(null);
  };

  const handleOpenSetting = (index: number) => {
    const target = fields[index];
    setEditingIndex(index);
    setEditName(target.name);
    setEditCode(target.code);
    setEditOptions(target.options ? target.options.join(', ') : '');
    setOpenMenuIndex(null);
  };

  const handleSaveSetting = () => {
    if (editingIndex === null) return;
    const target = fields[editingIndex];

    const isSelectable = ['checkbox', 'radio', 'select'].includes(target.field_type);
    const parsedOptions = isSelectable
      ? editOptions.split(',').map((s) => s.trim()).filter((s) => s.length > 0)
      : undefined;

    const updated = [...fields];
    updated[editingIndex] = {
      ...updated[editingIndex],
      name: editName,
      code: editCode,
      options: parsedOptions,
    };
    setFields(updated);
    setEditingIndex(null);
  };

  // ----------------------------------------------------
  // アプリ公開
  // ----------------------------------------------------
  const handleSubmit = async () => {
    if (!appName.trim()) return alert('アプリ名を入力してください');
    if (fields.length === 0) return alert('フォームにフィールドを1つ以上配置してください');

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
        alert('アプリを公開しました！');
        router.push('/');
      } else {
        alert('作成に失敗しました');
      }
    } catch (error) {
      console.error('送信エラー', error);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f9fa] flex flex-col font-sans text-gray-800">
      
      {/* 1. kintone風ヘッダー */}
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="bg-[#70b3e2] text-white p-2 rounded font-bold">≡</div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">新しいアプリ</h1>
            <p className="text-[11px] text-gray-400">フォームの設定</p>
          </div>
        </div>

        <div className="flex gap-3">
          <Link
            href="/"
            className="px-4 py-1.5 text-xs border border-gray-300 rounded bg-white hover:bg-gray-50 text-gray-700"
          >
            作成を中止
          </Link>
          <button
            onClick={handleSubmit}
            className="px-5 py-1.5 text-xs bg-[#3498db] hover:bg-blue-600 text-white font-bold rounded shadow-2xs"
          >
            アプリを公開
          </button>
        </div>
      </header>

      {/* アプリ名設定バー */}
      <div className="bg-white border-b border-gray-200 px-6 py-2.5 flex gap-4 items-center">
        <label className="text-xs font-bold text-gray-600">アプリ名:</label>
        <input
          type="text"
          placeholder="例: 営業日報"
          value={appName}
          onChange={(e) => setAppName(e.target.value)}
          className="border border-gray-300 rounded px-2.5 py-1 text-xs w-64 text-gray-900 focus:outline-blue-500 bg-white"
        />
        <input
          type="text"
          placeholder="説明 (任意)"
          value={appDescription}
          onChange={(e) => setAppDescription(e.target.value)}
          className="border border-gray-300 rounded px-2.5 py-1 text-xs w-80 text-gray-900 focus:outline-blue-500 bg-white"
        />
      </div>

      {/* 2. メイン領域 */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* 左側：パーツパレット */}
        <div className="w-64 bg-white border-r border-gray-200 p-3 overflow-y-auto select-none">
          <div className="mb-3">
            <span className="text-[11px] font-bold text-gray-500 border-b-2 border-green-500 pb-1 inline-block">
              フォームパーツ
            </span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {PALETTE_ITEMS.map((item) => (
              <div
                key={item.type}
                draggable
                onDragStart={(e) => handlePaletteDragStart(e, item)}
                className={`p-2 border rounded cursor-grab active:cursor-grabbing text-[11px] font-medium flex items-center justify-between shadow-2xs transition ${
                  item.category === 'system'
                    ? 'bg-gray-100 border-gray-300 text-gray-500 hover:bg-gray-200'
                    : 'bg-[#fcfcfc] border-gray-300 text-gray-700 hover:bg-blue-50 hover:border-blue-400'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-gray-300 text-[10px]">⠿</span>
              </div>
            ))}
          </div>
        </div>

        {/* 右側：キャンバスエリア */}
        <div
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e)}
          className="flex-1 p-6 bg-[#f7f9fa] overflow-y-auto"
        >
          <div className="max-w-3xl mx-auto bg-white border border-gray-200 rounded p-6 min-h-[500px] shadow-2xs relative">
            
            {fields.length === 0 ? (
              <div className="h-80 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded">
                <span className="text-3xl mb-2">↙️</span>
                <p className="text-xs font-medium">ここにフィールドをドラッグアンドドロップします。</p>
              </div>
            ) : (
              <div className="space-y-4">
                {fields.map((field, index) => (
                  <div
                    key={index}
                    draggable
                    onDragStart={(e) => handleCanvasDragStart(e, index)}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, index)}
                    className={`group relative p-3 border rounded transition select-none cursor-grab active:cursor-grabbing ${
                      openMenuIndex === index
                        ? 'border-blue-400 bg-blue-50/40'
                        : 'border-transparent hover:border-blue-400 hover:bg-blue-50/30'
                    }`}
                  >
                    {/* 左側の移動ガイド線 */}
                    <div className="absolute left-1 top-1/2 -translate-y-1/2 text-blue-400 opacity-0 group-hover:opacity-100 font-bold text-xs">
                      ||
                    </div>

                    {/* フィールド表示部 */}
                    <div className="pl-3 pr-8">
                      <label className="block text-xs font-medium text-gray-700 mb-1.5">
                        {field.name}
                      </label>

                      {/* --- 各タイプごとの描画表現 --- */}
                      
                      {/* 文字列 (1行) */}
                      {field.field_type === 'text' && (
                        <input type="text" disabled className="w-56 h-7 border border-gray-300 rounded bg-white px-2 text-xs" />
                      )}

                      {/* 文字列 (複数行) */}
                      {field.field_type === 'textarea' && (
                        <textarea disabled className="w-80 h-16 border border-gray-300 rounded bg-white p-2 text-xs resize-none" />
                      )}

                      {/* 数値 */}
                      {field.field_type === 'number' && (
                        <input type="text" disabled className="w-36 h-7 border border-gray-300 rounded bg-white px-2 text-xs" />
                      )}

                      {/* 日付 */}
                      {field.field_type === 'date' && (
                        <input type="date" disabled className="w-40 h-7 border border-gray-300 rounded bg-white px-2 text-xs" />
                      )}

                      {/* 時刻 */}
                      {field.field_type === 'time' && (
                        <input type="time" disabled className="w-32 h-7 border border-gray-300 rounded bg-white px-2 text-xs" />
                      )}

                      {/* 日時 */}
                      {field.field_type === 'datetime' && (
                        <div className="flex gap-2">
                          <input type="date" disabled className="w-36 h-7 border border-gray-300 rounded bg-white px-2 text-xs" />
                          <input type="time" disabled className="w-28 h-7 border border-gray-300 rounded bg-white px-2 text-xs" />
                        </div>
                      )}

                      {/* チェックボックス */}
                      {field.field_type === 'checkbox' && (
                        <div className="flex gap-3 items-center bg-gray-50/80 border border-gray-200 px-3 py-1.5 rounded w-fit text-xs">
                          {(field.options || ['sample1', 'sample2']).map((opt, i) => (
                            <label key={i} className="flex items-center gap-1.5 text-gray-600">
                              <input type="checkbox" disabled className="rounded" /> {opt}
                            </label>
                          ))}
                        </div>
                      )}

                      {/* ラジオボタン */}
                      {field.field_type === 'radio' && (
                        <div className="flex gap-3 items-center bg-gray-50/80 border border-gray-200 px-3 py-1.5 rounded w-fit text-xs">
                          {(field.options || ['sample1', 'sample2']).map((opt, i) => (
                            <label key={i} className="flex items-center gap-1.5 text-gray-600">
                              <input type="radio" disabled name={`radio_${index}`} /> {opt}
                            </label>
                          ))}
                        </div>
                      )}

                      {/* ドロップダウン */}
                      {field.field_type === 'select' && (
                        <select disabled className="w-44 h-7 border border-gray-300 rounded bg-white px-2 text-xs text-gray-600">
                          {(field.options || ['-----', 'sample1', 'sample2']).map((opt, i) => (
                            <option key={i}>{opt}</option>
                          ))}
                        </select>
                      )}

                      {/* 添付ファイル */}
                      {field.field_type === 'file' && (
                        <div className="w-48 h-12 bg-gray-100 border border-gray-200 rounded flex items-center justify-center text-xs text-blue-500 gap-1">
                          <span>参照</span>
                          <span className="text-[10px] text-gray-400">(最大1 GB)</span>
                        </div>
                      )}

                      {/* システム型 (作成日時/更新日時/作成者/更新者) */}
                      {['created_at', 'updated_at', 'created_by', 'updated_by'].includes(field.field_type) && (
                        <div className="text-xs text-gray-400 bg-gray-100/80 border border-gray-200 px-3 py-1 rounded w-fit font-mono">
                          {field.field_type.includes('at') ? '2026-08-20 14:00 (自動計算)' : 'ユーザー名 (自動登録)'}
                        </div>
                      )}
                    </div>

                    {/* ⚙ 歯車ボタン */}
                    <div className={`absolute right-2 top-2 ${openMenuIndex === index ? 'block' : 'hidden group-hover:block'}`}>
                      <button
                        onClick={() => setOpenMenuIndex(openMenuIndex === index ? null : index)}
                        className="w-6 h-6 rounded bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center text-xs shadow-2xs"
                        title="設定"
                      >
                        ⚙
                      </button>

                      {/* ポップアップメニュー */}
                      {openMenuIndex === index && (
                        <div className="absolute right-0 mt-1 w-28 bg-white border border-gray-200 rounded shadow-md z-20 text-xs py-1">
                          <button
                            onClick={() => handleOpenSetting(index)}
                            className="w-full text-left px-3 py-1.5 hover:bg-gray-100 text-gray-700 flex items-center gap-2"
                          >
                            <span>🛠️</span> 設定
                          </button>
                          <button
                            onClick={() => handleDuplicate(index)}
                            className="w-full text-left px-3 py-1.5 hover:bg-gray-100 text-gray-700 flex items-center gap-2"
                          >
                            <span>📄</span> 複製
                          </button>
                          <button
                            onClick={() => handleDelete(index)}
                            className="w-full text-left px-3 py-1.5 hover:bg-gray-100 text-red-600 flex items-center gap-2 border-t border-gray-100"
                          >
                            <span>✕</span> 削除
                          </button>
                        </div>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

      </div>

      {/* 3. 設定ダイアログ (モーダル) */}
      {editingIndex !== null && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg w-96 p-5 border border-gray-200 space-y-4">
            <h3 className="text-sm font-bold text-gray-800 border-b pb-2">フィールド設定</h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">フィールド名</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">フィールドコード</label>
                <input
                  type="text"
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value)}
                  className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-900 bg-white font-mono"
                />
              </div>

              {/* チェックボックス / ラジオボタン / ドロップダウン の場合のみ選択肢入力項目を表示 */}
              {['checkbox', 'radio', 'select'].includes(fields[editingIndex].field_type) && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    選択肢 (カンマで区切ってください)
                  </label>
                  <input
                    type="text"
                    value={editOptions}
                    onChange={(e) => setEditOptions(e.target.value)}
                    placeholder="例: sample1, sample2, sample3"
                    className="w-full border border-gray-300 rounded px-2.5 py-1.5 text-xs text-gray-900 bg-white"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setEditingIndex(null)}
                className="px-3 py-1 text-xs border border-gray-300 rounded text-gray-600 hover:bg-gray-50"
              >
                キャンセル
              </button>
              <button
                onClick={handleSaveSetting}
                className="px-3 py-1 text-xs bg-blue-500 hover:bg-blue-600 text-white font-bold rounded"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}