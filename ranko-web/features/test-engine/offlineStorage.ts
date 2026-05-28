import { set, get, del } from 'idb-keyval';
import { ClientAnswer } from './testEngineSchema';

export async function saveAnswersOffline(sessionId: string, answers: Record<string, number | null>) {
  try {
    await set(`ranko_test_${sessionId}_answers`, answers);
  } catch (e) {
    console.error("IndexedDB save failed", e);
  }
}

export async function getOfflineAnswers(sessionId: string): Promise<Record<string, number | null> | undefined> {
  try {
    return await get(`ranko_test_${sessionId}_answers`);
  } catch (e) {
    console.error("IndexedDB get failed", e);
    return undefined;
  }
}

export async function clearOfflineAnswers(sessionId: string) {
  try {
    await del(`ranko_test_${sessionId}_answers`);
  } catch (e) {
    console.error("IndexedDB delete failed", e);
  }
}
