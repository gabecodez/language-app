import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { progressKey, requestLocal } from './local-progress.js';

export const isNative = Capacitor.isNativePlatform();
// Vite's static mode serves relative assets on Pages and in the native app. The regular web build uses the Node API.
const useLocalProgress = isNative || import.meta.env.MODE === 'static';
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const storage = isNative ? {
  get: async () => (await Preferences.get({ key: progressKey })).value,
  set: (value) => Preferences.set({ key: progressKey, value }),
} : {
  get: () => localStorage.getItem(progressKey),
  set: (value) => localStorage.setItem(progressKey, value),
};

let pending = Promise.resolve();

export async function request(route, body) {
  if (useLocalProgress) {
    const run = () => requestLocal(storage, timeZone, route, body);
    // Serialize reads and writes across tabs with Web Locks, or within the current app session as a fallback.
    if (!isNative && navigator.locks) return navigator.locks.request(progressKey, run);
    const next = pending.then(run);
    pending = next.catch(() => {});
    return next;
  }

  const response = await fetch('/api/' + route, {
    method: body ? 'POST' : 'GET',
    headers: { 'X-Trail-Timezone': timeZone, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export async function speakOnDevice(text, lang) {
  await TextToSpeech.speak({ text, lang, rate: 0.85, category: 'playback' });
}

export function stopSpeech() {
  if (isNative) TextToSpeech.stop().catch(() => {});
  else window.speechSynthesis?.cancel();
}
