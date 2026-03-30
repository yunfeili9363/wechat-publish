# Style Analysis

v2 supports optional style imitation.

Workflow:

1. User provides one or more sample articles.
2. `analyze-style.ts` extracts:
   - tone
   - sentence style
   - paragraph density
   - repeated phrases
3. The profile is stored in `styles/config.json`.
4. `run.ts` loads the selected profile and uses its summary during article generation.

Fallback:

- no samples -> `general`
- missing style name -> `general`
