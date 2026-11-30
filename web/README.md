# web

The Next.js app for Ask or Abandon, live at https://ask-or-abandon.vercel.app. See the [root README](../README.md) for setup and [docs/PROGRESS.md](../docs/PROGRESS.md) for status.

```bash
npm install
cp .env.example .env.local   # fill in keys
npm run dev                  # http://localhost:3000 (landing) · /try?debug=1 (the experiment)
npm run sim -- --users 30 --wave smoke --seed 7
```
