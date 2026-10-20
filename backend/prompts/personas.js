/**
 * ============================================================================
 * FILE: backend/prompts/personas.js
 * ============================================================================
 * PURPOSE:
 *   Central registry and metadata mapping for all application personas:
 *   1. clinical -> Dr. Sarah Collins, MD (Clinical Physician Mode)
 *   2. ammi     -> Ammi Jaan (Desi Mother & Gharelu Totkay Mode)
 *   3. direct   -> Amazon Nova Direct Mode (Raw Foundation Model Mode)
 *
 * EXPORTS:
 *   - PERSONA_CONFIGS: Full configuration dictionary including prompts & UI metadata
 *   - getPersona(personaId): Safe getter falling back to 'clinical'
 *   - getPersonasMetadata(): Returns safe list of personas for frontend UI dropdowns
 * ============================================================================
 */

import { clinicalPrompt } from './clinicalPrompt.js';
import { ammiPrompt } from './ammiPrompt.js';
import { directPrompt, getDirectPrompt } from './directPrompt.js';

export const PERSONA_CONFIGS = {
  clinical: {
    id: 'clinical',
    name: 'Dr. Sarah Collins, MD',
    title: 'Clinical Physician & Evidence-Based Medical AI',
    tagline: 'Professional, objective, structured, and clinically rigorous guidance',
    accentColor: '#0284c7',
    badge: 'Clinical MD Mode',
    avatar: '👨‍⚕️',
    systemPrompt: clinicalPrompt,
  },

  ammi: {
    id: 'ammi',
    name: 'Ammi Jaan (Home Doctor)',
    title: 'Desi Mother & Gold Medalist in Gharelu Totkay',
    tagline: 'Hilarious roasting first, infinite motherly care, and authentic herbal totkay',
    accentColor: '#d97706',
    badge: 'Desi Ammi Mode',
    avatar: '🧕',
    systemPrompt: ammiPrompt,
  },

  direct: {
    id: 'direct',
    name: 'Amazon Nova (Direct Mode)',
    title: 'AWS Bedrock Foundation Model',
    tagline: 'Direct, intelligent AI responses without persona roleplay or medical fiction',
    accentColor: '#10b981',
    badge: 'Direct Nova Mode',
    avatar: '⚡',
    systemPrompt: directPrompt,
  },
};

/**
 * Retrieve a persona config by ID, falling back to 'clinical' if invalid.
 * @param {string} personaId
 * @returns {object}
 */
export function getPersona(personaId) {
  if (personaId && PERSONA_CONFIGS[personaId]) {
    return PERSONA_CONFIGS[personaId];
  }
  return PERSONA_CONFIGS.clinical;
}

/**
 * Return UI-safe metadata array for the frontend persona picker.
 * @returns {Array<object>}
 */
export function getPersonasMetadata() {
  return Object.values(PERSONA_CONFIGS).map((p) => ({
    id: p.id,
    name: p.name,
    title: p.title,
    tagline: p.tagline,
    accentColor: p.accentColor,
    badge: p.badge,
    avatar: p.avatar,
  }));
}

