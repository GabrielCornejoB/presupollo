import { caretAfter, formatAmount, groupDigits, toDigits } from '#lib/amount.ts';
import { describe, expect, it } from 'vitest';

describe('toDigits', () => {
    describe('GIVEN text with separators, letters and leading zeros', () => {
        describe('WHEN keeping its digits', () => {
            it('THEN returns the pesos typed', () => {
                const text = '0$1.86a,400';

                const digits = toDigits(text);

                expect(digits).toBe('186400');
            });
        });
    });

    describe('GIVEN more digits than an amount can hold', () => {
        describe('WHEN keeping its digits', () => {
            it('THEN drops the extra ones', () => {
                const text = '12345678901234';

                const digits = toDigits(text);

                expect(digits).toBe('1234567890123');
            });
        });
    });
});

describe('groupDigits', () => {
    describe('GIVEN no digits', () => {
        describe('WHEN grouping them', () => {
            it('THEN returns an empty text', () => {
                const digits = '';

                const grouped = groupDigits(digits, 'en');

                expect(grouped).toBe('');
            });
        });
    });
});

describe('formatAmount', () => {
    describe('GIVEN the app is in English', () => {
        describe('WHEN formatting an amount', () => {
            it('THEN shows whole pesos with commas', () => {
                const amountMinor = 18640000;

                const text = formatAmount(amountMinor, 'en');

                expect(text).toBe('$186,400');
            });
        });
    });

    describe('GIVEN the app is in Spanish', () => {
        describe('WHEN formatting a four digit amount', () => {
            it('THEN separates the thousands with a dot', () => {
                const amountMinor = 720000;

                const text = formatAmount(amountMinor, 'es');

                expect(text).toBe('$7.200');
            });
        });
    });
});

describe('caretAfter', () => {
    describe('GIVEN a grouped amount', () => {
        describe('WHEN placing the caret after some digits', () => {
            it('THEN skips the separators before them', () => {
                const grouped = '1,864,000';

                const position = caretAfter(grouped, 2);

                expect(position).toBe(3);
            });
        });
    });
});
