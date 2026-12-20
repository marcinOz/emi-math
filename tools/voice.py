"""Optional asset regeneration with Piper 1.9.2, pl_PL-gosia-medium and FFmpeg."""
import subprocess
import sys
import wave
from io import BytesIO
from piper import PiperVoice, SynthesisConfig

voice = PiperVoice.load(sys.argv[1])
for key, line in {
    "ticket85": "Pełny koszyk mieści dziesięć bao. W środku jest już osiem zwykłych bao. Na tacce czeka pięć bao z listkiem.",
    "ticket94": "Pełny koszyk mieści dziesięć bao. W środku jest już dziewięć zwykłych bao. Na tacce czeka cztery bao z listkiem.",
    "ticket73": "Pełny koszyk mieści dziesięć bao. W środku jest już siedem zwykłych bao. Na tacce czeka trzy bao z listkiem.",
    "ticket64": "Pełny koszyk mieści dziesięć bao. W środku jest już sześć zwykłych bao. Na tacce czeka cztery bao z listkiem.",
    "ticket95": "Pełny koszyk mieści dziesięć bao. W środku jest już dziewięć zwykłych bao. Na tacce czeka pięć bao z listkiem.",
    "ticket76": "Pełny koszyk mieści dziesięć bao. W środku jest już siedem zwykłych bao. Na tacce czeka sześć bao z listkiem.",
    "predict": "Ile bao będzie razem?",
    "together": "Sprawdźmy razem! Weź bao z listkiem i połóż w wolnym miejscu.",
    "pick": "Weź bao z listkiem.",
    "place": "Połóż je w wolnym miejscu.",
    "remain": "Zostało jeszcze jedno wolne miejsce!",
    "full": "Koszyk pełny! Zostały trzy bao na tacce.",
    "full95": "Koszyk pełny! Zostały cztery bao na tacce.",
    "exact": "Koszyk pełny! Wszystkie się zmieściły!",
    "space": "Tu jest jeszcze miejsce.",
    "where": "Gdzie są wolne miejsca?",
    "try": "Spróbuj przenieść jedno bao z listkiem.",
    "wrong": "Te już są w koszyku. Weź bao z listkiem.",
    "empty": "Najpierw weź bao z listkiem.",
    "demo": "Patrz, kładę jedno bao. Teraz spróbuj Ty.",
    "check": "Koszyk jest pełny! Sprawdźmy, co się zmieniło.",
    "found85": "Pokaż, gdzie teraz jest ta piątka.",
    "found94": "Pokaż, gdzie teraz jest ta czwórka.",
    "found73": "Wszystkie trzy weszły do koszyka! Stuknij bao z listkiem.",
    "found64": "Wszystkie cztery weszły do koszyka! Stuknij bao z listkiem.",
    "found76": "Pokaż, gdzie teraz jest ta szóstka.",
    "seek": "Tak! Szukaj dalej bao z listkiem.",
    "donehit": "Gratulacje! Podałaś poprawną odpowiedź!",
    "donemiss": "Prawie! Teraz już znamy wynik!",
    "doneunknown": "Świetnie! Razem odkryliśmy poprawną odpowiedź!",
    "pack": "Możesz zapakować koszyk.",
    "ready": "Zamówienie gotowe!",
    "choice": "Chcesz nowe zamówienie, jeszcze raz, czy koniec?",
    "end": "Dziękuję, że pomogłaś w kuchni!",
    "back": "Zaczynamy od nowa? Możesz też wrócić do pakowania.",
    "stay": "Dobrze, pakujemy dalej.",
    "atelier": "Wybierz fryzurę, kolor włosów, kolor oczu, kolor stroju i przyjaciela.",
    "hair": "Wybierz fryzurę.",
    "haircolor": "Wybierz kolor włosów.",
    "eyecolor": "Wybierz kolor oczu.",
    "outfit": "Wybierz kolor stroju.",
    "friend": "Wybierz przyjaciela.",
    "readylook": "Pięknie! Chodźmy na wyspę festiwalu.",
    "island": "Jesteś na Festiwalu na Wyspach Pary. Festiwal się szykuje i budzi. Pomagaj na wyspach, najpierw w Kuchni Obłoczków. Tak obudzisz festiwal i zbierzesz pamiątki.",
    "kitchenland": "Tu jest Kuchnia Obłoczków. Pomóż kucharzowi, czerwonej pandzie, przygotować i spakować ciepłe bao dla gości festiwalu. Każdy czeka na swoje zamówienie! Ukończ trzy różne zamówienia, a dostaniesz pamiątki kucharza.",
    "predictchoices": "Wybierz liczbę albo nie wiem.",
    "stageland": "Scena Iskier jeszcze odpoczywa.",
    "lablan": "Pracownia Eliksirów jeszcze odpoczywa.",
    "meadowland": "Mapa Polany i Lotów jeszcze odpoczywa.",
    "wardrobe": "Tu możesz zmienić wygląd i założyć pamiątki.",
    "gifthat": "Kucharz daje Ci czapkę kucharską!",
    "giftpin": "Dostajesz przypinkę z bao!",
    "giftapron": "Dostajesz haftowany fartuszek!",
    "wear": "Możesz założyć pamiątkę.",
    "awake": "Festiwal budzi się, bo pomogłaś. Możesz znowu pomóc w Kuchni Obłoczków i założyć pamiątki.",
    "homeask": "Wrócić na wyspę festiwalu?",
    "leavehint": "Możesz wrócić na wyspę. Pamiątki kucharza dostaniesz po ukończeniu trzech różnych zamówień.",
    "staykitchen": "Dobrze, zostajemy w kuchni.",
}.items():
    data = BytesIO()
    with wave.open(data, "wb") as wav:
        voice.synthesize_wav(
            line,
            wav,
            syn_config=SynthesisConfig(
                length_scale=1.08, noise_scale=0.5, noise_w_scale=0.333
            ),
        )
    subprocess.run(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-i",
            "-",
            "-af",
            "highpass=f=80,loudnorm=I=-17:TP=-2:LRA=7,asetrate=204000,aresample=44100",
            "-b:a",
            "96k",
            f"public/voice/{key}.mp3",
        ],
        input=data.getvalue(),
        check=True,
    )
    print(key)
