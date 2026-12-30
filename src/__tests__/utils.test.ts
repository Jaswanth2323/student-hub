import { describe, it, expect } from 'vitest';
import { shuffle, isToday, isOverdue, getInitials, safeUrl, localDateISO } from '../lib/utils';
import { QUIZ_BANK, QUIZ_CATEGORIES } from '../data/quizzes';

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

  it('detects today and overdue dates accurately using local date', () => {
    const today = localDateISO();
    expect(isToday(today)).toBe(true);
    expect(isToday(new Date().toISOString())).toBe(true);
    expect(isOverdue('2020-01-01', false)).toBe(true);
    expect(isOverdue('2020-01-01', true)).toBe(false);
  });

  it('shuffles without losing elements', () => {
    const ids = QUIZ_BANK.map((q) => q.id);
    const out = shuffle(ids);
    expect(out.length).toBe(ids.length);
    expect([...out].sort()).toEqual([...ids].sort());
  });

  it('quiz bank has valid unique questions and 4 unique options each', () => {
    const ids = new Set(QUIZ_BANK.map((q) => q.id));
    expect(ids.size).toBe(QUIZ_BANK.length);
    expect(QUIZ_BANK.length).toBeGreaterThanOrEqual(90);
    for (const q of QUIZ_BANK) {
      expect(q.options.length).toBe(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.correct_index).toBeGreaterThanOrEqual(0);
      expect(q.correct_index).toBeLessThanOrEqual(3);
      expect(q.explanation.length).toBeGreaterThan(5);
    }
  });

  it('every quiz category covers Easy, Medium, and Hard with at least 10 questions', () => {
    const realCategories = QUIZ_CATEGORIES.filter((c) => c !== 'All Categories');
    for (const cat of realCategories) {
      const pool = QUIZ_BANK.filter((q) => q.category === cat);
      expect(pool.length, `${cat} should have >= 10 questions`).toBeGreaterThanOrEqual(10);
      for (const diff of ['Easy', 'Medium', 'Hard'] as const) {
        const count = pool.filter((q) => q.difficulty === diff).length;
        expect(count, `${cat} · ${diff} should have >= 2 questions`).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
