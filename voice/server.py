"""Loopback-only Whisper service. Audio is held in memory and not saved."""
import io
import os
import threading
import wave
import numpy as np
import whisper
from scipy.signal import resample_poly
from math import gcd
from flask import Flask, request, jsonify
app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 4 * 1024 * 1024
model = whisper.load_model(os.getenv('HOLODESK_WHISPER_MODEL', 'base.en'), device='cpu')
lock = threading.Lock()

@app.get('/health')
def health():
    return jsonify(ready=True)

@app.post('/transcribe')
def transcribe():
    try:
        with wave.open(io.BytesIO(request.get_data()), 'rb') as f:
            if f.getnchannels() != 1 or f.getsampwidth() != 2:
                return jsonify(error='Expected mono PCM16'), 400
            rate = f.getframerate()
            if not 8000 <= rate <= 96000 or f.getnframes() > rate * 12:
                return jsonify(error='Invalid audio duration or sample rate'), 400
            audio = np.frombuffer(f.readframes(f.getnframes()), dtype='<i2').astype(np.float32) / 32768
        if not audio.size:
            return jsonify(text='')
        g = gcd(rate, 16000)
        audio = resample_poly(audio, 16000 // g, rate // g).astype(np.float32)
        with lock:
            result = model.transcribe(audio, language='en', fp16=False, temperature=0, condition_on_previous_text=False)
        segments = result.get('segments', [])
        text = ' '.join(s['text'].strip() for s in segments if s.get('no_speech_prob', 0) < .6 and s.get('avg_logprob', -2) > -1)
        return jsonify(text=text)
    except (ValueError, wave.Error, EOFError):
        return jsonify(error='Invalid WAV'), 400

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=8765, debug=False)
