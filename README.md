# Emi Math — Festiwal na Wyspach Pary

Cztery autorskie światy 3D, w których matematyka jest częścią zabawy: pakowania bao, ustawiania koncertu, warzenia eliksirów i wytyczania trasy. Można przewidzieć skutek, wykonać ruch, cofnąć go i zobaczyć, jak układ odpowiada zapisowi matematycznemu.

## Cztery krainy

| Kraina | Co robimy i czego się uczymy | Stan |
|---|---|---|
| [Kuchnia Obłoczków](docs/swiaty-i-misje.md#kuchnia-obłoczków) | W przytulnej kuchni pakujemy miękkie bao. Ramka dziesiątkowa prowadzi do parowarów piętrowych, cen i reszty, ułamków, kombinacji smaków i minek oraz przewidywania zawartości koszyków. | **Działają zamówienia `8 + 5`, `9 + 4`, `7 + 3`, `6 + 4`, `9 + 5` i `7 + 6` oraz Parowary piętrowe `16`, `12` i `20`.** Reszta w planie. |
| [Scena Iskier](docs/swiaty-i-misje.md#scena-iskier) | Łowczynie zakłóceń naprawiają magiczny koncert pop. Układamy rytmy, liczymy skokami, budujemy szyki, dzielimy rekwizyty i odkrywamy podzielność, liczby pierwsze oraz strategię gry w Nim. | **Plan.** Pierwsze misje po odbiorze kuchni. |
| [Pracownia Eliksirów i Równowagi](docs/swiaty-i-misje.md#pracownia-eliksirów-i-równowagi) | Na szalkach przywracamy równowagę i rozwiązujemy równania; przy stole odmierzamy eliksiry, skalujemy przepisy i planujemy czas według zegara, kalendarza i cyfr rzymskich. | **Plan.** Kandydat do prototypu po próbie domowej. |
| [Mapa Polany i Lotów](docs/swiaty-i-misje.md#mapa-polany-i-lotów) | Kucyki prowadzą loty nad polaną przyjaźni. Kodujemy trasę, składamy figury, sortujemy po cechach, odbijamy skrzydła w lustrze i planujemy teren na siatce. | **Plan.** Kandydat do prototypu po próbie domowej. |

[Pełny opis czterech krain i misji](docs/swiaty-i-misje.md) zawiera dla każdej krainy oprawę 3D, ruch, zakres klasy I, ścieżkę wyzwań dla klas IV–VI i sposób przejścia od ruchu do symboli.

## Jak grać

[Zagraj w Festiwal na Wyspach Pary](https://marcinoz.github.io/emi-math/) na tablecie lub komputerze z przeglądarką obsługującą WebGL 2. Gra jest po polsku, bez logowania. Po pierwszym pełnym pobraniu działa również offline.

1. Gra otwiera ekran tytułowy **Festiwal na Wyspach Pary**. Jeśli jest zapis, widać **Kontynuuj** oraz postać z przyjacielem. **Zapisy gry** pokazują trzy miejsca: zajęte przygody i wolne **Nowa przygoda**. Nowy start bierze wolny zapis i nie nadpisuje istniejącego. Usunięcie zapisu wymaga dwóch kroków i przytrzymania, a **Zostaw zapis** jest bezpiecznym wyborem. Przy pierwszym uruchomieniu wybierz fryzurę, kolor włosów, kolor oczu, kolor stroju i przyjaciela. Nie trzeba nic wpisywać. Potem otwiera się wyspa festiwalu. Stuknij **Kuchnię Obłoczków**, żeby pomóc. Z wyspy można wrócić na ekran tytułowy przyciskiem domku. Pozostałe krainy są widoczne i spokojne; jeszcze nie są otwarte.
2. W kuchni wybierz **Zamówienia** albo **Parowary piętrowe**. W parowarach ułóż `16`, `12` albo `20` bao: pełne piętro mieści 10, reszta zostaje luźna. Możesz rozpakować piętro i zobaczyć, że bao jest tyle samo. Przy zamówieniach kucharz podaje karteczkę. Najpierw zgadnij, ile bao będzie razem: wybierz liczbę albo **Nie wiem**. Wybrany typ zostaje widoczny przez rundę. Po rozwiązaniu zamówienia gra pokazuje, czy typ się zgadzał.
3. Stuknij bao z listkiem, a potem wolne gniazdo w koszyku. Pasek pokazuje trzy kroki. Możesz też przeciągać lub cofnąć ruch. Dymek i głos prowadzą przez kolejne kroki, przycisk `?` podpowiada, a głośnik wyłącza dźwięk.
4. Gdy koszyk jest pełny, wybierz **Sprawdź**. Wskaż bao z listkiem w koszyku i na tacce. Przy `8 + 5` zobaczysz `2 + 3 = 5`, przy `9 + 4` — `1 + 3 = 4`, przy `9 + 5` — `1 + 4 = 5`, przy `7 + 6` — `3 + 3 = 6`, a przy `7 + 3` i `6 + 4` wszystkie listki są w koszyku.
5. Dopiero po tym odkryciu możesz wybrać **Zapakuj**. U góry kuchni widać wszystkie sześć zamówień: `8 + 5` mango, `9 + 4` jagody, `7 + 3` matcha, `6 + 4` mango, `9 + 5` jagody i `7 + 6` matcha. Możesz stuknąć dowolną karteczkę i od razu ją przygotować. Bao mango są złociste, bao jagodowe lawendowe, a bao matcha pastelowo zielone; listek dostawy zostaje wyraźny na każdym smaku. Po jednym zamówieniu możesz wziąć następne albo wrócić na wyspę. Prezent kucharza — czapka, przypinka i fartuszek — pojawia się po ukończeniu trzech różnych zamówień. Wtedy widać ekran **Udało Ci się!** i możesz założyć pamiątki. Wcześniejsze wyjście nie daje prezentu. Strzałka w kuchni pyta, czy wrócić na wyspę. Odświeżenie wraca na ekran tytułowy. Na urządzeniu zostają trzy zapisy z ukończonymi zamówieniami, wyglądem i pamiątkami.

Na pierwsze uruchomienie włącz sieć i daj grze pobrać zasoby. Do gry offline otwieraj ten sam adres w tym samym profilu przeglądarki. [Wskazówki dla tabletu, dźwięku i offline](docs/tablet-i-testy.md).

## Uruchomienie lokalne

Użyj Node.js 22.13+ lub zgodnej nowszej wersji LTS. Polecenia uruchamiaj z katalogu głównego tego repozytorium:

```sh
npm ci
npm test
npm run dev
```

Otwórz adres podany przez Vite, zwykle `http://localhost:5173/`. Tryb dev nie rejestruje service workera. Do sprawdzenia offline użyj `npm run build` i `npm run preview` albo `npm run build:pages` i `npm run preview:pages` (adres z końcówką `/emi-math/`).

## Dokumentacja

| Dokument | Co w nim znajdziesz |
|---|---|
| [Światy i misje](docs/swiaty-i-misje.md) | Konkretne zadania i rosnący poziom wyzwań w każdej z czterech krain. |
| [Plan gry i mapa rozwoju](docs/plan-gry.md) | Zakres wydania, pierwsze misje w harmonogramie i warunki rozbudowy. |
| [Pedagogika i próba domowa](docs/pedagogika.md) | Ruch `8 + 5`, zabawy poza ekranem, obserwacja strategii i źródła badawcze. |
| [Tablet i testy](docs/tablet-i-testy.md) | Obsługa dotykiem, polski głos, offline, testy automatyczne i kryteria odbioru. |
| [Architektura i rozszerzanie misji](docs/architektura.md) | TypeScript, reguły gry, Three.js, zasoby i przykład `9 + 4`. |
| [Budowanie i wydawanie](docs/wydania.md) | Odtworzenie pakietów, wydanie na GitHub Pages, wycofanie wersji i plan Firebase Hosting. |
| [Prywatność](docs/prywatnosc.md) | Co gra robi dziś i zasady ewentualnego lokalnego zapisu. |

## Co zawiera to repozytorium

Gałąź `main` zawiera **pełne źródła, dokumentację i bieżący statyczny build GitHub Pages**. [Kod i szablon wejściowy Vite](src/) oraz [zasoby źródłowe](public/) są oddzielone od gotowej gry. Główny `index.html`, `assets/`, `voice/`, `sw.js` i pozostałe pliki wydania w korzeniu obsługują publiczną grę. Lokalna kompilacja zapisuje wynik wyłącznie do ignorowanych `dist/` lub `dist-pages/`; nie podmienia wdrożenia.

Do pracy ze źródłami służą [testy](tests/), [narzędzia](tools/), `package.json`, blokada zależności i konfiguracje TypeScript oraz Vite. [Instrukcja wydawania](docs/wydania.md#github-pages-bieżący-sposób-publikacji) wyjaśnia, kiedy i jak podmienić pliki opublikowanego buildu.

W kuchni działają zamówienia `8 + 5`, `9 + 4`, `7 + 3`, `6 + 4`, `9 + 5` i `7 + 6` oraz Parowary piętrowe `16`, `12` i `20`. Wyspa festiwalu jest ekranem startowym. Pozostałe krainy i misje są planem. Gra zapisuje na urządzeniu ukończone karteczki i parowary, wygląd organizatorki i pamiątki. [Licencje dołączonych bibliotek i fontów](licenses.txt).
