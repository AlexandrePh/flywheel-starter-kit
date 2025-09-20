# How to Use This Template

## Quick Start

1. **Copy the template:**
   ```bash
   cp -r template-project EXP-2024-XXX-your-project-name
   cd EXP-2024-XXX-your-project-name
   ```

2. **Update the README.md:**
   - Replace all `[PLACEHOLDERS]` with actual values
   - Assign a unique Exploration ID (e.g., EXP-2024-001)
   - Set your name as owner
   - Define the target metric

3. **Fill out the problem brief:**
   - Edit `notes/problem-brief.md`
   - Start with problem statement and hypothesis
   - Other sections can be filled progressively

4. **Start exploring:**
   - Use `notebooks/` for data analysis
   - Document findings in `notes/`
   - Build PoCs in `spikes/`

## ID Assignment Rules

### Exploration IDs
Format: `EXP-YYYY-NNN` (e.g., EXP-2024-001)
- Assigned when project moves from broad exploration to goal-driven
- Stays with the project through all phases

### Experiment IDs
Format: `EXP-YYYY-NNN-A` (append letter to exploration ID)
- A, B, C for different experiment variants
- Links back to parent exploration

### Feature IDs
Format: `FEAT-YYYY-NNN`
- Assigned when moving to production
- Cross-referenced with experiment IDs in registry

## Phase Transitions

### Moving from Exploration → PoC
1. Complete the "Explore → PoC" checklist in README
2. Create your first spike in `spikes/poc-v1/`
3. Update project status to "🧪 PoC"

### Moving from PoC → Experiment
1. Complete the "PoC → Experiment" checklist
2. Fill out `notes/experiment-plan.md`
3. If standalone: Deploy to Vercel/similar
4. If in-product: Coordinate with product team
5. Update status to "📊 Experiment"

### Moving to Production
1. Results documented in `logs/` or production analytics
2. Decision made and documented
3. Code moves to `/product/features/[feature-id]-[name]/`
4. Update registry files

## Best Practices

### For AI Agents
- Keep files small and focused
- Use clear, descriptive names
- Include type definitions (TypeScript/Zod)
- Add instrumentation comments

### For Documentation
- Write problem statements before solutions
- Include success criteria upfront
- Document decisions and trade-offs
- Keep experiment results for future reference

### For Code
- PoCs can be messy - focus on learning
- Experiments need basic quality (logging, errors)
- Production requires full standards

## Common Pitfalls to Avoid

1. **Don't skip the hypothesis** - You need to know what you're testing
2. **Don't write to production without approval** - Check the writes policy
3. **Don't forget logging** - Add experiment IDs to all events
4. **Don't over-engineer PoCs** - Save polish for production
5. **Don't lose lineage** - Keep IDs consistent across phases

## Resources

- [Main SDLC Document](/SDLC.md)
- [Registry Files](/registry/)
- [Shared Schemas](/schemas/)
- [Agent Configurations](/tools/agents/)