import { describe, it, expect } from 'vitest';
import { convertArabicNumerals, sanitizeDecimalInput } from './numberUtils';

describe('numberUtils', () => {
  describe('convertArabicNumerals', () => {
    it('converts all Eastern Arabic digits ٠١٢٣٤٥٦٧٨٩ to 0123456789', () => {
      expect(convertArabicNumerals('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
    });

    it('converts Extended Arabic-Indic digits ۰۱۲۳۴۵۶۷۸۹ to 0123456789', () => {
      expect(convertArabicNumerals('۰۱۲۳۴۵۶۷۸۹')).toBe('0123456789');
    });

    it('converts Arabic decimal separator ٫ to dot', () => {
      expect(convertArabicNumerals('١٢٫٥٠')).toBe('12.50');
    });

    it('returns empty string for null or undefined', () => {
      expect(convertArabicNumerals(null)).toBe('');
      expect(convertArabicNumerals(undefined)).toBe('');
    });
  });

  describe('sanitizeDecimalInput', () => {
    it('converts Arabic numerals and keeps standard digits', () => {
      expect(sanitizeDecimalInput('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
      expect(sanitizeDecimalInput('1234567890')).toBe('1234567890');
      expect(sanitizeDecimalInput('1٢3٤.5٦')).toBe('1234.56');
    });

    it('strips non-numeric characters including letters and negative signs', () => {
      expect(sanitizeDecimalInput('abc١٢.٥٠def')).toBe('12.50');
      expect(sanitizeDecimalInput('-٢٥')).toBe('25');
      expect(sanitizeDecimalInput('hello')).toBe('');
    });

    it('preserves at most one decimal point', () => {
      expect(sanitizeDecimalInput('١٢.٣٤.٥٦')).toBe('12.3456');
      expect(sanitizeDecimalInput('١٢٫٣٫٤')).toBe('12.34');
      expect(sanitizeDecimalInput('.٥')).toBe('.5');
    });
  });
});
