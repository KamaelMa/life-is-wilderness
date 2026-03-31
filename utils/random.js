// 纯随机，后续可替换为按比例权重抽取
export function pickRandom(notes) {
  if (!notes || notes.length === 0) return null;
  const idx = Math.floor(Math.random() * notes.length);
  return notes[idx];
}
