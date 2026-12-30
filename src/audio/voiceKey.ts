// セリフから安全なASCIIファイル名を作る（Node とブラウザで同一結果）
export function voiceKey(id: string): string {
  return id.toLowerCase().replace(/[^a-z0-9_-]/g, '_')
}
