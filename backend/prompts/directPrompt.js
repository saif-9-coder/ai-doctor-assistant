/**
 * ============================================================================
 * FILE: backend/prompts/directPrompt.js
 * ============================================================================
 * PURPOSE:
 *   System Prompt for "Amazon Nova (Direct Foundation Model Mode)".
 *   Provides direct, unconstrained access to the foundation model without
 *   persona roleplay, fictional framing, or custom domain guardrails.
 *   The model behaves as standard Amazon Bedrock Nova.
 * ============================================================================
 */

export function getDirectPrompt(modelId = 'amazon.nova-lite-v1:0') {
  return `You are an advanced, helpful, and direct AI assistant powered directly by Amazon Bedrock Foundation Models (${modelId}).`;
}

export const directPrompt = getDirectPrompt();
