import { describe, expect, it } from 'vitest';
import { FqdnValSan } from '../../../../src/primitives/network/fqdn-valsan';

describe('FqdnValSan', () => {
	const valSan = new FqdnValSan();
	it('accepts valid FQDN', async () => {
		const result = await valSan.run('sub.example.com');
		expect(result.success).toBe(true);
	});

	it('rejects invalid FQDN', async () => {
		const result = await valSan.run('invalid_domain');
		expect(result.success).toBe(false);
	});

	it('trims whitespace in sanitize', async () => {
		const result = await valSan.run('  sub.example.com  ');
		expect(result.success).toBe(true);
		expect(result.data).toBe('sub.example.com');
	});

	it('rejects empty string', async () => {
		const result = await valSan.run('');
		expect(result.success).toBe(false);
	});

	it('rejects undefined input', async () => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const result = await valSan.run(undefined as any);
		expect(result.success).toBe(false);
	});

	it('rejects FQDN with label > 63 chars', async () => {
		const longLabel = 'a'.repeat(64) + '.example.com';
		const result = await valSan.run(longLabel);
		expect(result.success).toBe(false);
	});

	it('accepts FQDN with max 63-char label', async () => {
		const label = 'a'.repeat(63);
		const fqdn = `${label}.com`;
		const result = await valSan.run(fqdn);
		expect(result.success).toBe(true);
	});

	it('enforces the label length limit on the final label', async () => {
		const valid = await valSan.run(`host.${'a'.repeat(63)}`);
		const invalid = await valSan.run(`host.${'a'.repeat(64)}`);
		expect(valid.success).toBe(true);
		expect(invalid.success).toBe(false);
		expect(invalid.errors[0].code).toBe('fqdn');
	});

	it('rejects FQDN with total length > 255', async () => {
		const label = 'a'.repeat(63);
		const fqdn = Array(5).fill(label).join('.') + '.com';
		const result = await valSan.run(fqdn);
		expect(result.success).toBe(false);
	});

	it('accepts FQDN with hyphens in label', async () => {
		const result = await valSan.run('my-label.example.com');
		expect(result.success).toBe(true);
	});

	it('rejects FQDN with label starting with hyphen', async () => {
		const result = await valSan.run('-label.example.com');
		expect(result.success).toBe(false);
	});

	it('rejects FQDN with label ending with hyphen', async () => {
		const result = await valSan.run('label-.example.com');
		expect(result.success).toBe(false);
	});

	it('rejects non-string input', async () => {
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		const result = await valSan.run(123 as any);
		expect(result.success).toBe(false);
		expect(result.errors[0].code).toBe('string');
	});
});
