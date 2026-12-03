# HoloDesk V6 — Spatial Workspaces

Multimodal spatial workstation: React, Three.js, MediaPipe, local Whisper and a four-view Pepper's Ghost iPad display (reflection illusion, not volumetric holography).

## Launch

From the existing clone: git pull origin main; npm install; npm test; npm run build. Start the existing Python Whisper backend in one terminal (`source .venv/bin/activate`, `python voice/server.py`), then `npm run dev -- --port 5174` in the other. First-time Python setup: Python 3.11/3.12, python3 -m venv .venv, source .venv/bin/activate, pip install -r voice/requirements.txt. Open localhost:5174 in Chrome. On iPad, open the printed LAN URL plus ?projection=1; refresh both. One Studio per trusted LAN. The development server is unauthenticated; no public deployment.

## Controls

Right thumb/index pinch grabs and moves; introducing left hand locks translation. Left thumb/index aperture scales; moving left fist rotates X/Y; rolling the fist estimates Z. Release right pinch to unlock. Select by pointing with right index for 350 ms, or click hierarchy. Swap hand labels if needed. Axis and precision controls are in Inspector. View/pivot settings are independent; origin pivot applies to voice rotations only so the gesture lock remains intact. Group marked objects share gesture deltas, not a full rigid group pivot. Model spin is illustrative, not articulated simulation.

## Models

Built-in globe, solar system, piston assembly, DNA, robot arm and primitives are procedural illustrations, not accurate anatomy/CAD. Import self-contained glTF 2.0 GLB or embedded GLTF (16 MB, no external files or compression decoders). Imported files stay on local disk in .holodesk-assets, ignored by git, and are served to the iPad. Multipart explode/isolate works per mesh; imported skinned/animated assets may not behave correctly. Inspect measures world-axis bounds, triangle area and signed mesh volume estimate; volume only valid for closed consistently oriented surfaces, can double-count overlaps. Click surface points for distance/angle in scene units.

## Projection

MacBook controls calibration, focus/scene, size, spacing, mirror, flip, auto frame. iPad has no interface. Frame option can compensate changes in scene scale, so disable for fixed optical scaling. Projection interpolation adds intentional smoothing delay. Round trip measures receive acknowledgement, not actual reflected-light latency. Physical calibration remains required.

## Voice and optional AI

Whisper and browser fallback retained. Enable optional wake phrase ("Hey HoloDesk" in same utterance) and spoken feedback; headphones recommended to avoid feedback. Built-in rule parser and arrangement commands run without LLM. Optional local Ollama: install separately, run `ollama pull qwen2.5:3b`, ensure Ollama is listening locally on port 11434, enable checkbox. Change model with HOLODESK_LLM_MODEL when starting Vite. Model output is JSON validated against allowed actions; no destructive model commands. Model may hallucinate, and conversation is single-turn. No paid API required. CPU contention and response latency require testing.

## Evaluation

Label a gesture trial with expected action and record current classification. Label voice success manually. Empty trials show no accuracy. CSV exports actual observations; tracking jitter includes intentional motion, measure during stationary trials. Voice timing begins with audio upload; projection RTT is not optical latency. No fabricated measurements.

## Verification

Unit tests cover pure command, gesture, scene and evaluation logic. Actual browser, GPU, import, webcam, Whisper, local model and iPad tests must be performed on device before evaluation. Rollback baseline: e11d2cad5d5a2c98d74c8b5fdd9e8ffec0d08009.

## Textured sample library

Run `npm run models` once with internet to download three optional Khronos sample GLB files (Avocado, Barramundi Fish, Boom Box). Credit: Microsoft, 2017, CC0 1.0; [upstream model catalog](https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/Models.md). The downloads stay on the MacBook and are served locally to the iPad. No binaries are committed. For realistic anatomical or engineering models, import appropriately licensed self-contained files; the included educational models are schematic. If a sample fails to download, inspect the console and use a built-in model meanwhile.

## V6 workspaces

Basic opens by default with cube, sphere and torus. The core gestures are unchanged. Architecture includes schematic house, apartment and bridge; floor groups, separation, clipping, top/front/side views, mesh measurements and lighting direction. Engineering includes engine, gear assembly and robot; exploded mesh views, isolation, clipping, measurements, precision axes and illustrative motion. Anatomy & Biology includes schematic heart, lungs, cell, DNA and optional textured samples; named layers, isolation, clipping, opacity, illustrative motion, descriptions and self-check quizzes. No clinical anatomy or engineering simulation claim is made.

Each workspace retains its scene, undo history and interaction settings in memory until the browser page is reloaded. Basic hides specialist tools. Model, gesture, voice, projection and research panels are collapsible. Select Models for the library; More → Research analytics for evaluation. More → Advanced inspector is engineering only. The webcam remains mounted when its panel closes. The same active scene is streamed to the display.

Use voice commands "switch to architecture workspace", "show second floor", "show the floor plan", "switch to biology", "highlight the left ventricle", "explain this", "switch to engineering workspace", "explode the model". Unavailable actions are rejected based on workspace. The optional language model remains nonessential and does not have clinical authority. Import self-contained licensed GLB/GLTF in specialist workspaces; layer/part tools require suitable mesh names. Cut views remove geometry visually; they are not actual dissections or cap generation. Lighting is illustrative, without validated sunlight/shadow simulation. Model labels and quiz content are limited to named teaching geometry. Realistic assets, articulated animation and physical calibration remain future verification work.

Rollback baseline V5: e6ba23b05c4e8f443e4c33a4224758095a00efac.

## V6.1 curated realistic models

In each specialist workspace, open Models → Realistic model. Follow the source link, sign in to Sketchfab, download GLB, extract if necessary, then choose Install downloaded GLB. Open model replaces the current workspace scene; Undo restores it. Files persist locally in .holodesk-assets (not committed). No account tokens or asset binaries are in this repository. Each curated file is limited to 48 MiB and must be a self-contained uncompressed glTF 2.0 GLB. The generic importer retains its 16 MiB limit. The model's source/creator/license are shown in the library and selected-model credit. Geometry is centered and scaled for visualization; physical dimensions are not retained. Actual mesh grouping, internal anatomy, animation and iPad performance require inspection after installation. Schematic teaching models remain available.

- [Realistic House with Interior](https://sketchfab.com/3d-models/realistic-house-with-interior-c57c2019e5c84e1a8cd0c37c5b87b7ec) by Blender Studio™ (@Blend_GUY), Sketchfab, CC BY (see original source for license).
- [Four-cylinder Engine](https://sketchfab.com/3d-models/4-cylinder-engine-448e9e6fdd0c469ba14573f1a35c2ee0) by devkrsm, Sketchfab, CC BY (see original source for license).
- [Realistic Human Heart](https://sketchfab.com/3d-models/realistic-human-heart-3f8072336ce94d18b3d0d055a1ece089) by neshallads, Sketchfab, CC BY (see original source for license).

## V7 studio interface

Neutral monochrome shell, collapsible workspace navigation, scene hierarchy, contextual icon tools, searchable model library, persistent typed/Whisper command composer, and on-demand settings panels. Escape closes tools and presentation. The camera video stays mounted even when its panel is hidden. Fit is an optional automatic camera framing toggle; disable it when judging changes in object size. Projection still uses the dedicated black four-view route.

### V7 built-in model upgrade

Original procedural teaching geometry: furnished architectural cutaways, cable-stayed bridge, inline-four engine cutaway with illustrative crank-slider motion, bevelled gears, industrial robot, sculpted heart and curved vessels, lungs with branching airways, and layered cell. Meshes are named for existing isolation/floor/label controls. Neutral studio lighting and a generated environment improve metallic materials. These are illustrative models, not engineering CAD/BIM, anatomically validated data or physical simulations. The exact Sketchfab GLBs still require the user's one-time download. No third-party binaries are embedded.

In specialist model libraries, clicking a built-in model opens a focused scene (Undo restores the previous scene). Use the adjacent + to add instead. Basic retains add-only behavior. V6.1 rollback: e601c01ce9d3343b1df8ffcf0804b7321d162de5.

## V7.1 model annotations

Imported mesh and ancestor names are classified with a conservative local terminology dictionary. Labels are metadata-derived, not visual AI or verified segmentation. Unknown meshes stay unidentified; click a surface in Labels to add a manually checked mesh-local pin and explanation. Imported pins persist in localStorage keyed by immutable asset ID; up to 12 per model. Selecting a label highlights a named mesh without hiding the rest; a manual pin marks a point instead. Labels follow transforms, and selected label/overview first label is mirrored to each iPad view (optical orientation needs physical testing). Voice/typed commands: show all labels, hide labels, highlight the crankshaft, which part is this, what does this component do. Ambiguous duplicate names require selecting a row. No cloud AI required. No claim of accurate recognition of arbitrary Sketchfab geometry.

## V7.2 iPad projection repair

Four view rolls now point the model top outward from the central narrow opening. Old flip/mirror settings are reset once (size/spacing preserved). Display → Reset pyramid calibration restores defaults. Invert all four views is a manual override. Projection downloads the same local asset by ID with retry, uses HTML image decoding and caps texture dimensions to 1024 pixels before GPU upload; Studio retains original textures. Lower projection pixel ratio and no MSAA reduce memory. Loading/error feedback appears only when needed, with a Reload button; status is relayed to Studio Display. Existing model files remain in .holodesk-assets. No Safari hardware or physical optical test is implied by unit tests. The projection still needs a self-contained supported glTF file and working LAN.

## V7.3 Mac-rendered projection stream

The normal `?projection=1` route is now a lightweight JPEG viewer. A separate WebSocket carries the MacBook-rendered four views and label overlay at up to 12 frames/s, with a 960-pixel long edge matched to the viewer aspect. The Studio must be open on localhost; only a loopback producer can send frames. Rendering starts when a viewer connects and stops when all viewers leave. Models are loaded on the MacBook, not on Safari; the same local assets, scene transforms and optical calibration are used. The independent WebGL viewer remains available via `?projection=1&render=local` for diagnostics. Stream quality and latency depend on the MacBook and LAN; physical iPad verification is required. The previous projection acknowledgement metric applies only to the local WebGL viewer, not to streamed optical latency.

## V7.4 Single-reflector spatial display

The default Display mode is now Single 45° reflector. The same Mac-rendered stream sends one large model view to the iPad, with a pure black background and up to five labels. The Studio camera and model transforms are unchanged. Defaults reserve 88% of screen width and 64% of height (roughly a 20 × 10 cm footprint on an 11-inch landscape iPad); adjust width, depth and near/far position to the actual panel. The upper edge of the pane should face the viewer. A vertical reversal is applied for this geometry; independent vertical/horizontal toggles permit physical calibration. The model is fitted once when the visible object set, asset readiness, viewport or explicit recenter changes, not every frame, so translation and zoom gestures remain visible. Use iPad model zoom for optical enlargement only; large zoom or motion can clip at the viewport edge. Pyramid and direct full-screen presentation modes remain available. The 12 FPS / 960-pixel streaming limit is unchanged. Physical reflection and readable label placement still need testing on the actual hardware.

## V7.5 Low-latency projection

The existing projection URL attempts a LAN-only WebRTC canvas video stream (30 FPS target, 960-pixel long edge, up to 2.5 Mbps requested video bitrate). It starts with the JPEG fallback while negotiating, and falls back if video is unsupported, negotiation times out or decoded video stalls. No external STUN/TURN or camera/microphone stream is used. On Safari or a network that cannot establish peer video, use `?projection=1&transport=jpeg` to force the improved 30 FPS-target image path. JPEG frames are acknowledged after canvas presentation; at most one unacknowledged image per viewer is sent, and slow clients skip frames instead of building a queue. The last rendered frame remains visible during transient status changes. Unchanged scenes are refreshed at 1 Hz to reduce GPU and encoding work; changing scenes are rendered up to 30 FPS. The MacBook Display status reports rendered frames per second, not iPad measured FPS. The optical layout and controls are unchanged. The previous local WebGL diagnostic route remains available. Actual video negotiation, achieved FPS and gesture-to-display latency must be verified on the iPad; insecure LAN HTTP, Wi-Fi isolation, Safari version, and GPU load can limit performance.

The renderer also skips redundant per-mesh material/part updates during rigid object motion, and the Display panel reports viewer-measured presented frames per second when available (JPEG canvas presentation or video frame callbacks). Idle scenes intentionally refresh at approximately 1 FPS; measure performance while moving a model. Older Safari without video frame callbacks reports only the MacBook render rate in video mode.

## V7.6 Pyramid-first projection

The four-sided inverted pyramid is the default again, including migration of older saved single-panel calibration. The V7.5 WebRTC/JPEG streaming transport is unchanged. Four non-overlapping square views fit within a configurable centered footprint (default 94% of the short screen edge, approximately 15 cm on an 11-inch iPad). View spacing is constrained to avoid overlap. Default selected-object fitting uses a stable bounding sphere estimate calculated on model selection or asset readiness, and explicit recenter, so ordinary gesture zoom and translation remain visible. Use Display to adjust the footprint, zoom, orientation, or recenter. Single-panel and direct presentation remain available. Assumes a centered 45-degree inverted pyramid; actual reflector dimensions and physical reflection must be checked. Four camera passes can reduce achieved frame rate compared with one view.
