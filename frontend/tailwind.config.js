/**
 * ============================================================================
 * FILE: frontend/tailwind.config.js
 * ============================================================================
 * PURPOSE:
 *   Tailwind CSS design system configuration.
 *   Defines custom theme extensions:
 *   - `gpt`: Authentic ChatGPT dark color tokens (#212121, #171717, #2f2f2f, #383838).
 *   - `clinical`: Medical cyan/sky color palette for Dr. Sarah Collins MD.
 *   - `ammi`: Warm spiced saffron/amber/rose palette for Ammi Jaan.
 *   - Keyframe animations for subtle pulses and smooth message fade-ins.
 * ============================================================================
 */

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gpt: {
          bg: '#212121',
          sidebar: '#171717',
          card: '#2f2f2f',
          input: '#2f2f2f',
          border: '#383838',
          borderHover: '#4e4e4e',
          active: '#2a2a2a',
          hover: '#202020',
          text: '#ececec',
          subtext: '#b4b4b4',
          muted: '#8e8e8e',
        },
        clinical: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          500: '#0284c7',
          600: '#0369a1',
          700: '#075985',
          800: '#0c4a6e',
          900: '#082f49',
        },
        ammi: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          rose: '#e11d48',
          emerald: '#059669',
        }
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
