import { describe, it, expect } from 'vitest';
import { shuffle, isToday, isOverdue, getInitials, safeUrl } from '../lib/utils';
import { QUIZ_BANK } from '../data/quizzes';

describe('Student Hub utilities', () => {
  it('computes initials correctly', () => {
    expect(getInitials('Aarav Sharma')).toBe('AS');
    expect(getInitials('Priya')).toBe('PR');
    expect(getInitials('')).toBe('SH');
  });

  it('allows only http/https safe URLs', () => {
    expect(safeUrl('https://upsc.gov.in/')).toBe('https://upsc.gov.in/');
    expect(safeUrl('javascript:alert(1)')).toBe('#');
    expect(safeUrl('not-a-url')).toBe('#');
  });

  it('detects today and overdue dates accurately', () => {
    const today = new Date().toISOString().slice(0, 10);
    expect(isToday(today)).toBe(true);
    expect(isOverdue('2020-01-01', false)).toBe(true);
    expect(isOverdue('2020-01-01', true)).toBe(false);
  });

  it('shuffles without losing elements', () => {
    const ids = QUIZ_BANK.map((q) => q.id);
    const out = shuffle(ids);
    expect(out.length).toBe(ids.length);
    expect([...out].sort()).toEqual([...ids].sort());
  });

  it('quiz bank has valid unique questions and 4 options each', () => {
    const ids = new Set(QUIZ_BANK.map((q) => q.id));
    expect(ids.size).toBe(QUIZ_BANK.length);
    expect(QUIZ_BANK.length).toBeGreaterThanOrEqual(40);
    for (const q of QUIZ_BANK) {
      expect(q.options.length).toBe(4);
      expect(q.correct_index).toBeGreaterThanOrEqual(0);
      expect(q.correct_index).toBeLessThanOrEqual(3);
      expect(q.explanation.length).toBeGreaterThan(5);
    }
  });
});
