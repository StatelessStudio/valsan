import { describe, expect, it } from 'vitest';
import {
	AlphaValidator,
	AlphanumericValidator,
	ArrayValSan,
	BearerTokenValSan,
	ComposedValSan,
	DecimalValidator,
	EmailValidator,
	EnumValidator,
	FqdnValSan,
	HexColorValSan,
	IntegerValidator,
	IpAddressValSan,
	Iso8601TimestampValSan,
	JsonValSan,
	LengthValidator,
	LowercaseSanitizer,
	MaxLengthValidator,
	MaxValidator,
	MacAddressValSan,
	MinLengthValidator,
	MinValidator,
	ObjectValSan,
	PatternValidator,
	PortNumberValSan,
	RangeValidator,
	SemverValSan,
	SlugValSan,
	StringToBooleanValSan,
	StringToDateValSan,
	StringToNumberValSan,
	TrimSanitizer,
	UppercaseSanitizer,
	UrlValSan,
	UuidValSan,
	ValSan,
	ValidationResult,
} from '../../../src';
import { TestValSan } from './test-implementations';

class EmptyMetadataValSan extends ValSan<string, string> {
	override rules() {
		return {
			custom: {
				code: 'custom',
				user: {
					helperText: '',
					errorMessage: 'Invalid value',
				},
			},
		};
	}

	protected override async validate(): Promise<ValidationResult> {
		return this.pass();
	}

	protected override async sanitize(input: string): Promise<string> {
		return input;
	}
}

describe('ValSan metadata', () => {
	it('provides optional metadata overrides and preserves Valsan defaults', () => {
		const defaults = new MacAddressValSan();
		expect(defaults.getTitle()).toBe('MAC Address');
		expect(defaults.getDescription()).toContain('colon-separated');

		const customized = new MacAddressValSan({
			title: 'Wireless adapter',
			description: 'The MAC address of the Wi-Fi NIC',
		});
		expect(customized.getTitle()).toBe('Wireless adapter');
		expect(customized.getDescription()).toBe(
			'The MAC address of the Wi-Fi NIC'
		);
		expect(new TestValSan().getTitle()).toBe('TestValSan');
		expect(new TestValSan().getDescription()).toBeUndefined();
	});

	it('preserves metadata overrides when copying', () => {
		const original = new MacAddressValSan();
		const copy = original.copy({
			title: 'Network interface address',
			description: 'The MAC address of the Wi-Fi NIC',
		});

		expect(copy.getTitle()).toBe('Network interface address');
		expect(copy.getDescription()).toBe('The MAC address of the Wi-Fi NIC');
		expect(original.getTitle()).toBe('MAC Address');
	});

	it('overrides built-in examples without changing their defaults', () => {
		const original = new MacAddressValSan();
		const customized = new MacAddressValSan({ example: 'custom MAC' });

		expect(original.example).toBe('00:1A:2B:3C:4D:5E');
		expect(original.getExample()).toBe(original.example);
		expect(customized.getExample()).toBe('custom MAC');
	});

	it('preserves, replaces, and clears copied examples independently', () => {
		const original = new EmailValidator({
			example: 'initial@example.com',
		});
		const preserved = original.copy({ isOptional: true });
		const replaced = preserved.copy({ example: 'new@example.com' });
		const cleared = replaced.copy({ example: '' });
		const copiedDefault = new EmailValidator().copy({ isOptional: true });

		expect(preserved.getExample()).toBe('initial@example.com');
		expect(replaced.getExample()).toBe('new@example.com');
		expect(cleared.getExample()).toBe('');
		expect(original.getExample()).toBe('initial@example.com');
		expect(copiedDefault.getExample()).toBe('test@example.com');
		expect(new EmailValidator({ example: '' }).getExample()).toBe('');
	});

	it('supports examples on array, object, and composed Valsans', () => {
		const schema = new TestValSan();
		const object = new ObjectValSan({
			schema: { value: schema },
			example: 'object',
		});
		const array = new ArrayValSan({ schema, example: 'array' });
		const composed = new ComposedValSan([schema], { example: 'composed' });

		for (const [valSan, example] of [
			[object, 'object'],
			[array, 'array'],
			[composed, 'composed'],
		] as const) {
			expect(valSan.getExample()).toBe(example);
			expect(valSan.copy({ isOptional: true }).getExample()).toBe(example);
			expect(valSan.copy({ example: 'replacement' }).getExample()).toBe(
				'replacement'
			);
			expect(valSan.getExample()).toBe(example);
		}

		expect(new ComposedValSan([schema]).getExample()).toBeUndefined();
	});

	it('exposes option overrides for custom example fields', () => {
		class CustomExampleValSan extends TestValSan {
			protected override example = 'custom default';
		}

		const original = new CustomExampleValSan();
		const copy = original.copy({ example: 'custom override' });

		expect(original.getExample()).toBe('custom default');
		expect(copy.getExample()).toBe('custom override');
		expect(new CustomExampleValSan({ example: 'option' }).getExample()).toBe(
			'option'
		);
	});

	it('supports examples of any type (string, number, boolean, object, array)', () => {
		// String example
		const stringExample = new TestValSan({ example: 'hello' });
		expect(stringExample.getExample()).toBe('hello');

		// Number example
		const numberExample = new TestValSan({ example: 42 });
		expect(numberExample.getExample()).toBe(42);

		// Boolean example
		const boolExample = new TestValSan({ example: true });
		expect(boolExample.getExample()).toBe(true);

		// Object example
		const objExample = new TestValSan({ example: { id: 1, name: 'test' } });
		expect(objExample.getExample()).toEqual({ id: 1, name: 'test' });

		// Array example
		const arrayExample = new TestValSan({
			example: ['a', 'b', 'c'],
		});
		expect(arrayExample.getExample()).toEqual(['a', 'b', 'c']);

		// Null example
		const nullExample = new TestValSan({ example: null });
		expect(nullExample.getExample()).toBe(null);
	});

	it('combines explicit descriptions with rule helper text', () => {
		const valSan = new MinValidator({
			min: 4,
			description: 'An item count.',
		});

		expect(valSan.getDescription()).toBe('An item count.');
		expect(valSan.getValidationDescription()).toBe(
			'An item count.\nNumber\nMinimum value: 4'
		);
	});

	it('includes helper text from every composed step', () => {
		const valSan = new ComposedValSan(
			[
				new MinLengthValidator({ minLength: 4 }),
				new MaxLengthValidator({ maxLength: 12 }),
			],
			{ description: "The person's preferred nickname" }
		);

		expect(valSan.getValidationDescription()).toEqual(
			"The person's preferred nickname\n" +
				'Minimum length: 4\n' +
				'Maximum length: 12'
		);
	});

	it('uses the merged rules for composed validation descriptions', () => {
		const composed = new ComposedValSan([
			new MinLengthValidator({ minLength: 4 }),
			new MinLengthValidator({ minLength: 8 }),
		]);

		expect(composed.getValidationDescription()).toBe(
			'A value that satisfies each configured Valsan ' +
				'step in sequence.\n' +
				'Minimum length: 4'
		);
	});

	it('uses overridden rules for composed validation descriptions', () => {
		class CustomComposedValSan extends ComposedValSan<string, string> {
			override rules() {
				return {
					custom: {
						code: 'custom',
						user: {
							helperText: 'A customized composed value',
							errorMessage: 'Invalid customized value',
						},
					},
				};
			}
		}

		const composed = new CustomComposedValSan([
			new MinLengthValidator({ minLength: 4 }),
		]);

		expect(composed.getValidationDescription()).toBe(
			'A value that satisfies each configured Valsan ' +
				'step in sequence.\n' +
				'A customized composed value'
		);
	});

	it('excludes generic type helper text from validation descriptions', () => {
		const valSan = new MinLengthValidator({ minLength: 4 });

		expect(valSan.getValidationDescription()).toBe(
			'A string at least as long as the configured minimum length.\n' +
				'Minimum length: 4'
		);
	});

	it('returns undefined without description or useful helper text', () => {
		expect(
			new EmptyMetadataValSan().getValidationDescription()
		).toBeUndefined();
	});

	it('includes distinct user and developer helper text', () => {
		const description = new FqdnValSan().getValidationDescription();

		expect(description).toContain('Full domain name');
		expect(description).toContain('Fully Qualified Domain Name (FQDN)');
	});

	it('supports metadata on Object, Array, and Composed Valsans', () => {
		const options = {
			title: 'Container',
			description: 'A documented container',
		};
		const object = new ObjectValSan({
			schema: { value: new TestValSan() },
			...options,
		});
		const array = new ArrayValSan({
			schema: new TestValSan(),
			...options,
		});
		const composed = new ComposedValSan([new TestValSan()], options);

		for (const valSan of [object, array, composed]) {
			expect(valSan.getTitle()).toBe('Container');
			expect(valSan.getDescription()).toBe('A documented container');
		}
	});

	it('provides titles and descriptions for every built-in Valsan', () => {
		const schema = new TestValSan();
		const valsans = [
			new AlphaValidator(),
			new AlphanumericValidator(),
			new ArrayValSan({ schema }),
			new BearerTokenValSan(),
			new ComposedValSan([schema]),
			new DecimalValidator(),
			new EmailValidator(),
			new EnumValidator({ allowedValues: ['one', 'two'] }),
			new FqdnValSan(),
			new HexColorValSan(),
			new IntegerValidator(),
			new IpAddressValSan(),
			new Iso8601TimestampValSan(),
			new JsonValSan(),
			new LengthValidator(),
			new LowercaseSanitizer(),
			new MacAddressValSan(),
			new MaxLengthValidator({ maxLength: 10 }),
			new MaxValidator({ max: 10 }),
			new MinLengthValidator(),
			new MinValidator({ min: 0 }),
			new ObjectValSan({ schema: { value: schema } }),
			new PatternValidator({ pattern: /^value$/ }),
			new PortNumberValSan(),
			new RangeValidator({ min: 0, max: 10 }),
			new SemverValSan(),
			new SlugValSan(),
			new StringToBooleanValSan(),
			new StringToDateValSan(),
			new StringToNumberValSan(),
			new TrimSanitizer(),
			new UppercaseSanitizer(),
			new UrlValSan(),
			new UuidValSan(),
		];

		for (const valSan of valsans) {
			expect(valSan.getTitle(), valSan.constructor.name).toBeTruthy();
			expect(valSan.getDescription(), valSan.constructor.name).toBeTruthy();
		}
	});
});
