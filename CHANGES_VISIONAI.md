# VisionAI (Demonstration 2) — Completion Notes

This documents what changed to finish the VisionAI lab on top of the existing
TaskFlow (Demo 1) project. Everything is Expo Router + TypeScript, verified
against the **installed** Expo SDK 54 packages (`expo-router` 6.0.24,
`expo-camera` 17.0.10, `expo-file-system` 19.0.23).

## First: restore dependencies

`node_modules/` was excluded from this archive. From the project root:

```bash
npm install
npx expo start   # fully restart the dev server after installing native modules
```

## Bug fixes (blocking)

1. **Route filenames now match the router calls.** Renamed via `git mv`:
   - `app/CameraScreen.tsx` → `app/camera.tsx`
   - `app/PreviewScreen.tsx` → `app/preview.tsx`
   - `app/ResultScreen.tsx` → `app/result.tsx`
   Expo Router matches the on-disk filename, so `router.push("/camera")`,
   `/preview`, and `/result` were 404ing before. (The stale generated
   `.expo/types/router.d.ts` was refreshed to match; it also regenerates on
   `expo start`.)

2. **Result screen now honors the chosen persona.** `app/result.tsx` was
   calling `analyzeImage(base64Image, PROMPTS)` with the *entire* PROMPTS
   object and never read `promptKey`. It now destructures `promptKey` and calls
   `analyzeImage(base64Image, PROMPTS[promptKey] ?? PROMPTS.academic)`, so a
   missing/unknown key falls back to the academic persona instead of throwing.

3. **`imageToBase64` fixed for SDK 54** *(not flagged in the master prompt, but
   required)*. The guide's `FileSystem.readAsStringAsync(uri, { encoding:
   FileSystem.EncodingType.Base64 })` is broken on `expo-file-system@19`: that
   legacy API was moved to `expo-file-system/legacy`, and importing it from the
   main module now **throws at runtime** (`EncodingType` is `undefined`). Updated
   `lib/gemini.js` to the current API: `await new File(uri).base64()`. Without
   this, the entire Analyze flow fails at the Preview screen.

## Phase 2 — Camera navigation wiring

`app/camera.tsx`'s `takePicture()` previously only `console.log`ged the URI.
It now navigates: `router.push({ pathname: "/preview", params: { photoUri:
result.uri } })`.

## Phase 7 — Platform & screen awareness

- `app/camera.tsx`: permission text branches on `Platform.OS` (iOS vs Android),
  and the Capture button position uses `useSafeAreaInsets()`
  (`bottom: insets.bottom + 24`); the fixed `bottom: 40` was removed so the
  inline inset value doesn't conflict.
- `app/preview.tsx`: added `useWindowDimensions()` — on tablet-width screens
  (`width >= 768`) the preview image is capped to `maxWidth: 600` and centered.

## Phase 1 — .gitignore

`.env` was **not** actually ignored (`.gitignore` only listed `.env*.local`), so
the real Gemini key would have been committed. Added `.env` to `.gitignore`.
> Note: `.env` (with your key) is still included in this archive so the app runs
> for you immediately — it just won't be committed to git going forward.

## Not built yet — the two optional phases

Per the lab instructions these need credentials/setup only you can do, so they
were intentionally left out pending your go-ahead:

- **Phase 4.5 — Roboflow object detection.** Needs a free Roboflow account, a
  model id/version (e.g. `coco/8`), and `EXPO_PUBLIC_ROBOFLOW_KEY` in `.env`.
- **Phase 8 — Supabase history.** Needs the `analysis_history` table created in
  your Supabase project (SQL is in the guide / master prompt).

Say the word (and confirm the setup) and both can be added.

## Verification done in this environment

- `tsc --noEmit`: **clean** (0 errors).
- ESLint on changed files: 0 errors, 1 pre-existing warning (the guide's
  intentional `useEffect(() => { runAnalysis(); }, [])` run-once pattern).
- Runtime execution was **not** possible here (no camera/network), so the
  Gemini call and on-device camera still need a real device to exercise.
