"""Optional asset regeneration with Piper 1.9.2, pl_PL-gosia-medium and FFmpeg."""
import subprocess
import sys
import wave
from io import BytesIO
from piper import PiperVoice, SynthesisConfig

voice = PiperVoice.load(sys.argv[1])
for key, line in {
    'ask': 'Czy wszystkie bao się zmieszczą?',
    'pick': 'Dotknij bułki z listkiem. Teraz wybierz miejsce w koszyku.',
    'place': 'Teraz wybierz wolne miejsce.',
    'space': 'Tu jest jeszcze miejsce.',
    'where': 'Gdzie są wolne miejsca?',
    'try': 'Spróbuj przenieść jedną bułkę z listkiem.',
    'check': 'Koszyk jest pełny! Sprawdźmy, co się zmieniło.',
    'found': 'Dziesięć w koszyku i trzy na tacce. Razem trzynaście! Pokaż, gdzie teraz jest ta piątka.',
    'show': 'Pokaż, gdzie teraz jest ta piątka.',
    'done': 'Dwie w koszyku i trzy na tacce. To wciąż pięć!',
    'close': 'Gotowe! Teraz możesz otworzyć koszyk.',
    'back': 'Jeszcze raz?',
}.items():
    data = BytesIO()
    with wave.open(data, 'wb') as wav:
        voice.synthesize_wav(line, wav, syn_config=SynthesisConfig(length_scale=1.08, noise_scale=.5, noise_w_scale=.333))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '-', '-af',
                    'highpass=f=80,loudnorm=I=-17:TP=-2:LRA=7,asetrate=204000,aresample=44100',
                    '-b:a', '96k', f'public/voice/{key}.mp3'], input=data.getvalue(), check=True)
