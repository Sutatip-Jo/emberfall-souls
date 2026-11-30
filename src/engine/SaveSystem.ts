import { SaveData } from './types';

const STORAGE_KEY = 'emberfall_souls_save_v1';

interface ElectronBridge {
  isDesktop: boolean;
  readSave: () => Promise<SaveData | null>;
  writeSave: (data: SaveData) => Promise<boolean>;
}

function getDesktopBridge(): ElectronBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { emberfallPC?: ElectronBridge }).emberfallPC;
}

export function createDefaultSave(): SaveData {
  return {
    version: 1,
    souls: 0,
    level: 1,
    attributes: {
      vitality: 10,
      endurance: 10,
      strength: 10,
      intelligence: 10,
    },
    lastBonfireId: 'outskirts_shrine',
    unlockedBonfires: ['outskirts_shrine'],
    defeatedBosses: [],
    droppedSouls: null,
    playTimeSeconds: 0,
  };
}

export async function loadSaveData(): Promise<SaveData> {
  const bridge = getDesktopBridge();
  if (bridge?.isDesktop) {
    const fileSave = await bridge.readSave();
    if (fileSave && fileSave.version === 1) return fileSave;
  }

  if (typeof localStorage !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SaveData;
        if (parsed && parsed.version === 1) return parsed;
      }
    } catch {
      // Fallback to fresh save
    }
  }

  return createDefaultSave();
}

export async function persistSaveData(data: SaveData): Promise<void> {
  const bridge = getDesktopBridge();
  if (bridge?.isDesktop) {
    await bridge.writeSave(data);
  }

  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }
}

export async function resetSaveData(): Promise<SaveData> {
  const fresh = createDefaultSave();
  await persistSaveData(fresh);
  return fresh;
}
