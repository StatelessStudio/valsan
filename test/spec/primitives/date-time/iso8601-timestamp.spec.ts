import { describe, expect, it } from 'vitest';
import { Iso8601TimestampValSan } from '../../../../src/primitives';

describe('Iso8601TimestampValSan', () => {
	const valSan = new Iso8601TimestampValSan();

	it('should validate a correct ISO 8601 timestamp', async () => {
		const result = await valSan.run('2025-11-09T12:34:56Z');
		expect(result.success).toBe(true);
		expect(result.data).toBeInstanceOf(Date);
		expect(result.data?.toISOString()).toBe('2025-11-09T12:34:56.000Z');
	});

	it('supports ISO 8601 with milliseconds', async () => {
		const iso = '2025-11-09T12:34:56.789Z';
		const result = await valSan.run(iso);
		expect(result.success).toBe(true);
		expect(result.data).toBeInstanceOf(Date);
		expect(result.data?.toISOString()).toBe(iso);
	});

	it('accepts 1-3 fractional second digits', async () => {
		for (const [input, expected] of [
			['2025-11-09T12:34:56.7Z', '2025-11-09T12:34:56.700Z'],
			['2025-11-09T12:34:56.78Z', '2025-11-09T12:34:56.780Z'],
		]) {
			const result = await valSan.run(input);
			expect(result.success, input).toBe(true);
			if (result.success) {
				expect(result.data.toISOString()).toBe(expected);
			}
		}
	});

	it('accepts timestamps without seconds', async () => {
		for (const [input, expected] of [
			['2025-11-09T12:34Z', '2025-11-09T12:34:00.000Z'],
			['2025-11-09T12:34+05:30', '2025-11-09T07:04:00.000Z'],
		]) {
			const result = await valSan.run(input);
			expect(result.success, input).toBe(true);

			if (result.success) {
				expect(result.data.toISOString()).toBe(expected);
			}
		}
	});

	it('should fail for an invalid ISO 8601 timestamp', async () => {
		const result = await valSan.run('not-a-timestamp');
		expect(result.success).toBe(false);
		expect(result.errors[0].code).toBe('iso8601');
	});

	it('should fail for undefined input', async () => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const result = await valSan.run(undefined as any);
		expect(result.success).toBe(false);
		expect(result.errors[0].code).toBe('required');
	});

	it('should sanitize a Date to Date', async () => {
		const date = new Date('2025-11-09T12:34:56Z');
		const result = await valSan.run(date);
		expect(result.success).toBe(true);
		expect(result.data).toBeInstanceOf(Date);
		expect(result.data?.toISOString()).toBe(date.toISOString());
	});

	it('should pass through a valid ISO 8601 string', async () => {
		const iso = '2025-11-09T12:34:56Z';
		const result = await valSan.run(iso);
		expect(result.success).toBe(true);
		expect(result.data).toBeInstanceOf(Date);
		expect(result.data?.toISOString()).toBe('2025-11-09T12:34:56.000Z');
	});

	it('should fail for an invalid string', async () => {
		const result = await valSan.run('not-a-timestamp');
		expect(result.success).toBe(false);
		expect(result.errors[0].code).toBe('iso8601');
	});

	it('rejects impossible calendar dates and times', async () => {
		for (const timestamp of [
			'2025-02-30T12:34:56Z',
			'2025-13-01T12:34:56Z',
			'2025-11-09T99:34:56Z',
			'2025-11-09T12:99Z',
			'2025-11-09T24:00Z',
			'2025-11-09T12:34+24:00',
			'2025-11-09T12:34:56.1234Z',
		]) {
			const result = await valSan.run(timestamp);
			expect(result.success, timestamp).toBe(false);
		}
	});

	it('trims valid ISO timestamps before validating', async () => {
		const result = await valSan.run(' 2025-11-09T12:34:56Z ');
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.toISOString()).toBe('2025-11-09T12:34:56.000Z');
		}
	});

	it('should reject invalid Date objects', async () => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const result = await valSan.run(2 as any);
		expect(result.success).toBe(false);
		expect(result.errors[0].code).toBe('string_or_date');
	});
});
