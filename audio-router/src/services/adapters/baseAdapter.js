const { z } = require('zod');

/**
 * Unified response schema enforced by Zod.
 * Every adapter MUST produce output matching this shape.
 */
const UnifiedResponseSchema = z.object({
  success: z.boolean(),
  url: z.string().url().nullable().default(null),
  audio_url: z.string().url().nullable().default(null),
  generation_id: z.string().nullable().default(null),
  status: z.enum(['pending', 'processing', 'completed', 'failed']).default('pending'),
  engine: z.string(),
  timestamp: z.string(),
  data: z.record(z.unknown()).default({}),
});

/**
 * Validate and coerce raw data into the unified schema.
 * Throws on failure — adapters should call this before returning.
 */
function validate(raw) {
  const result = UnifiedResponseSchema.safeParse(raw);
  if (!result.success) {
    throw new Error(`Adapter validation failed: ${result.error.message}`);
  }
  return result.data;
}

module.exports = { UnifiedResponseSchema, validate };
