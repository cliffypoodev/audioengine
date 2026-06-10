const { Router } = require('express');
const { z } = require('zod');
const EngineService = require('../services/EngineService');
const { listEngines } = require('../config/engines');
const logger = require('../utils/logger');

const router = Router();

// --- Validation schemas ---

const GenerateSchema = z.object({
  prompt: z.string().min(1, 'prompt is required and must not be empty').max(2000),
  style: z.string().max(500).optional().default(''),
  engine_id: z.string().min(1, 'engine_id is required'),
  mode: z.enum(['local', 'remote']).optional().default('local'),
});

// --- Routes ---

/**
 * POST /api/v1/generate
 * Accepts a prompt, style, engine_id, and mode. Routes the request
 * to the appropriate local/remote audio engine via the EngineService
 * director, which normalizes all responses through the Adapter Pattern.
 */
router.post('/generate', async (req, res) => {
  const startTime = Date.now();

  // Validate request body with Zod
  const validationResult = GenerateSchema.safeParse(req.body);
  if (!validationResult.success) {
    const details = validationResult.error.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    logger.warn(`Validation failed: ${JSON.stringify(details)}`);
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request body.',
        details,
      },
    });
  }

  const { prompt, style, engine_id: engineId, mode } = validationResult.data;

  // Validate engine_id exists in registry
  const availableEngines = listEngines();
  if (!availableEngines.includes(engineId)) {
    logger.warn(`Unknown engine_id: "${engineId}". Available: ${availableEngines.join(', ')}`);
    return res.status(400).json({
      success: false,
      error: {
        code: 'UNKNOWN_ENGINE',
        message: `Unknown engine_id: "${engineId}".`,
        available_engines: availableEngines,
      },
    });
  }

  logger.info(`[generate] prompt="${prompt.slice(0, 60)}..." engine=${engineId} mode=${mode}`);

  try {
    // EngineService handles proxying + adapter normalization
    const result = await EngineService.callEngine(engineId, prompt, style, mode);

    logger.info(`[generate] Completed in ${Date.now() - startTime}ms`);
    return res.json({
      ...result,
      meta: {
        elapsed_ms: Date.now() - startTime,
      },
    });
  } catch (error) {
    logger.error(`[generate] Failed after ${Date.now() - startTime}ms: ${error.message}`);
    return res.status(502).json({
      success: false,
      error: {
        code: 'PROXY_ERROR',
        message: `Failed to proxy request to engine "${engineId}".`,
        details: error.message,
      },
    });
  }
});

/**
 * GET /api/v1/engines
 * Returns a list of all registered audio engines.
 */
router.get('/engines', (_req, res) => {
  const engines = listEngines().map((id) => ({
    id,
    name: require('../config/engines').ENGINES[id].name,
    available: true,
  }));
  res.json({ success: true, engines });
});

/**
 * GET /api/v1/health
 * Simple health check endpoint.
 */
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
