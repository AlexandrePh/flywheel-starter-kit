# Project: [PROJECT_NAME]

**Project ID:** [EXPLORATION_ID] (e.g., EXP-2024-001)
**Status:** 🔍 Exploring | 🧪 PoC | 📊 Experiment | ✅ Complete
**Owner:** [Your Name]
**Created:** [Date]
**Target Metric:** [Key metric to move]

## Problem Statement
[1-2 paragraphs describing the problem worth solving]

## Hypothesis
[Clear hypothesis about what will happen if we build this]

## Success Criteria
- [ ] [Specific measurable outcome 1]
- [ ] [Specific measurable outcome 2]
- [ ] [Specific measurable outcome 3]

## Quick Links
- [Notes & Research](./notes/)
- [Notebooks & Analysis](./notebooks/)
- [PoC/Spike Code](./spikes/)
- [Experiment Logs](./logs/)

## Current Phase Checklist

### 🔍 Exploring → PoC
- [ ] Problem statement & target metric defined
- [ ] Mini-spec with acceptance criteria written
- [ ] Exploration/project ID assigned
- [ ] Safe data plan (read-only sources) documented

### 🧪 PoC → Experiment
- [ ] Hypothesis + success metric defined
- [ ] Experiment ID assigned (linked to exploration ID)
- [ ] Deployment choice made (standalone vs hidden subpath)
- [ ] **Writes to production?** If yes, Product sign-off obtained
- [ ] Basic logging added

### 📊 Experiment → Integrate to Production
- [ ] Result summary & decision documented
- [ ] Error rate acceptable; no Sev incidents
- [ ] Feature flags/allowlists in place
- [ ] Happy-path tests written

## Timeline
| Date | Milestone | Status |
|------|-----------|--------|
| [Date] | Project initiated | ✅ |
| [Date] | PoC complete | ⏳ |
| [Date] | Experiment launched | ⏳ |
| [Date] | Decision made | ⏳ |