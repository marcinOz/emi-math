"""Synthesize Dreambound Polish clips with Piper pl_PL-gosia-medium and FFmpeg."""
import json
import subprocess
import sys
import wave
from io import BytesIO
from pathlib import Path

from piper import PiperVoice, SynthesisConfig

model = sys.argv[1]
payload = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
out_dir = Path(sys.argv[3])
voice = PiperVoice.load(model)
out_dir.mkdir(parents=True, exist_ok=True)

for key, line in payload.items():
    data = BytesIO()
    with wave.open(data, "wb") as wav:
        voice.synthesize_wav(
            line,
            wav,
            syn_config=SynthesisConfig(
                length_scale=1.08, noise_scale=0.5, noise_w_scale=0.333
            ),
        )
    dest = out_dir / f"{key}.mp3"
    subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-i",
            "-",
            "-ac",
            "1",
            "-ar",
            "22050",
            "-b:a",
            "64k",
            str(dest),
        ],
        input=data.getvalue(),
        check=True,
    )
    print(key, dest.stat().st_size)
