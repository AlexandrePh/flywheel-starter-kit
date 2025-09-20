import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'kanban': {
          'prospecting': '#94a3b8',
          'qualification': '#60a5fa',
          'proposal': '#fbbf24',
          'negotiation': '#fb923c',
          'closed': '#34d399',
        }
      },
    },
  },
  plugins: [],
}
export default config