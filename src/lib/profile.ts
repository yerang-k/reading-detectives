/** 탐정 코드명 · 모둠 (실명 대신 가명 사용 권장) */
const KEY = 'reading_detectives_profile_v1';

export interface DetectiveProfile {
  codename: string;
  team: string;
}

export function loadProfile(): DetectiveProfile {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return { codename: String(p.codename ?? ''), team: String(p.team ?? '') };
    }
  } catch {
    // ignore
  }
  return { codename: '', team: '' };
}

export function saveProfile(p: DetectiveProfile) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // ignore
  }
}

export function profileLabel(p: DetectiveProfile): string {
  return [p.team.trim(), p.codename.trim()].filter(Boolean).join(' ');
}
