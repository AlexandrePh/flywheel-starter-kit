# Spikes & PoCs

This directory contains proof-of-concept code and technical spikes.

## Structure
```
spikes/
  poc-v1/           # First iteration
  poc-v2/           # Refined version
  standalone-exp/   # Standalone experiment code
```

## Guidelines

### For PoCs (Vibe Code)
- Fast and dirty is OK
- Focus on proving feasibility
- No production integrations
- Can be throwaway code

### For Standalone Experiments
- Must include basic logging
- Should be deployable (e.g., Vercel)
- Include feature flags/gates
- Document deployment process

## Deployment Options

### Local Development
```bash
cd spikes/[poc-name]
pnpm install
pnpm run dev
```

### Vercel Preview
```bash
vercel --prod false
```

### Data Access Rules
- ✅ Read from production (with proper auth)
- ❌ Write to production (requires approval)
- ✅ Use mock/sandbox data
- ✅ Local storage/state

## Current Spikes

| Name | Status | Description | Link |
|------|--------|-------------|------|
| [poc-v1] | 🚧 Active | [Description] | [local/preview URL] |