import { describe, expect, it } from 'vitest';
import * as index from '../../src';

describe('ValSan', () => {
	it('should export the ValSan class', () => {
		expect(index.ValSan).toBeDefined();
	});
});
