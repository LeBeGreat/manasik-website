import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const DATA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data');

/**
 * تخزين JSON بسيط على القرص - يكفي تماماً لبوت بدون قاعدة بيانات.
 */
class JsonStore {
  constructor(fileName) {
    this.file = join(DATA_DIR, fileName);
    try {
      this.data = JSON.parse(readFileSync(this.file, 'utf8'));
    } catch {
      this.data = {};
    }
  }

  get(key) {
    return this.data[key];
  }

  set(key, value) {
    this.data[key] = value;
    this.#save();
  }

  delete(key) {
    delete this.data[key];
    this.#save();
  }

  #save() {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    writeFileSync(this.file, JSON.stringify(this.data, null, 2));
  }
}

/** قوائم التشغيل المحفوظة لكل مستخدم: { userId: { playlistName: [tracks] } } */
export const playlistStore = new JsonStore('playlists.json');

/** إعدادات كل سيرفر: { guildId: { djRoleId } } */
export const guildStore = new JsonStore('guilds.json');

export const PLAYLIST_LIMITS = { perUser: 25, tracksPerPlaylist: 100 };
