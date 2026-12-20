# Architektura i rozszerzanie misji

[Wróć do README](../README.md) · [Testy](tablet-i-testy.md#testy-z-katalogu-głównego)

## Źródła i build w jednym repozytorium

Vite bierze [szablon `src/index.html`](../src/index.html) oraz moduły z `src/`; nie kompiluje głównego `index.html` obsługiwanego przez GitHub Pages. [Konfiguracja Vite](../vite.config.mjs) wskazuje `src/` jako katalog wejściowy, `public/` jako źródło statycznych zasobów i umieszcza wynik poza obiema ścieżkami w `dist/` albo `dist-pages/`. Tryb `pages` ustawia bazę `/emi-math/`, a pozostałe tryby używają `/`. Polecenia npm uruchamia się z katalogu głównego.

## Jeden stan, oddzielne warstwy

| Warstwa | Odpowiedzialność |
|---|---|
| `src/missions.ts` | Definicje misji i zakresy: koszyk 10 miejsc, tacka 6, `Slot` wynika z listy 16 pozycji. `Mission` przyjmuje start 5–9, dostawę 1–6, czysty warunek `ready` na `Counts` oraz komplet podpisów i nazw nagrań dla wszystkich `Cue`. Nazwa nagrania musi kończyć się na `.mp3`. Kuchnia ma sześć zamówień: `eightPlusFive`, `ninePlusThree`, `sevenPlusThree`, `sixPlusFour`, `ninePlusFive` i `ninePlusSix`. `src/steamers.ts` i `src/steamer-game.ts` prowadzą Parowary piętrowe `16`, `12` i `20`: pakowanie do ramki 2×5, zamykanie pełnego piętra i rozpakowanie bez zmiany liczby bao. |
| `src/game.ts` | `initial` buduje stan i odrzuca cel nieosiągalny przy danej pojemności. Czysty i deterministyczny `reduce` przyjmuje `Game` i `Action`, zwraca nowy stan bez DOM, Three.js, zegara, losowości czy I/O. `counts`, `equation`, `split`, `stepOf` i `slotInfo` czytają tę samą planszę co akcje. |
| `src/main.ts` | Prowadzi ekran tytułowy, zapisy gry, pracownię wyglądu, wyspę festiwalu, kuchnię i pamiątki. W kuchni obsługuje karteczkę, przewidywanie, pakowanie i wybór po dostawie, wywołuje `reduce`, synchronizuje scenę, równanie, podpisy i głos. Przerwanie gestu nie wykonuje ruchu. Przeładowanie wraca na ekran tytułowy. Zapis wyglądu, ukończonych karteczek i pamiątek trafia tylko do `localStorage`. |
| `src/festival.ts`, `src/saves.ts`, `src/look.ts`, `src/festival-ui.ts`, `src/title-ui.ts` | Lokalny zapis festiwalu w trzech slotach, migracja starego pojedynczego zapisu, malowane postacie, przyjaciele i pamiątki oraz składanie ekranów tytułu, zapisów, wyspy, pracowni i prezentu. Kolor włosów i oczu powstaje z masek i przemalowania zachowującego światłocień. Pasek kuchni pokazuje wszystkie sześć zamówień i pozwala wybrać dowolne z nich. Pamiątki kucharza — czapka, przypinka i fartuszek — pojawiają się po ukończeniu trzech różnych zamówień. Powtórka nie daje drugiej pamiątki. Wyjście przed końcem rundy nie przyznaje prezentu. Nowy start zajmuje wolny slot i nie nadpisuje istniejącego zapisu. |
| `src/view.ts`, `src/art.ts`, `src/bao-look.ts`, `src/style.css` | Three.js i WebGL 2 rysują dioramę z kamery ortograficznej. Geometria bao i część tekstur powstają proceduralnie; tła są statyczne. Palety w `bao-look.ts` nadają bao mango złocisty kolor, bao jagodowym lawendowy, a bao matcha pastelową zieleń, z kremowym rantem listka dostawy. Renderer odczytuje identyfikatory i układ, nie ustala reguł. Przyciski HTML nad sceną wyznaczają pola dotyku w pikselach CSS; CSS i renderer uwzględniają ograniczenie ruchu. |
| `src/audio.ts`, `public/voice/` | Dźwięki i muzyka powstają w Web Audio, narracja to lokalne MP3 uruchamiane po geście. Głos przycisza tło. Nie ma nagrywania, rozpoznawania mowy ani połączenia z usługą syntezy w czasie gry. |
| `tools/cache.mjs`, `tools/sw.ts` | Po Vite powstają `licenses.txt`, lista plików do pobrania i `sw.js`. Generator skanuje wyłącznie katalog wyjściowy `dist` albo `dist-pages`, nie korzeń repozytorium. Pamięć offline obejmuje pliki gry w zakresie tej aplikacji, nie kod źródłowy, pliki npm ani stan rozgrywki. |

`Board` jest unią rozróżnianą po fazie: w `packing` można wybrać tylko bao z listkiem; w `checked`, `celebrate` lub `closed` nie ma aktywnego wyboru. `Action` rozróżnia m.in. start karteczki, przewidywanie, stuknięcie, przeciąganie z dwiema pozycjami, sprawdzenie, pokaz jednego ruchu, cofnięcie, pomoc, dostawę i restart. Sprawdzenie `never` wymaga obsługi nowej akcji. Ruch przenosi to samo bao między koszykiem a tacką na wolne miejsce. Zatwierdzone zmiany trafiają do historii; samo zaznaczenie i wskazówki nie czynią ruchu nieodwracalnym. **Zapakuj** działa dopiero w fazie `celebrate`.

Kompilator działa w trybie `strict`, z `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` i sprawdzaniem zwrotów. `tsconfig.logic.json` ogranicza reguły do ES2022 bez DOM, `tsconfig.worker.json` sprawdza workera z biblioteką WebWorker, a główny `tsconfig.json` sprawdza aplikację i kontrakty testowe. Typowanie nie zastępuje testu osiągalności celu ani kontroli sensu poleceń, nagrań i układu na urządzeniu.

## Zamówienia `9 + 3`, `7 + 3`, `6 + 4`, `9 + 5` i `9 + 6`

Wszystkie warianty współdzielą planszę, modele i zasady z `8 + 5`.

1. W `src/missions.ts` `ninePlusThree` ma start 9 i dostawę 3; `sevenPlusThree` ma start 7 i dostawę 3; `sixPlusFour` ma start 6 i dostawę 4; `ninePlusFive` ma start 9 i dostawę 5; `ninePlusSix` ma start 9 i dostawę 6. Cel zostaje `fillBasket`. Tacka ma sześć miejsc. Przy dostawie do 5 bao zostaje dotychczasowy układ 3+2; przy sześciu bao tacka układa 2×3. Przyciski przewidywania zostają w rosnącej kolejności, ale poprawna liczba ląduje raz w pierwszym, raz w środkowym i raz w trzecim polu.
2. Każde zamówienie ma własną karteczkę oraz nagranie `found`. Przy `9 + 3` jedna bułka jest w koszyku i dwie na tacce. Przy `9 + 5` jedna jest w koszyku i cztery na tacce. Przy `9 + 6` jedna jest w koszyku i pięć na tacce. Przy `7 + 3` i `6 + 4` wszystkie listki mieszczą się w koszyku. Po odkryciu listków dymek kucharza mówi o typie dziecka: trafiony, inna liczba albo **Nie wiem**.
3. Testy w `tests/game.test.ts` sprawdzają karteczkę, przewidywanie, pasek kroków, podpowiedź wolnych miejsc, zablokowane **Zapakuj**, rozkłady `1 + 3`, `1 + 4` i `3 + 3` oraz dokładne `7 + 3 = 10` i `6 + 4 = 10`.
4. Jeśli zmieniasz cel, np. na pozostawienie czterech sztuk na tacce, zachowaj czysty `ready` i dopasuj wskazówki, bo pełny koszyk nie musi już oznaczać sukcesu. Nowy rodzaj ruchu wymaga dodania przypadku w `Action` oraz w `reduce`. Dostawa większa niż sześć wymaga kolejnego rozszerzenia kontraktu pojemności, testów i widoku.
5. Zbuduj wersję docelową i przejdź [testy dotyku, głosu i offline](tablet-i-testy.md).

## Zasoby

`src/chef.svg` to rysunek kucharza, a opcjonalne `npm run paint` generuje tła przez `tools/paint.mjs`. Malowane postacie, przyjaciele, pamiątki i maski włosów leżą w `public/art/`. Maski odtwarza `node tools/masks.mjs`. Zwykła kompilacja korzysta z gotowych tekstur i nagrań. Licencje Three.js, Nunito i Baloo 2 znajdują się w [licenses.txt](../licenses.txt).

Głos przygotowano lokalnie przy użyciu Piper 1.9.2 i modelu [pl_PL-gosia-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/gosia/medium). Opcjonalna regeneracja z katalogu głównego: po zainstalowaniu Piper i FFmpeg uruchom `python3 tools/voice.py /ścieżka/do/pl_PL-gosia-medium.onnx`; odpowiadający plik `.onnx.json` musi być obok modelu. Po zmianie podpisów zaktualizuj teksty generatora lub wygeneruj odpowiadające im nagrania wariantu i zweryfikuj odsłuch. Model nie jest dystrybuowany z grą.
