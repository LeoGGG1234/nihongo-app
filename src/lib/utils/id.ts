/**
 * Simple unique ID generator.
 * Avoids crypto.randomUUID() for broader compatibility.
 */

export function v4(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function shortId(): string {
  return Math.random().toString(36).slice(2, 10);
}
