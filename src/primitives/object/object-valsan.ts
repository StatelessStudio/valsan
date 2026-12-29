import {
	ValSan,
	ValSanOptions,
	SanitizeResult,
	ValidationError,
	RunsLikeAValSan,
} from '../../valsan';
import { ValSanTypes } from '../../types/types';

export type ObjectSchema = Record<string, RunsLikeAValSan<unknown, unknown>>;

export interface ObjectValSanOptions extends ValSanOptions {
	/**
	 * Schema defining the structure of the nested object.
	 */
	schema: ObjectSchema;

	/**
	 * Allow additional properties not defined in the schema.
	 * @default false
	 */
	allowAdditionalProperties?: boolean;

	/**
	 * Strip additional properties instead of rejecting them.
	 * Takes precedence over allowAdditionalProperties.
	 * @default false
	 */
	stripAdditionalProperties?: boolean;
}

/**
 * Validates and sanitizes nested objects.
 *
 * @example
 * ```typescript
 * const addressSchema = new ObjectValSan({
 *   schema: {
 *     street: new TrimSanitizer(),
 *     city: new TrimSanitizer(),
 *     zipCode: new PatternValidator({ pattern: /^\d{5}$/ })
 *   }
 * });
 *
 * const userSchema = new ObjectValSan({
 *   schema: {
 *     name: new TrimSanitizer(),
 *     email: new EmailValidator(),
 *     address: addressSchema // Nested object
 *   }
 * });
 * ```
 */
export class ObjectValSan extends ValSan<
	Record<string, unknown>,
	Record<string, unknown>
> {
	override type: ValSanTypes = 'object';
	override title = 'Object';
	override description =
		'An object whose configured properties each satisfy their schema.';

	public get schema(): ObjectSchema {
		return (this.options as ObjectValSanOptions).schema;
	}

	constructor(options: ObjectValSanOptions) {
		super(options);
	}

	public override getExample(): unknown {
		const example = super.getExample();
		if (example !== undefined) {
			return example;
		}

		const entries = Object.entries(this.schema);
		if (entries.length === 0) {
			return {};
		}

		const examples: [string, unknown][] = [];

		for (const [key, validator] of entries) {
			const options = validator.options;
			const isUndefinable =
				options.isUndefinable ?? options.isOptional ?? false;
			if (isUndefinable) {
				continue;
			}

			const childExample = validator.getExample();
			if (childExample === undefined) {
				return undefined;
			}

			examples.push([key, childExample]);
		}

		return examples.length > 0 ? Object.fromEntries(examples) : undefined;
	}

	public override rules() {
		return {
			object: {
				code: 'object',
				user: {
					helperText: 'Must be a valid object',
					errorMessage: 'Value must be a valid object',
				},
			},
		};
	}

	public override async run(
		input: Record<string, unknown> | null | undefined
	): Promise<SanitizeResult<Record<string, unknown>>> {
		const options = this.options as ObjectValSanOptions;
		if (input === undefined || input === null) {
			return this.checkRequired(input);
		}

		if (typeof input !== 'object' || input === null || Array.isArray(input)) {
			return {
				success: false,
				errors: [
					{
						code: 'object',
						message: 'Value must be a valid object',
					},
				],
			};
		}

		const errors: ValidationError[] = [];
		const schema = options.schema;
		const stripAdditionalProperties = options.stripAdditionalProperties;
		const output = Object.create(Object.getPrototypeOf(input)) as Record<
			string,
			unknown
		>;

		for (const key of Object.keys(input)) {
			if (stripAdditionalProperties && !Object.hasOwn(schema, key)) {
				continue;
			}

			Object.defineProperty(output, key, {
				configurable: true,
				enumerable: true,
				value: input[key],
				writable: true,
			});
		}

		for (const key of Object.keys(schema)) {
			const validator = schema[key];
			const value = input[key];
			const result = await validator.run(value);

			if (result.success) {
				Object.defineProperty(output, key, {
					configurable: true,
					enumerable: true,
					value: result.data,
					writable: true,
				});
			}
			else {
				errors.push(
					...result.errors.map((err: ValidationError) =>
						this.validationError(err, key)
					)
				);
			}
		}

		if (!options.allowAdditionalProperties && !stripAdditionalProperties) {
			for (const key of Object.keys(output)) {
				if (!Object.hasOwn(schema, key)) {
					errors.push({
						field: key,
						path: [key],
						code: 'unexpected_field',
						message: 'Unexpected field',
					});
				}
			}
		}

		if (errors.length > 0) {
			return {
				success: false,
				errors,
			};
		}

		return {
			success: true,
			data: output,
			errors: [],
		};
	}

	/**
	 * Unused - validation is handled in run()
	 */
	protected override async validate() {
		return this.pass();
	}

	/**
	 * Unused - sanitization is handled in run()
	 */
	protected override async sanitize(): Promise<Record<string, unknown>> {
		return {};
	}
}
