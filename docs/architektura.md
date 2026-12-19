# Architektura i rozszerzanie misji

[Wróć do README](../README.md) · [Testy](tablet-i-testy.md#testy-z-katalogu-głównego)

## Źródła i build w jednym repozytorium

Vite bierze [szablon `src/index.html`](../src/index.html) oraz moduły z `src/`; nie kompiluje głównego `index.html` obsługiwanego przez GitHub Pages. [Konfiguracja Vite](../vite.config.mjs) wskazuje `src/` jako katalog wejściowy, `public/` jako źródło statycznych zasobów i umieszcza wynik poza obiema ścieżkami w `dist/` albo `dist-pages/`. Tryb `pages` ustawia bazę `/emi-math/`, a pozostałe tryby używają `/`. Polecenia npm uruchamia się z katalogu głównego.

## Jeden stan, oddzielne warstwy

| Warstwa | Odpowiedzialność |
|---|---|
| `src/missions.ts` | Definicje misji i zakresy: koszyk 10 miejsc, tacka 5, `Slot` wynika z listy 15 pozycji. `Mission` przyjmuje start 5–9, dostawę 1–5, czysty warunek `ready` na `Counts` oraz komplet podpisów i nazw nagrań dla wszystkich `Cue`. Nazwa nagrania musi kończyć się na `.mp3`. |
| `src/game.ts` | `initial` buduje stan i odrzuca cel nieosiągalny przy danej pojemności. Czysty i deterministyczny `reduce` przyjmuje `Game` i `Action`, zwraca nowy stan bez DOM, Three.js, zegara, losowości czy I/O. `counts`, `equation` i `slotInfo` czytają tę samą planszę co akcje. |
| `src/main.ts` | Wybiera misję, obsługuje wskaźnik i przyciski HTML, wywołuje `reduce`, synchronizuje scenę, równanie, podpisy i głos. Przerwanie gestu nie wykonuje ruchu. Przeładowanie tworzy nowy stan w pamięci. |
| `src/view.ts`, `src/art.ts`, `src/style.css` | Three.js i WebGL 2 rysują dioramę z kamery ortograficznej. Geometria bao i część tekstur powstają proceduralnie; tła są statyczne. Renderer odczytuje identyfikatory i układ, nie ustala reguł. Przyciski HTML nad sceną wyznaczają pola dotyku w pikselach CSS; CSS i renderer uwzględniają ograniczenie ruchu. |
| `src/audio.ts`, `public/voice/` | Dźwięki i muzyka powstają w Web Audio, narracja to lokalne MP3 uruchamiane po geście. Głos przycisza tło. Nie ma nagrywania, rozpoznawania mowy ani połączenia z usługą syntezy w czasie gry. |
| `tools/cache.mjs`, `tools/sw.ts` | Po Vite powstają `licenses.txt`, lista plików do pobrania i `sw.js`. Generator skanuje wyłącznie katalog wyjściowy `dist` albo `dist-pages`, nie korzeń repozytorium. Pamięć offline obejmuje pliki gry w zakresie tej aplikacji, nie kod źródłowy, pliki npm ani stan rozgrywki. |

`Board` jest unią rozróżnianą po fazie: w `packing` można wybrać tylko bao z listkiem; w `checked` lub `closed` nie ma aktywnego wyboru. `Action` rozróżnia m.in. stuknięcie, przeciąganie z dwiema pozycjami, sprawdzenie, cofnięcie, pomoc i restart. Sprawdzenie `never` wymaga obsługi nowej akcji. Ruch przenosi to samo bao między koszykiem a tacką na wolne miejsce. Zatwierdzone zmiany trafiają do historii; samo zaznaczenie i wskazówki nie czynią ruchu nieodwracalnym.

Kompilator działa w trybie `strict`, z `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` i sprawdzaniem zwrotów. `tsconfig.logic.json` ogranicza reguły do ES2022 bez DOM, `tsconfig.worker.json` sprawdza workera z biblioteką WebWorker, a główny `tsconfig.json` sprawdza aplikację i kontrakty testowe. Typowanie nie zastępuje testu osiągalności celu ani kontroli sensu poleceń, nagrań i układu na urządzeniu.

## Przykład: dostawa `9 + 4`

W źródłach jest to przypadek testowy, **nie druga opublikowana misja**. Współdzieli tę samą planszę, modele i zasady, więc nie wymaga zmian w Three.js.

1. W `src/missions.ts` utwórz wariant `ninePlusFour` na podstawie `eightPlusFive`. Ustaw `initial` na 9, `delivery` na 4, zachowaj cel `fillBasket` i sprawdź definicję przez `satisfies Mission`.
2. Przed włączeniem wariantu zmień podpisy i odpowiadające im MP3 w `public/voice/` dla `found`, `show` i `done`: szukamy czwórki, a po ruchu jedna bułka jest w koszyku i trzy na tacce. Nie nadpisuj nagrań działającej misji. Zmień również każde inne polecenie, którego sens zmienia nowy cel.
3. Rozszerz testy w `tests/game.test.ts`: przed ruchem `9 + 4 = ?`, po przeniesieniu i sprawdzeniu `9 + 4 = 10 + 3 = 13`, cztery różne listki do odnalezienia, bez utraty sztuki. Sprawdź cofnięcie i nagrania. Jeśli chcesz uruchomić wariant, wybierz go w imporcie `src/main.ts`.
4. Jeśli zmieniasz cel, np. na pozostawienie czterech sztuk na tacce, zachowaj czysty `ready` i dopasuj wskazówki, bo pełny koszyk nie musi już oznaczać sukcesu. Nowy rodzaj ruchu wymaga dodania przypadku w `Action` oraz w `reduce`. Inny układ, np. dostawa sześciu, wymaga najpierw rozszerzenia kontraktu pojemności, testów i widoku.
5. Zbuduj wersję docelową i przejdź [testy dotyku, głosu i offline](tablet-i-testy.md). Nie publikuj samej zmiany liczb ani przykładu z testu jako gotowej misji.

## Zasoby

`src/chef.svg` to rysunek kucharza, a opcjonalne `npm run paint` generuje tła przez `tools/paint.mjs`. Zwykła kompilacja korzysta z gotowych tekstur i nagrań. Licencje Three.js, Nunito i Baloo 2 znajdują się w [licenses.txt](../licenses.txt).

Głos przygotowano lokalnie przy użyciu Piper 1.9.2 i modelu [pl_PL-gosia-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/gosia/medium). Opcjonalna regeneracja z katalogu głównego: po zainstalowaniu Piper i FFmpeg uruchom `python3 tools/voice.py /ścieżka/do/pl_PL-gosia-medium.onnx`; odpowiadający plik `.onnx.json` musi być obok modelu. Po zmianie podpisów zaktualizuj teksty generatora lub wygeneruj odpowiadające im nagrania wariantu i zweryfikuj odsłuch. Model nie jest dystrybuowany z grą.
