import { describe, it, expect, vi, afterEach } from 'vitest';
import { formatDateDDMMYYYY, timeAgo } from './dateUtils';

describe('dateUtils', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  describe('formatDateDDMMYYYY', () => {
    it('formats a Date object with zero-padded DD/MM/YYYY', () => {
      const date = new Date(2026, 2, 5, 14, 30); // 5 March 2026
      expect(formatDateDDMMYYYY(date)).toBe('05/03/2026');
    });

    it('formats double-digit day and month correctly', () => {
      const date = new Date(2026, 10, 28, 12, 0); // 28 November 2026
      expect(formatDateDDMMYYYY(date)).toBe('28/11/2026');
    });

    it('formats UTC ISO strings in local DD/MM/YYYY format', () => {
      const date = new Date(2026, 0, 9, 12, 0); // 9 January 2026 local noon
      expect(formatDateDDMMYYYY(date.toISOString())).toBe('09/01/2026');
    });

    it('returns empty string for falsy input', () => {
      expect(formatDateDDMMYYYY('')).toBe('');
      expect(formatDateDDMMYYYY(null)).toBe('');
      expect(formatDateDDMMYYYY(undefined)).toBe('');
    });
  });

  describe('timeAgo', () => {
    it('returns relative strings for dates less than 7 days ago', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-12-10T12:00:00Z'));

      expect(timeAgo('2026-12-10T11:59:30Z')).toBe('just now');
      expect(timeAgo('2026-12-10T11:45:00Z')).toBe('15m ago');
      expect(timeAgo('2026-12-10T09:00:00Z')).toBe('3h ago');
      expect(timeAgo('2026-12-08T12:00:00Z')).toBe('2d ago');
    });

    it('returns DD/MM/YYYY format for dates 7 or more days ago', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 11, 10, 12, 0, 0)); // 10 Dec 2026

      const oldDate = new Date(2026, 10, 5, 12, 0, 0); // 5 Nov 2026
      expect(timeAgo(oldDate.toISOString())).toBe('05/11/2026');
    });
  });
});
