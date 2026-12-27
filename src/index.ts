/**
 * Export the public library here.
 *
 * See docs/guides/public-exports.md for
 *  detailed conventions on naming, export patterns,
 *  and package.json configuration.
 */
export {
	ValSan,
	type ValSanOptions,
	type ValidationError,
	type ValidationResult,
	type SanitizeResult,
	type RunsLikeAValSan,
} from './valsan';

export * from './errors';

export { ComposedValSan, type ComposedValSanOptions } from './valsan-composed';

export {
	type ObjectSchema,
	type ObjectSanitizationResult,
	ObjectSanitizer,
} from './object-sanitizer';

// Primitives
export * from './primitives';

// Rules
export * from './rules';
