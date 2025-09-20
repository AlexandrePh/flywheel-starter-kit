# Installation Instructions

## Prerequisites
- Node.js 18+
- pnpm (preferred) or npm

## Setup

1. **Install dependencies:**
   ```bash
   pnpm install
   # or
   npm install
   ```

2. **Run development server:**
   ```bash
   pnpm run dev
   # or
   npm run dev
   ```

3. **Access the application:**
   Open http://localhost:3000 in your browser

## Troubleshooting

If dependencies fail to install:

1. Clear cache:
   ```bash
   pnpm store prune
   rm -rf node_modules
   rm pnpm-lock.yaml
   ```

2. Install with npm instead:
   ```bash
   npm install
   npm run dev
   ```

## Project Structure

```
poc-v1/
├── app/              # Next.js app directory
│   ├── layout.tsx   # Root layout
│   ├── page.tsx     # Main page
│   └── globals.css  # Global styles
├── components/       # React components
│   ├── KanbanBoard.tsx    # Main board container
│   ├── KanbanColumn.tsx   # Column component
│   ├── DealCard.tsx       # Individual card
│   └── SearchBar.tsx      # Search and filter
├── lib/             # Utilities and data
│   ├── types.ts     # TypeScript types
│   ├── store.ts     # Zustand state management
│   └── mock-data.ts # Sample data generator
└── package.json     # Dependencies
```

## Features to Test

1. **Drag and Drop**: Move cards between columns
2. **Search**: Type in search bar to filter deals
3. **Duplicate Detection**: Click "Detectar Duplicatas" button
4. **Filter by Salesperson**: Use dropdown to filter
5. **Visual Indicators**:
   - Red border = high priority
   - Yellow border = medium priority
   - Gray border = low priority
   - Red highlight = possible duplicate

## Next Steps

After testing this PoC:
1. Gather feedback from 3-5 salespeople
2. Measure time to find specific deals
3. Count duplicate creation instances
4. Document improvement suggestions
5. Decide on progression to experiment phase