# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Lens Studio 5.16.1** project (a Snapchat AR lens) for L'Oreal NYX, owned by **THEARLAB**. All scripting is **JavaScript only** — no TypeScript, no browser APIs (DOM, window), no Node.js.

The project is opened/built in Lens Studio itself (`lens_studio_template.esproj`); there is no CLI build/test/lint step. Iteration happens in the Lens Studio editor — when adding scripts, the user must wire them up in the Scene Hierarchy and provide `@input` references.

## Architecture

### The CustomTween System (the spine of the project)

All animation in this project goes through the **internal `CustomTween` library**, an extension of Lens Studio's built-in TWEEN. Do **not** use `LSTween`, raw `TWEEN`, or hand-rolled `EveryFrameEvent` math — use `CustomTween`.

Key files (read these before writing any animation code):
- [Assets/Scripts/TweenManager/CustomTweenManager.js](Assets/Scripts/TweenManager/CustomTweenManager.js) — defines `global.CustomTween` and `global.Easings`. The implementation reference for parameter behavior.
- [Assets/Scripts/TweenManager/Tween.js](Assets/Scripts/TweenManager/Tween.js) and [Assets/Scripts/TweenManager/TweenManager.js](Assets/Scripts/TweenManager/TweenManager.js) — the underlying `global.TWEEN` engine that `CustomTween` wraps.

**The "0 to 1 progress" pattern** — `CustomTween` does not lerp values for you. The `onUpdate(progress)` callback receives a normalized `0.0 → 1.0` value; you must manually interpolate inside the callback (e.g. `vec3.lerp(start, end, t)`, `startOpacity * (1 - t)`, etc.). See [Assets/Scripts/Tweens.js](Assets/Scripts/Tweens.js) for canonical patterns (fade, slide, scale, move, reveal, color, ping-pong float).

**Special easings require extra params** — if `easing` is:
- `global.Easings.Step` → must provide `stepAmount`
- `global.Easings.Bezier` → must provide `bezierPoints` (e.g. `[0, 0.5, 1]`)
- `global.Easings.Arch` → must provide `archHeight` (0–1)

**Loop control** uses `global.LoopType.{Loop, PingPong}` with `repeatNumber: -1` for infinite.

**Cleanup is the caller's responsibility** — stop tweens in `OnDestroyEvent` or when components disable, otherwise they leak. See the pattern in [Assets/Scripts/Util/UIElementAnimator.js:490-493](Assets/Scripts/Util/UIElementAnimator.js#L490-L493).

### Global Namespace Convention

The project leans heavily on `global.*` instead of CommonJS imports. These are populated by side-effect scripts loaded by the scene:
- `global.CustomTween`, `global.Easings`, `global.LoopType` — animation
- `global.PlayAudio`, `global.PlayAudioWithCallback`, `global.CrossfadeAudios`, `global.FadeInAudio`, `global.FadeOutAudio` — from [AudioManager.js](Assets/Scripts/Util/AudioManager.js); takes an `id` indexing into `script.sounds[]`
- `global.ShowHint`, `global.HideHint` — from [HintsManager.js](Assets/Scripts/Util/HintsManager.js); fades `script.hints[id].mainPass.baseColor.a`
- `global.matPropertyAnimation`, `global.fadeInAnimation`, `global.RevInAnimation`, `global.moveAnimation`, `global.floatElement`, `global.scaleToAnimation`, ... — from [Tweens.js](Assets/Scripts/Tweens.js); shorthand wrappers around `CustomTween`
- `global.EnableRestart` — from [RestartController.js](Assets/Scripts/Scene Controllers/RestartController.js)

Do **not** `import { CustomTween }` or `require()` these — they are global by design.

### Scene Controller Pattern

Scene controllers (in [Assets/Scripts/Scene Controllers/](Assets/Scripts/Scene Controllers/)) coordinate higher-level scene state. The `RestartController` expects every controller in `script.sceneCtrls[]` to expose a `script.reset()` method — when adding a new scene controller, implement `script.reset = ...` so the restart button can wipe state.

`SelfieWorldController` toggles two arrays of `SceneObject`s (`selfieLensObjects` / `worldLensObjects`) on `CameraFrontEvent` / `CameraBackEvent`. The `selfieLensOnly` flag hides the world-lens UI entirely.

### Component Skeleton

```javascript
// -- Inputs --
//  @input SceneObject targetObject
//  @input float duration {"label":"Duration"}

// @ui {"widget":"group_start", "label":"Settings"}
// @input float speed
// @ui {"widget":"group_end"}

script.createEvent("OnStartEvent").bind(onStart);

function onStart() {
    // logic
}

// expose for other scripts
script.reset = function() { /* ... */ };
```

`script.api.foo()` is **deprecated** — use `script.foo()` directly.

## Coding Constraints

- **JavaScript only.** Use Lens Studio APIs (`print`, `vec3`, `vec4`, `quat`, `SceneObject`, `Component.*`).
- **`print()`, never `console.log`.**
- **New scripts go in `Assets/Scripts/Template/`** by default (per `.cursorrules`), unless they clearly belong with the existing TweenManager / Util / Scene Controllers groupings.
- **Cache values once** (transforms, components) outside `onUpdate` callbacks — `getTransform()` / `getComponent()` per frame is wasteful.
- **Validate APIs against [Values/Types/studio.d.ts](Values/Types/studio.d.ts)** before using them. If a method isn't in `studio.d.ts`, don't use it. Also see [Support/StudioLib.d.ts](Support/StudioLib.d.ts).

## Reference Docs

- CustomTween Notion doc: linked from the header of [CustomTweenManager.js:10](Assets/Scripts/TweenManager/CustomTweenManager.js#L10)
- Project standards live in [.cursorrules](.cursorrules) — that file is the source of truth for the CustomTween API surface and component conventions; keep this CLAUDE.md aligned with it.
