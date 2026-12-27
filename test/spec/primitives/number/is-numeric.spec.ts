import { describe, expect, it } from 'vitest';
import { isNumeric } from '../../../../src/';

describe('isNumeric', () => {
	it('should return true for numbers', () => {
		expect(isNumeric(0)).toBe(true);
		expect(isNumeric(123)).toBe(true);
		expect(isNumeric(-456)).toBe(true);
		expect(isNumeric(NaN)).toBe(false);
		expect(isNumeric(Infinity)).toBe(false);
	});

	it('should return true for numeric strings', () => {
		expect(isNumeric('123'), '123').toBe(true);
		expect(isNumeric('-456'), '-456').toBe(true);
		expect(isNumeric('0'), '0').toBe(true);
		expect(isNumeric('1.23'), '1.23').toBe(true);
		expect(isNumeric('NaN'), 'NaN').toBe(false);
		expect(isNumeric('Infinity'), 'Infinity').toBe(false);
		expect(isNumeric(''), 'empty string').toBe(false);
		expect(isNumeric('   '), 'whitespace').toBe(false);
		expect(isNumeric('9007199254740993')).toBe(false);
		expect(isNumeric('1.00000000000000001')).toBe(false);
	});

	it('should return true for bigint values', () => {
		expect(isNumeric(BigInt(123))).toBe(true);
		expect(isNumeric(BigInt(-456))).toBe(true);
		expect(isNumeric(0n)).toBe(true);
	});

	it('should return false for non-numeric types', () => {
		expect(isNumeric(true)).toBe(false);
		expect(isNumeric(false)).toBe(false);
		expect(isNumeric(null)).toBe(false);
		expect(isNumeric(undefined)).toBe(false);
		expect(isNumeric({})).toBe(false);
		expect(isNumeric([])).toBe(false);
		expect(isNumeric(() => 123)).toBe(false);
		expect(isNumeric(Symbol('123'))).toBe(false);
	});
});
