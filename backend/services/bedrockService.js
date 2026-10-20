/**
 * ============================================================================
 * FILE: backend/services/bedrockService.js
 * ============================================================================
 * PURPOSE:
 *   Dedicated AWS Bedrock service layer. Handles AWS client initialization,
 *   credential verification, message history formatting, and live execution
 *   of Bedrock Foundation Models via the official AWS SDK v3 Bedrock Runtime Client.
 *
 * IMPORTANT NOTE:
 *   All dummy / simulated responses have been completely removed per project
 *   specifications. This service strictly invokes live AWS Bedrock foundation
 *   models (e.g., Amazon Nova Lite, Amazon Titan) and returns genuine model responses.
 *
 * METHODS:
 *   - hasConfiguredCredentials(): Validates presence of active IAM credentials.
 *   - callBedrockModel(personaId, userMessage, conversationHistory):
 *     Formats multi-turn messages and executes ConverseCommand on AWS Bedrock.
 * ============================================================================
 */

import {
  BedrockRuntimeClient,
  ConverseCommand,
  InvokeModelCommand,
} from '@aws-sdk/client-bedrock-runtime';
import dotenv from 'dotenv';
import { getPersona } from '../prompts/personas.js';

dotenv.config();

// AWS & Model Configuration from environment
export const AWS_REGION = process.env.AWS_REGION || 'us-east-1';
export const AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID || '';
export const AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY || '';
export const AWS_SESSION_TOKEN = process.env.AWS_SESSION_TOKEN || '';
export const BEDROCK_MODEL_ID = process.env.BEDROCK_MODEL_ID || 'amazon.nova-lite-v1:0';

/**
 * Validates whether real, non-placeholder IAM credentials are provided.
 * @returns {boolean}
 */
export function hasConfiguredCredentials() {
  if (!AWS_ACCESS_KEY_ID || !AWS_SECRET_ACCESS_KEY) return false;
  if (
    AWS_ACCESS_KEY_ID.includes('your_aws') ||
    AWS_SECRET_ACCESS_KEY.includes('your_aws') ||
    AWS_ACCESS_KEY_ID.length < 16
  ) {
    return false;
  }
  return true;
}

// Initialize the AWS Bedrock Runtime Client
const clientConfig = { region: AWS_REGION };
if (hasConfiguredCredentials()) {
  clientConfig.credentials = {
    accessKeyId: AWS_ACCESS_KEY_ID,
    secretAccessKey: AWS_SECRET_ACCESS_KEY,
    ...(AWS_SESSION_TOKEN ? { sessionToken: AWS_SESSION_TOKEN } : {}),
  };
}

export const bedrockClient = new BedrockRuntimeClient(clientConfig);

/**
 * Invokes AWS Bedrock Foundation Model using the official Converse API.
 * Strictly calls live Bedrock without any simulated or mock fallbacks.
 *
 * @param {string} personaId - The persona key ('clinical', 'ammi', 'direct')
 * @param {string} userMessage - The patient's prompt or health inquiry
 * @param {Array<object>} conversationHistory - Prior conversation turns [{role: 'user'|'assistant', content: string}]
 * @returns {Promise<{text: string, modelUsed: string}>}
 */
export async function callBedrockModel(personaId, userMessage, conversationHistory = []) {
  if (!hasConfiguredCredentials()) {
    throw new Error(
      'AWS credentials are missing or invalid in backend/.env. Real Bedrock calls require valid AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.'
    );
  }

  const personaConfig = getPersona(personaId);
  const systemPrompt = personaConfig.systemPrompt;

  // Build converse messages array from conversation history
  const messages = [];

  // Add recent context (up to last 6 messages) for conversational continuity
  if (Array.isArray(conversationHistory) && conversationHistory.length > 0) {
    const recent = conversationHistory.slice(-6);
    for (const msg of recent) {
      if (msg.role === 'user' || msg.role === 'assistant') {
        messages.push({
          role: msg.role,
          content: [{ text: String(msg.content || '') }],
        });
      }
    }
  }

  // Append current user message
  messages.push({
    role: 'user',
    content: [{ text: userMessage }],
  });

  // Determine temperature according to persona requirement
  let temperature = 0.5;
  if (personaId === 'clinical') {
    temperature = 0.3; // Low temperature for clinical rigor and precision
  } else if (personaId === 'ammi') {
    temperature = 0.7; // Expressive and creative for Desi Ammi roasting and totkay
  } else if (personaId === 'direct') {
    temperature = 0.6; // Balanced for direct foundation model assistance
  }

  const converseParams = {
    modelId: BEDROCK_MODEL_ID,
    system: [{ text: systemPrompt }],
    messages: messages,
    inferenceConfig: {
      maxTokens: 1024,
      temperature: temperature,
      topP: 0.9,
    },
  };

  console.log(`🚀 [BedrockService] Invoking live AWS Bedrock (${BEDROCK_MODEL_ID}, Region: ${AWS_REGION}) for persona [${personaId}]...`);

  try {
    const command = new ConverseCommand(converseParams);
    const response = await bedrockClient.send(command);

    if (
      response.output &&
      response.output.message &&
      response.output.message.content &&
      response.output.message.content.length > 0
    ) {
      const generatedText = response.output.message.content[0].text;
      return {
        text: generatedText,
        modelUsed: BEDROCK_MODEL_ID,
      };
    }

    throw new Error('Bedrock ConverseCommand returned an empty message payload.');
  } catch (converseErr) {
    console.error(`❌ [BedrockService] Converse API error: ${converseErr.name} - ${converseErr.message}`);

    // If model is Titan and Converse is unsupported, attempt InvokeModel
    if (BEDROCK_MODEL_ID.includes('titan')) {
      console.log(`🔄 [BedrockService] Attempting Titan InvokeModel fallback for: ${BEDROCK_MODEL_ID}`);
      const titanPayload = {
        inputText: `${systemPrompt}\n\nUser: ${userMessage}\nAssistant:`,
        textGenerationConfig: {
          maxTokenCount: 1024,
          temperature: temperature,
          topP: 0.9,
        },
      };

      const invokeCommand = new InvokeModelCommand({
        modelId: BEDROCK_MODEL_ID,
        contentType: 'application/json',
        accept: 'application/json',
        body: JSON.stringify(titanPayload),
      });

      const titanRes = await bedrockClient.send(invokeCommand);
      const decoded = JSON.parse(new TextDecoder().decode(titanRes.body));
      if (decoded.results && decoded.results[0] && decoded.results[0].outputText) {
        return {
          text: decoded.results[0].outputText.trim(),
          modelUsed: BEDROCK_MODEL_ID,
        };
      }
    }

    // Re-throw the real AWS error directly — strictly no dummy responses!
    throw converseErr;
  }
}

