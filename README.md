# BREAKPOINT

**BREAKPOINT** is a small, friendly interactive web game that teaches how websites break under real-world conditions—and how simple fixes make them work better for everyone.

## Challenges Included

Using a live sample website (**SunnySide Bakery**), players fix three everyday breakpoints:

1. **Tiny Screen:** Content overflows sideways on a narrow `310px` phone screen. Fix it by stacking columns and letting elements wrap cleanly.
2. **Slow Internet:** A massive `4.2 MB` photo stalls on Slow 3G and causes layout shift when it finally pops in. Fix it with a compressed WebP image and a reserved placeholder box.
3. **Keyboard Only:** Hidden focus outlines and a fake `<div>` button lock out keyboard users. Fix it by restoring visible focus rings and using a real `<button>`.

## Files

- `index.html` — Semantic page layout, progress map, challenge controls, sample webpage simulator, and final score screen.
- `styles.css` — Responsive design, accessible focus styles, smooth transitions, and broken/fixed simulator states.
- `app.js` — Challenge data, live preview updates, Slow 3G loading simulation, simulated keyboard Tab stepper, and score tracking.
- `favicon.svg` — Site icon.
- `vercel.json` — Static hosting configuration for Vercel.

## Running Locally

No build tools, accounts, or API keys are required. You can serve the folder with any static file server:

### Option 1: Python (built into most systems)
```bash
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

### Option 2: Node.js (`serve`)
```bash
npx serve .
```

## Deploying to Vercel (Free Hobby Plan)

```bash
npx vercel --prod
```
Follow the browser login prompt if not already signed into a free Vercel Hobby account.
