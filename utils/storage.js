import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

// ── Web 回退（localStorage） ──────────────────────────────────────
const WEB_KEY = 'wilderness_notes';

function webGetAll() {
  try {
    return JSON.parse(localStorage.getItem(WEB_KEY) || '{}');
  } catch { return {}; }
}

function webSave(map) {
  localStorage.setItem(WEB_KEY, JSON.stringify(map));
}

// ── Native（expo-file-system） ────────────────────────────────────
const NOTES_DIR = Platform.OS !== 'web'
  ? FileSystem.documentDirectory + 'notes/'
  : null;

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(NOTES_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(NOTES_DIR, { intermediates: true });
  }
}

// ── 统一 API ─────────────────────────────────────────────────────

export async function saveNote(content, filename = null) {
  const name = filename || `${Date.now()}.md`;
  if (Platform.OS === 'web') {
    const map = webGetAll();
    map[name] = content;
    webSave(map);
  } else {
    await ensureDir();
    await FileSystem.writeAsStringAsync(NOTES_DIR + name, content);
  }
  return name;
}

export async function getAllNotes() {
  if (Platform.OS === 'web') {
    const map = webGetAll();
    return Object.entries(map)
      .map(([filename, content]) => ({ filename, content }))
      .sort((a, b) => b.filename.localeCompare(a.filename));
  }
  await ensureDir();
  const files = await FileSystem.readDirectoryAsync(NOTES_DIR);
  const mdFiles = files.filter(f => f.endsWith('.md'));
  const notes = await Promise.all(
    mdFiles.map(async f => {
      const content = await FileSystem.readAsStringAsync(NOTES_DIR + f);
      return { filename: f, content };
    })
  );
  return notes.sort((a, b) => b.filename.localeCompare(a.filename));
}

export async function getNote(filename) {
  if (Platform.OS === 'web') {
    return webGetAll()[filename] || '';
  }
  return await FileSystem.readAsStringAsync(NOTES_DIR + filename);
}

export async function deleteNote(filename) {
  if (Platform.OS === 'web') {
    const map = webGetAll();
    delete map[filename];
    webSave(map);
  } else {
    await FileSystem.deleteAsync(NOTES_DIR + filename);
  }
}

// 批量导入：[{ filename, content }]，返回成功数量
export async function importNotes(notes) {
  let count = 0;
  for (const { filename, content } of notes) {
    await saveNote(content, filename);
    count++;
  }
  return count;
}

// 从内容中提取标题（第一行，去掉 # 前缀）
export function extractTitle(content) {
  const firstLine = content.trim().split('\n')[0];
  return firstLine.replace(/^#+\s*/, '').trim() || '无标题';
}
