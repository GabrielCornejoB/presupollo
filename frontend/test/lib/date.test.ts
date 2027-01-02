import { addDays, dayHeading, fullDate, today } from '#lib/date.ts';
import { describe, expect, it } from 'vitest';

describe('today', () => {
    describe('GIVEN an evening on the device', () => {
        describe('WHEN asking for the day', () => {
            it('THEN returns the local date', () => {
                const now = new Date(2027, 0, 2, 23, 30);

                const date = today(now);

                expect(date).toBe('2027-01-02');
            });
        });
    });
});

describe('addDays', () => {
    describe('GIVEN the first day of a year', () => {
        describe('WHEN going one day back', () => {
            it('THEN returns the last day of the year before', () => {
                const date = '2027-01-01';

                const previous = addDays(date, -1);

                expect(previous).toBe('2026-12-31');
            });
        });
    });
});

describe('dayHeading', () => {
    describe('GIVEN the current day', () => {
        describe('WHEN naming it in Spanish', () => {
            it('THEN returns the word for today', () => {
                const date = '2027-01-02';

                const heading = dayHeading(date, '2027-01-02', 'es');

                expect(heading).toBe('Hoy');
            });
        });
    });

    describe('GIVEN an older day of the same year', () => {
        describe('WHEN naming it', () => {
            it('THEN returns the weekday and date without the year', () => {
                const date = '2026-12-19';

                const heading = dayHeading(date, '2026-12-21', 'en');

                expect(heading).toBe('Saturday, December 19');
            });
        });
    });

    describe('GIVEN a day of another year', () => {
        describe('WHEN naming it', () => {
            it('THEN includes the year', () => {
                const date = '2026-12-19';

                const heading = dayHeading(date, '2027-01-02', 'en');

                expect(heading).toBe('Saturday, December 19, 2026');
            });
        });
    });
});

describe('fullDate', () => {
    describe('GIVEN the day before the current one', () => {
        describe('WHEN writing it in full', () => {
            it('THEN says yesterday before the date', () => {
                const date = '2026-12-20';

                const text = fullDate(date, '2026-12-21', 'en');

                expect(text).toBe('Yesterday, December 20, 2026');
            });
        });
    });

    describe('GIVEN an older day', () => {
        describe('WHEN writing it in full', () => {
            it('THEN starts with the weekday', () => {
                const date = '2026-12-19';

                const text = fullDate(date, '2026-12-21', 'en');

                expect(text).toBe('Saturday, December 19, 2026');
            });
        });
    });
});
