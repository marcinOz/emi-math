# Tablet, głos, offline i testy

[Wróć do README](../README.md) · [Budowanie i wydawanie](wydania.md)

## Gra na tablecie

- Otwórz [wersję publiczną](https://marcinoz.github.io/emi-math/) w przeglądarce z WebGL 2 i dźwiękiem HTML5. Jeśli pojawi się komunikat o braku WebGL 2, sprawdź inną obsługiwaną przeglądarkę na tym urządzeniu. Wydanie nie ma płaskiego trybu zastępczego.
- Stuknij wyspę, pracownię, kuchnię albo dymek, aby uruchomić lub powtórzyć głos. Przeglądarka zwykle wymaga gestu do odtwarzania. Narracja jest po polsku, ma podpisy, a muzyka cichnie podczas mowy. Przycisk głośnika wycisza narrację i efekty; gra pozostaje możliwa bez dźwięku.
- Stuknij bao i wolne miejsce. Przeciąganie to skrót, nie warunek. Gra ma przyciski HTML z opisami, reaguje na zmianę orientacji i uwzględnia ustawienie ograniczenia ruchu. Nie wymaga długiego przytrzymania, gestów wielopalczastych ani klawiatury.
- Do offline potrzebne jest pierwsze pełne pobranie z HTTPS, zanim wyłączysz sieć. Następnie otwieraj ten sam adres w tym samym profilu. W trybie prywatnym, po usunięciu danych witryny lub po zmianie urządzenia pobranie może być potrzebne ponownie. Nie otwieraj `index.html` z dysku ani ze zwykłego HTTP pod adresem LAN. Lokalny `localhost` lub `127.0.0.1` na urządzeniu uruchamiającym test to wyjątek przeglądarek dla podglądu.
- Odświeżenie wraca na ekran tytułowy i nie wznawia planszy kuchni. Wygląd, pamiątki i trzy zapisy zostają na urządzeniu. Po aktualizacji zamknij wszystkie karty z grą, aby nowa wersja mogła przejąć obsługę. Wyczyszczenie danych witryny usuwa kopię offline.

## Testy z katalogu głównego

Zacznij od `npm ci` i `npm test`. Do prób gotowych paczek zbuduj `npm run build` i `npm run build:pages`. `npm run dev` korzysta z `src/index.html` i służy do szybkich testów podczas zmian; offline sprawdzaj w podglądzie skompilowanej paczki, nie w trybie dev.

| Polecenie lub plik | Co sprawdza |
|---|---|
| `npm test` | Uruchamia wszystkie trzy kontrole TypeScript i testy reguł przez `node:test`. Sprawdza karteczkę, przewidywanie, pasek kroków, niepoprawne gesty, równanie, zachowanie identyfikatorów bao, cofanie, podpowiedź wolnych miejsc, pokaz jednego ruchu, zablokowane pakowanie, restart z potwierdzeniem, nagrania, palety bao mango, jagód i matchy, zamówienia `8 + 5`, `9 + 3`, `7 + 3`, `6 + 4`, `9 + 5` i `9 + 6` oraz Parowary piętrowe `16`, `12` i `20`, w tym pakowanie, rozpakowanie i zachowanie liczby. |
| `tests/contracts.ts` | Negatywne kontrakty kompilacji: m.in. dostawa ponad 5, pole poza planszą, przeciąganie bez celu oraz wybrane bao w zamkniętym koszyku. `@ts-expect-error` wykrywa poluzowanie kontraktu. |
| `npm run tablet:pages` | Startuje własny lokalny podgląd `dist-pages` pod `/emi-math/`. Używa Playwright i zainstalowanego Google Chrome do prób karteczki, dotyku, cofania, anulowania, zmiany orientacji, wymiarów pól, głosu i wyciszenia. Sprawdza brak plików źródłowych w pamięci offline i przechodzi misję trzy razy offline, weryfikując głos, zakres bajtów MP3 (HTTP 206) oraz zapakowanie po odnalezieniu listków. |
| `npm run tablet` | Odpowiednik dla `dist` z nagłówkami `firebase.json`, lokalnie bez wdrożenia. Opcjonalny argument wskazuje rozpakowaną paczkę z `firebase.json` i `dist`; w `tablet:pages` argument wskazuje katalog z samym statycznym buildem. |
| `URL=http://127.0.0.1:4173 node tests/screens.mjs` | Przy działającym podglądzie zapisuje kadry do `test-results/`. |
| `URL=http://127.0.0.1:4173 node tests/frames.mjs` | Przez minutę mierzy odstępy między klatkami przy aktywnej scenie. Podaje średnie FPS, percentyl 95 i udział odstępów do 34 ms. Nie mierzy czasu rozwiązania przez gracza. |

Dla dwóch ostatnich skryptów przy podglądzie Pages ustaw w `URL` także `/emi-math/`. Nie publikuj plików z `test-results/`. Aby zweryfikować gotową paczkę, wykonaj `npm run tablet:pages -- /ścieżka/do/statycznych-plików` albo `npm run tablet -- /ścieżka/do/paczki-root`.

## Kryteria odbioru na tablecie

To cele projektu. Publicznie sprawdzono działanie bez logowania, pełną misję i ponowne przejście offline w Chrome. Nie zastępuje to pomiaru na docelowym tablecie. Próbę przeprowadź w pionie i poziomie, z etui jeśli jest używane.

| Obszar | Próba i próg |
|---|---|
| Kadr i matematyka | Sprawdź `8 + 5`, `9 + 3` i `10 + 2` przed zamknięciem w obu orientacjach (sześć ujęć), również bez koloru. Widać 10 gniazd, 13 osobnych bao i 5 listków. Niczego nie zasłania para, rant ani interfejs. Kontrast cyfr co najmniej 4,5:1, obrysu wyboru co najmniej 3:1. |
| Dotyk | Cele co najmniej 56 × 56 pikseli CSS i odstępy co najmniej 8 pikseli. Na 20 celowych stuknięć przy krawędziach minimum 19 trafień w każdej orientacji. Anuluj dotyk, stuknij tło, obróć tablet podczas wyboru: zero podwójnych ruchów i zmian po anulowaniu. Dziecko może samodzielnie przesunąć i cofnąć bao. |
| Reakcja i płynność | Na początku i po 10 minutach wykonaj dwie aktywne próby po 60 sekund z głosem i parą. W każdej co najmniej 95% dotknięć daje widoczną reakcję do 100 ms. Cel to 60 FPS, minimum średnio 30 FPS i co najmniej 95% odstępów nie dłuższych niż 34 ms. Bez utraty obrazu i stanu. |
| Offline i ciągłość | Po pełnym pobraniu trzy razy otwórz grę w trybie samolotowym. Przejdź misję z głosem, sprawdź wyciszanie, obrót, uśpienie i wznowienie bez przeładowania. Obraz i zapis muszą odpowiadać planszy. Nie może być zależności od plików spoza aplikacji. |

Jeśli tablet nie daje rady, najpierw obniż rozdzielczość renderowania 3D, uprość cienie na rzecz tekstur, współdziel modele i ogranicz parę. Nie zmniejszaj przycisków ani ostrości HTML. Powtórz pomiar. Gdy problemem jest brak WebGL 2 lub utrzymująca się niska płynność, odłóż drugą dioramę i wróć do decyzji o zgodności lub dekoracjach.
