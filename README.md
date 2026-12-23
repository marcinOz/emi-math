# Emi Math — Festiwal na Wyspach Pary

Cztery autorskie światy 3D, w których matematyka jest częścią zabawy: pakowania bao, ustawiania koncertu, warzenia eliksirów i wytyczania trasy. Można przewidzieć skutek, wykonać ruch, cofnąć go i zobaczyć, jak układ odpowiada zapisowi matematycznemu.

## Cztery krainy

| Kraina                                                                                    | Co robimy i czego się uczymy                                                                                                                                                               | Stan                                                                                                      |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| [Kuchnia Obłoczków](docs/swiaty-i-misje.md#kuchnia-obłoczków)                             | Emi prowadzi restaurację, przyjmuje zamówienia, liczy ceny i przygotowuje bao.                                                                                                             | **Nowa restauracja w źródłach.** Próba na docelowym tablecie i obserwacja dziecka pozostają do wykonania. |
| [Scena Iskier](docs/swiaty-i-misje.md#scena-iskier)                                       | Łowczynie zakłóceń naprawiają magiczny koncert pop. Układamy rytmy, liczymy skokami, budujemy szyki, dzielimy rekwizyty i odkrywamy podzielność, liczby pierwsze oraz strategię gry w Nim. | **Plan.** Pierwsze misje po odbiorze kuchni.                                                              |
| [Pracownia Eliksirów i Równowagi](docs/swiaty-i-misje.md#pracownia-eliksirów-i-równowagi) | Na szalkach przywracamy równowagę i rozwiązujemy równania; przy stole odmierzamy eliksiry, skalujemy przepisy i planujemy czas według zegara, kalendarza i cyfr rzymskich.                 | **Plan.** Kandydat do prototypu po próbie domowej.                                                        |
| [Mapa Polany i Lotów](docs/swiaty-i-misje.md#mapa-polany-i-lotów)                         | Kucyki prowadzą loty nad polaną przyjaźni. Kodujemy trasę, składamy figury, sortujemy po cechach, odbijamy skrzydła w lustrze i planujemy teren na siatce.                                 | **Plan.** Kandydat do prototypu po próbie domowej.                                                        |

[Pełny opis czterech krain i misji](docs/swiaty-i-misje.md) zawiera dla każdej krainy oprawę 3D, ruch, zakres klasy I, ścieżkę wyzwań dla klas IV–VI i sposób przejścia od ruchu do symboli.

## Jak grać

Kod źródłowy zawiera nową Restaurację Emi. [Publiczna gra na GitHub Pages](https://marcinoz.github.io/emi-math/) korzysta z poprzedniego, oddzielnie opublikowanego buildu i może nadal pokazywać dawną kuchnię. Lokalny build nie publikuje zmian.

1. Otwórz grę na urządzeniu z WebGL 2. Wybierz lub utwórz zapis, dostosuj wygląd Emi i przejdź z wyspy do kuchni.
2. Dotknij pandy, a potem kasy. Panda zamawia dwa bao mango i jedno jagodowe. Menu pokazuje ceny 2, 3 i 5 monet. Dodawaj monety w kasie i sprawdź cenę. Pomyłkę można poprawić.
3. Wybierz stoisko, aby Emi do niego podeszła. Pobieraj bao na tackę, która mieści sześć sztuk. Przenoś je do parowaru o dziesięciu miejscach i ugotuj.
4. Przy pakowaniu wkładaj gotowe bao do pudełka. Wróć do lady i wybierz **Gotowe!**. Niewłaściwe przedmioty można wyjąć, a brakujące donieść. Za właściwą dostawę restauracja otrzymuje monety.
5. Po obsłużeniu gościa możesz ponowić scenariusz jednego gościa albo zaprosić pandę i kotka. Ich zamówienia można gotować osobno lub we wspólnej partii i później rozdzielić. Przycisk z żarówką uruchamia pomoc, a `↶` cofa ruchy przygotowania.

Polska narracja ma podpisy i jest dostępna po geście. Głośnik wycisza dźwięk. Po pełnym pobraniu z HTTPS otwieraj ten sam adres i profil przeglądarki do gry offline. Wygląd, pamiątki i saldo są lokalne. Niedokończona runda nie jest wznawiana po przeładowaniu. [Warunki prób na tablecie](docs/tablet-i-testy.md).

## Uruchomienie lokalne

Użyj Node.js 22.13+ lub zgodnej nowszej wersji LTS. Polecenia uruchamiaj z katalogu głównego tego repozytorium:

```sh
npm ci
npm test
npm run dev
```

Otwórz adres podany przez Vite, zwykle `http://localhost:5173/`. Tryb dev nie rejestruje service workera. Do sprawdzenia offline użyj `npm run build` i `npm run preview` albo `npm run build:pages` i `npm run preview:pages` (adres z końcówką `/emi-math/`).

## Dokumentacja

| Dokument                                                  | Co w nim znajdziesz                                                                      |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [Światy i misje](docs/swiaty-i-misje.md)                  | Konkretne zadania i rosnący poziom wyzwań w każdej z czterech krain.                     |
| [Plan gry i mapa rozwoju](docs/plan-gry.md)               | Zakres wydania, pierwsze misje w harmonogramie i warunki rozbudowy.                      |
| [Pedagogika i próba domowa](docs/pedagogika.md)           | Zabawy poza ekranem, obserwacja strategii i źródła badawcze.                             |
| [Tablet i testy](docs/tablet-i-testy.md)                  | Obsługa dotykiem, polski głos, offline, testy automatyczne i kryteria odbioru.           |
| [Oprawa graficzna](docs/restaurant-art-direction.md) | Kolory, postacie i materiały zabawkowej restauracji. |
| [Wskazówki](docs/restaurant-guidance.md) | Pierwsze zamówienie i stopniowe wycofywanie pomocy. |
| [Projekt restauracji](docs/restaurant-design.md)          | Pętla obsługi gościa i zasady zabawy.                                                    |
| [Kontrakt restauracji](docs/restaurant-architecture.md)   | Stan, akcje, spójność przedmiotów i zapisu.                                              |
| [Architektura i rozszerzanie misji](docs/architektura.md) | TypeScript, reguły restauracji, zapis, Three.js i zasoby.                                |
| [Budowanie i wydawanie](docs/wydania.md)                  | Odtworzenie pakietów, wydanie na GitHub Pages, wycofanie wersji i plan Firebase Hosting. |
| [Prywatność](docs/prywatnosc.md)                          | Co gra robi dziś i zasady ewentualnego lokalnego zapisu.                                 |

## Co zawiera to repozytorium

Repozytorium zawiera **źródła, dokumentację i osobny statyczny build GitHub Pages**. Build w korzeniu przedstawia poprzednią wersję kuchni, dopóki nowa wersja nie zostanie przygotowana i opublikowana. [Kod i szablon wejściowy Vite](src/) oraz [zasoby źródłowe](public/) są oddzielone od gotowej gry. Główny `index.html`, `assets/`, `voice/`, `sw.js` i pozostałe pliki wydania w korzeniu obsługują publiczną grę. Lokalna kompilacja zapisuje wynik wyłącznie do ignorowanych `dist/` lub `dist-pages/`; nie podmienia wdrożenia.

Do pracy ze źródłami służą [testy](tests/), [narzędzia](tools/), `package.json`, blokada zależności i konfiguracje TypeScript oraz Vite. [Instrukcja wydawania](docs/wydania.md#github-pages-bieżący-sposób-publikacji) wyjaśnia, kiedy i jak podmienić pliki opublikowanego buildu.

Źródła zawierają nową restaurację. Pozostałe krainy i rozwinięcia restauracji są planem. Gra zapisuje lokalnie wygląd, pamiątki, ukończenia i saldo. [Licencje dołączonych bibliotek i fontów](licenses.txt).
