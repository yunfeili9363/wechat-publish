# Troubleshooting

- Chrome missing:
  Tell the user to install Chrome first.
- Login missing:
  Tell the user to scan the QR code in the opened WeChat backend tab.
- Invalid local image:
  Tell the user which image cannot be read and ask for a replacement.
- URL fetch not working:
  Check whether `scripts/` has completed `bun install`, and whether the target page is accessible in Chrome.
- AI image generation not working:
  The current version does not enable automatic image generation by default.
- Not enough material:
  Ask for 2 to 3 more sentences of background or outcome context.
