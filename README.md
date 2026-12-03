# HoloDesk Studio V5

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
