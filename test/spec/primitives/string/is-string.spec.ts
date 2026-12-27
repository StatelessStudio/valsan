import { describe, expect, it } from 'vitest';
import { isString } from '../../../../src/';

describe('isString', () => {
	it('should return true for string literals', () => {
		expect(isString('hello')).toBe(true);
		expect(isString('')).toBe(true);
		expect(isString(String('test'))).toBe(true);
	});

	it('should return true for String objects', () => {
		expect(isString(new String('hello'))).toBe(false);
	});

	it('should return false for numbers', () => {
		expect(isString(123)).toBe(false);
		expect(isString(NaN)).toBe(false);
		expect(isString(Infinity)).toBe(false);
	});

	it('should return false for booleans', () => {
		expect(isString(true)).toBe(false);
		expect(isString(false)).toBe(false);
	});

	it('should return false for null and undefined', () => {
		expect(isString(null)).toBe(false);
		expect(isString(undefined)).toBe(false);
	});

	it('should return false for objects and arrays', () => {
		expect(isString({})).toBe(false);
		expect(isString([])).toBe(false);
		expect(isString({ a: 1 })).toBe(false);
	});

	it('should return false for functions', () => {
		expect(isString(() => {})).toBe(false);
		expect(isString(function () {})).toBe(false);
	});

	it('should return false for symbols and bigints', () => {
		expect(isString(Symbol('sym'))).toBe(false);
		expect(isString(BigInt(10))).toBe(false);
	});
});
