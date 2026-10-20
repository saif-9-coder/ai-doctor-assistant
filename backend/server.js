/**
 * ============================================================================
 * FILE: backend/server.js
 * ============================================================================
 * PURPOSE:
 *   Core Express.js web server for the "Personal Doctor Assistant" application.
 *   Provides clean REST API endpoints for the React frontend, routing requests
 *   through modular prompt configurations and the dedicated AWS Bedrock service.
 *
 * ARCHITECTURE OVERVIEW:
 *   - backend/prompts/clinicalPrompt.js -> Dr. Sarah Collins, MD (Clinical Physician)
 *   - backend/prompts/ammiPrompt.js     -> Ammi Jaan (Desi Mother & Gharelu Totkay)
 *   - backend/prompts/directPrompt.js   -> Amazon Nova (Direct Foundation Model)
 *   - backend/prompts/personas.js       -> Persona registry, metadata, & helpers
 *   - backend/services/bedrockService.js-> Pure live AWS Bedrock SDK client (no mock/dummy)
 *   - backend/server.js                 -> HTTP REST API server (Express)
 *
 * REST API ENDPOINTS:
 *   - GET  /api/health   -> Verifies server status, AWS region, and Bedrock model ID
 *   - GET  /api/personas -> Returns persona cards and avatars for the frontend UI
 *   - POST /api/chat     -> Handles chat consultations via live AWS Bedrock
 * ============================================================================
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import {
  callBedrockModel,
  hasConfiguredCredentials,
  AWS_REGION,
  BEDROCK_MODEL_ID,
} from './services/bedrockService.js';
import {
  PERSONA_CONFIGS,
  getPersona,
  getPersonasMetadata,
} from './prompts/personas.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// -------------------------------------------------------------
// ROUTES
// -------------------------------------------------------------

/**
 * Health & System Status Endpoint
 * Verifies backend connectivity, active Bedrock model, and AWS IAM credential status.
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Personal Doctor Assistant API',
    modelId: BEDROCK_MODEL_ID,
    awsRegion: AWS_REGION,
    hasAwsCredentials: hasConfiguredCredentials(),
    timestamp: new Date().toISOString(),
  });
});

/**
 * Personas Metadata Endpoint
 * Returns persona list for UI selection dropdowns and cards.
 */
app.get('/api/personas', (req, res) => {
  res.json({
    personas: getPersonasMetadata(),
  });
});

/**
 * Main Chat Endpoint
 * Receives patient message and chat history, routes to AWS Bedrock,
 * and returns genuine model response. (All dummy simulation code removed).
 */
app.post('/api/chat', async (req, res) => {
  try {
    const { message, persona = 'clinical', history = [] } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Field "message" is required and cannot be empty.',
      });
    }

    // Validate persona ID (defaults to 'clinical' if unrecognized)
    const selectedPersona = PERSONA_CONFIGS[persona] ? persona : 'clinical';

    console.log(`📩 [Server] Received inquiry for [${selectedPersona}]: "${message.slice(0, 80)}..."`);

    // Call live Bedrock model (throws real error on failure, strictly no dummy data)
    const result = await callBedrockModel(selectedPersona, message.trim(), history);

    return res.json({
      success: true,
      persona: selectedPersona,
      reply: result.text,
      modelUsed: result.modelUsed,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('❌ [Server] Error handling /api/chat:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Internal server error while invoking AWS Bedrock.',
    });
  }
});

// Start listening
app.listen(PORT, () => {
  console.log(`
=====================================================================
🩺 Personal Doctor Assistant Backend is LIVE!
📍 Port: ${PORT}
🌐 AWS Region: ${AWS_REGION}
🤖 Bedrock Model: ${BEDROCK_MODEL_ID}
🔑 AWS Credentials: ${hasConfiguredCredentials() ? 'Configured (100% Live AWS Bedrock)' : 'Missing'}
📁 Architecture: Modular Services & Separate System Prompts
=====================================================================
  `);
});
