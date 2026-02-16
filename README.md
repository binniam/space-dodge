# Brainrot Dodge

A tiny browser game where you dodge falling meme words before your brain gets cooked.

## Run locally

```bash
python3 -m http.server 8000
```

Open either:

- `http://localhost:8000/`
- `http://localhost:8000/src/`

## Controls

- Move left: `←` or `A`
- Move right: `→` or `D`
- Press **Start / Restart** to begin

## Why there is a `/src` copy

Some browser sandboxes and hosted previews are configured to serve files from `/src`. This repo keeps identical game files in both root and `/src` so those environments do not show a "not found" page.
