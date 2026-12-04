/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { OhmObservation, TitrationObservation, MeterBridgeObservation, QuizResult } from '../types';

export interface StudentProfile {
  name: string;
  rollNo: string;
  school: string;
  division: string;
  medium: string;
  avatarSeed?: string;
}

export interface UserStats {
  practicalsViewed: string[];
  quizzesCompleted: number;
  totalScore: number;
  studyStreakDays: number;
  lastActiveDate: string;
  bookmarkedPracticals: string[];
}

export interface AppStorageState {
  profile: StudentProfile;
  stats: UserStats;
  ohmsReadings: OhmObservation[];
  titrationReadings: TitrationObservation[];
  meterBridgeReadings: MeterBridgeObservation[];
  quizHistory: QuizResult[];
  notes: Record<string, string>;
  lastSyncedAt: string | null;
}

const STORAGE_KEYS = {
  PROFILE: 'scilab12_student_profile',
  STATS: 'scilab12_user_stats',
  OHMS: 'scilab12_ohms_readings',
  TITRATION: 'scilab12_titration_readings',
  METER_BRIDGE: 'scilab12_meterbridge_readings',
  QUIZ_HISTORY: 'scilab12_quiz_history',
  NOTES: 'scilab12_student_notes',
  LEGACY_NAME: 'scilab12_student_name',
  LEGACY_ROLL: 'scilab12_student_roll',
  LEGACY_SCHOOL: 'scilab12_school_name',
  SYNC_TIMESTAMP: 'scilab12_last_synced_at',
};

type SupportedLang = 'gu' | 'en' | 'hi';

const DEFAULT_PROFILES: Record<SupportedLang, StudentProfile> = {
  gu: {
    name: 'વિદ્યાર્થી',
    rollNo: '12-A-01',
    school: 'સાયન્સ હાયર સેકન્ડરી સ્કૂલ',
    division: 'A',
    medium: 'ગુજરાતી',
  },
  en: {
    name: 'Student',
    rollNo: '12-A-01',
    school: 'Class 12 Science High School',
    division: 'A',
    medium: 'English',
  },
  hi: {
    name: 'विद्यार्थी',
    rollNo: '12-A-01',
    school: 'कक्षा 12 विज्ञान उच्चतर माध्यमिक विद्यालय',
    division: 'A',
    medium: 'हिन्दी',
  },
};

const DEFAULT_PROFILE: StudentProfile = DEFAULT_PROFILES.gu;

function getSavedLangSafe(): SupportedLang {
  try {
    const l = localStorage.getItem('scilab12_app_language');
    if (l === 'en' || l === 'hi' || l === 'gu') return l;
  } catch {
    // ignore
  }
  return 'gu';
}

const KNOWN_DEFAULT_NAMES = new Set(['વિદ્યાર્થી', 'Student', 'विद्यार्थी']);
const KNOWN_DEFAULT_SCHOOLS = new Set([
  'GSEB હાયર સેકન્ડરી સ્કૂલ',
  'સાયન્સ હાયર સેકન્ડરી સ્કૂલ',
  'Class 12 Science High School',
  'कक्षा 12 विज्ञान उच्चतर माध्यमिक विद्यालय',
]);
const KNOWN_DEFAULT_MEDIA = new Set(['ગુજરાતી', 'English', 'हिन्दी']);

const DEFAULT_STATS: UserStats = {
  practicalsViewed: ['ohms_law'],
  quizzesCompleted: 0,
  totalScore: 0,
  studyStreakDays: 1,
  lastActiveDate: new Date().toISOString().split('T')[0],
  bookmarkedPracticals: ['ohms_law', 'titration_acid_base'],
};

/**
 * Universal Storage Service with Supabase / Firebase readiness
 */
class StorageService {
  private isCloudConnected: boolean = false;
  private listeners: Array<() => void> = [];

  constructor() {
    this.initStreak();
  }

  // Subscribe to storage changes
  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l());
  }

  private initStreak() {
    try {
      const stats = this.getStats();
      const today = new Date().toISOString().split('T')[0];
      if (stats.lastActiveDate !== today) {
        const lastDate = new Date(stats.lastActiveDate);
        const currentDate = new Date(today);
        const diffTime = Math.abs(currentDate.getTime() - lastDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
          stats.studyStreakDays += 1;
        } else if (diffDays > 1) {
          stats.studyStreakDays = 1;
        }
        stats.lastActiveDate = today;
        this.saveStats(stats);
      }
    } catch (e) {
      console.warn('Could not initialize study streak:', e);
    }
  }

  // Profile Methods
  public getProfile(lang?: SupportedLang): StudentProfile {
    const activeLang = lang || getSavedLangSafe();
    const langDefault = DEFAULT_PROFILES[activeLang] || DEFAULT_PROFILE;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (raw) {
        const parsed: StudentProfile = JSON.parse(raw);
        return {
          ...parsed,
          name: KNOWN_DEFAULT_NAMES.has(parsed.name) ? langDefault.name : parsed.name,
          school: KNOWN_DEFAULT_SCHOOLS.has(parsed.school) ? langDefault.school : parsed.school,
          medium: KNOWN_DEFAULT_MEDIA.has(parsed.medium) ? langDefault.medium : parsed.medium,
        };
      }

      // Fallback to legacy keys
      const legacyName = localStorage.getItem(STORAGE_KEYS.LEGACY_NAME);
      const legacyRoll = localStorage.getItem(STORAGE_KEYS.LEGACY_ROLL);
      const legacySchool = localStorage.getItem(STORAGE_KEYS.LEGACY_SCHOOL);

      if (legacyName || legacyRoll || legacySchool) {
        return {
          name: legacyName && !KNOWN_DEFAULT_NAMES.has(legacyName) ? legacyName : langDefault.name,
          rollNo: legacyRoll || langDefault.rollNo,
          school: legacySchool && !KNOWN_DEFAULT_SCHOOLS.has(legacySchool) ? legacySchool : langDefault.school,
          division: 'A',
          medium: langDefault.medium,
        };
      }
    } catch {
      // ignore
    }
    return langDefault;
  }

  public saveProfile(profile: Partial<StudentProfile>): StudentProfile {
    const current = this.getProfile();
    const updated: StudentProfile = { ...current, ...profile };
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(updated));
      localStorage.setItem(STORAGE_KEYS.LEGACY_NAME, updated.name);
      localStorage.setItem(STORAGE_KEYS.LEGACY_ROLL, updated.rollNo);
      localStorage.setItem(STORAGE_KEYS.LEGACY_SCHOOL, updated.school);
      this.updateSyncTimestamp();
      this.notify();
    } catch (e) {
      console.error('Failed to save student profile:', e);
    }
    return updated;
  }

  // Stats & Bookmarks
  public getStats(): UserStats {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.STATS);
      if (raw) return JSON.parse(raw);
    } catch {}
    return DEFAULT_STATS;
  }

  public saveStats(stats: UserStats): void {
    try {
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(stats));
      this.notify();
    } catch (e) {
      console.error('Failed to save stats:', e);
    }
  }

  public recordPracticalView(practicalId: string): void {
    const stats = this.getStats();
    if (!stats.practicalsViewed.includes(practicalId)) {
      stats.practicalsViewed.push(practicalId);
      this.saveStats(stats);
    }
  }

  public toggleBookmark(practicalId: string): boolean {
    const stats = this.getStats();
    const index = stats.bookmarkedPracticals.indexOf(practicalId);
    let isBookmarked = false;
    if (index >= 0) {
      stats.bookmarkedPracticals.splice(index, 1);
      isBookmarked = false;
    } else {
      stats.bookmarkedPracticals.push(practicalId);
      isBookmarked = true;
    }
    this.saveStats(stats);
    return isBookmarked;
  }

  public isBookmarked(practicalId: string): boolean {
    const stats = this.getStats();
    return stats.bookmarkedPracticals.includes(practicalId);
  }

  // Quiz History
  public getQuizHistory(): QuizResult[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.QUIZ_HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public saveQuizResult(result: QuizResult): void {
    try {
      const history = this.getQuizHistory();
      const updated = [result, ...history];
      localStorage.setItem(STORAGE_KEYS.QUIZ_HISTORY, JSON.stringify(updated));

      // Update aggregate stats
      const stats = this.getStats();
      stats.quizzesCompleted += 1;
      stats.totalScore += result.score;
      this.saveStats(stats);
      this.updateSyncTimestamp();
      this.notify();
    } catch (e) {
      console.error('Failed to save quiz result:', e);
    }
  }

  // Ohm's Law Observations
  public getOhmsReadings(): OhmObservation[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.OHMS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public saveOhmsReadings(readings: OhmObservation[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.OHMS, JSON.stringify(readings));
      this.updateSyncTimestamp();
      this.notify();
    } catch (e) {
      console.error('Failed to save ohms readings:', e);
    }
  }

  // Titration Observations
  public getTitrationReadings(): TitrationObservation[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TITRATION);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public saveTitrationReadings(readings: TitrationObservation[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TITRATION, JSON.stringify(readings));
      this.updateSyncTimestamp();
      this.notify();
    } catch (e) {
      console.error('Failed to save titration readings:', e);
    }
  }

  // Meter Bridge Observations
  public getMeterBridgeReadings(): MeterBridgeObservation[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.METER_BRIDGE);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  public saveMeterBridgeReadings(readings: MeterBridgeObservation[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.METER_BRIDGE, JSON.stringify(readings));
      this.updateSyncTimestamp();
      this.notify();
    } catch (e) {
      console.error('Failed to save meter bridge readings:', e);
    }
  }

  // Notes
  public getNotes(): Record<string, string> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NOTES);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  public saveNote(practicalId: string, noteText: string): void {
    try {
      const notes = this.getNotes();
      notes[practicalId] = noteText;
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(notes));
      this.updateSyncTimestamp();
      this.notify();
    } catch (e) {
      console.error('Failed to save note:', e);
    }
  }

  // Export / Import Full Application State
  public exportFullState(): string {
    const fullState: AppStorageState = {
      profile: this.getProfile(),
      stats: this.getStats(),
      ohmsReadings: this.getOhmsReadings(),
      titrationReadings: this.getTitrationReadings(),
      meterBridgeReadings: this.getMeterBridgeReadings(),
      quizHistory: this.getQuizHistory(),
      notes: this.getNotes(),
      lastSyncedAt: this.getLastSyncedAt(),
    };
    return JSON.stringify(fullState, null, 2);
  }

  public importFullState(jsonString: string): boolean {
    try {
      const parsed: Partial<AppStorageState> = JSON.parse(jsonString);
      if (parsed.profile) this.saveProfile(parsed.profile);
      if (parsed.stats) this.saveStats(parsed.stats);
      if (parsed.ohmsReadings) this.saveOhmsReadings(parsed.ohmsReadings);
      if (parsed.titrationReadings) this.saveTitrationReadings(parsed.titrationReadings);
      if (parsed.meterBridgeReadings) this.saveMeterBridgeReadings(parsed.meterBridgeReadings);
      if (parsed.quizHistory) {
        localStorage.setItem(STORAGE_KEYS.QUIZ_HISTORY, JSON.stringify(parsed.quizHistory));
      }
      if (parsed.notes) {
        localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(parsed.notes));
      }
      this.updateSyncTimestamp();
      this.notify();
      return true;
    } catch (e) {
      console.error('Failed to import state:', e);
      return false;
    }
  }

  public clearAllData(): void {
    try {
      Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    } catch {}
    this.notify();
  }

  private updateSyncTimestamp() {
    try {
      const now = new Date().toISOString();
      localStorage.setItem(STORAGE_KEYS.SYNC_TIMESTAMP, now);
    } catch {}
  }

  public getLastSyncedAt(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEYS.SYNC_TIMESTAMP);
    } catch {
      return null;
    }
  }

  public isCloudReady(): boolean {
    return this.isCloudConnected;
  }
}

export const appStorage = new StorageService();
