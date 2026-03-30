# Publish Flow

1. detect input assets
2. optionally fetch URL content into markdown
3. optionally load a style profile
4. classify intent and route
5. choose layout
6. compose article draft
7. run de-AI cleanup
8. if material is too fragmented, stop at outline preview
9. otherwise run preflight check
10. publish via browser draft flow

Default is direct draft publishing. Outline preview is used as a fallback for fragmented materials or when the user explicitly asks for preview.
