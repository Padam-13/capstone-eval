# HoloDesk

Multimodal spatial workstation using React, Three.js and MediaPipe. MacBook handles webcam and voice input; iPad displays four reflected views over local Wi-Fi. Pepper's Ghost is an optical illusion, not volumetric holography.

## Run

Install Node.js compatible with Vite, then `npm install` and `npm run dev`. Open localhost on Chrome; on iPad Safari open the printed network URL with `?projection=1`. Both devices must share a trusted LAN. Enable microphone explicitly. Calibrate projection against the physical pyramid.

## Status

Initial implementation; hardware and browser integration require testing. Speech recognition may use an online browser service. No measured performance claims.
