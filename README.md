# HoloDesk V3

React + Three.js + MediaPipe spatial workstation. Pepper's Ghost is a reflection illusion, not volumetric holography.

## Run

Clone, run `npm install`, `npm test`, `npm run build`, then `npm run dev`. Use Chrome on MacBook at localhost. On iPad Safari open the printed network URL with `?projection=1`. Same trusted Wi-Fi required. Enable voice explicitly; browser speech may require internet. Calibrate size, spacing, mirror and flip against the physical pyramid. Keep one Studio tab active. The LAN server is unauthenticated and for demos only.

## Validation

Test webcam, pinch move/rotate/scale, voice selection and transforms, iPad synchronization, optical orientation and latency. No hardware testing or measured results yet. Custom GLB models and stable hand identity are future work.

## Local Whisper voice

Use Python 3.11 or 3.12. Create `.venv` with `python3 -m venv .venv`, activate it, install `pip install -r voice/requirements.txt`, and run `python voice/server.py` in a separate terminal. First startup downloads base.en. Keep the Vite server running and open Studio using localhost, not the LAN IP. Click Enable Whisper. Pause between commands and wait for transcription. Browser fallback remains available. Audio is sent only to the local backend and not saved. CPU inference and energy-based segmentation need device testing.

## Mode-free controls (V4)

Pinch thumb/index over an object to grab; move and twist your wrist together. Release to drop. For one-hand scaling, pinch thumb/middle with index extended, then spread or close; open wide or relax index to release. Alternatively hold the object with the first hand, pinch thumb/index with the other and spread to scale. Gesture thresholds are initial estimates; wrist rotation is screen-plane roll, not full 3D pose. No mode buttons required.
