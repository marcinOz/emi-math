# Emi Math — Kuchnia Obłoczków

[Zagraj w Dostawę bao](https://marcinoz.github.io/emi-math/) na tablecie lub komputerze z przeglądarką obsługującą WebGL 2. Gra jest po polsku, bez logowania. Po pierwszym pełnym pobraniu działa również offline.

## Jak grać

1. W koszyku jest osiem bao, na tacce pięć z listkiem. Czy wszystkie się zmieszczą?
2. Stuknij bao z listkiem, a potem wolne gniazdo w koszyku. Możesz też przeciągać lub cofnąć ruch. Dymek powtarza polecenie, przycisk `?` podpowiada, a głośnik wyłącza dźwięk.
3. Gdy koszyk jest pełny, wybierz **Sprawdź**. Zobaczysz `8 + 5 = 10 + 3 = 13`. Wskaż wszystkie pięć bao z listkiem: dwa w koszyku i trzy na tacce. Możesz zamknąć i ponownie otworzyć koszyk.
4. Aby zagrać od początku, stuknij strzałkę powrotu dwa razy. Odświeżenie także rozpoczyna nową misję. Gra nie zapisuje postępów.

Na pierwsze uruchomienie włącz sieć i daj grze pobrać zasoby. Do gry offline otwieraj ten sam adres w tym samym profilu przeglądarki. [Wskazówki dla tabletu, dźwięku i offline](docs/tablet-i-testy.md).

## Dokumentacja

| Dokument | Co w nim znajdziesz |
|---|---|
| [Plan gry i mapa rozwoju](docs/plan-gry.md) | Cztery autorskie motywy, plan misji, etapy i warunki rozszerzenia. |
| [Pedagogika i próba domowa](docs/pedagogika.md) | Ruch `8 + 5`, zabawy poza ekranem, obserwacja strategii i źródła badawcze. |
| [Tablet i testy](docs/tablet-i-testy.md) | Obsługa dotykiem, polski głos, offline, testy automatyczne i kryteria odbioru. |
| [Architektura i rozszerzanie misji](docs/architektura.md) | TypeScript, reguły gry, Three.js, zasoby i przykład `9 + 4`. |
| [Budowanie i wydawanie](docs/wydania.md) | Odtworzenie pakietów, wydanie na GitHub Pages, wycofanie wersji i plan Firebase Hosting. |
| [Prywatność](docs/prywatnosc.md) | Co gra robi dziś i zasady ewentualnego lokalnego zapisu. |

## Co zawiera to repozytorium

To **repozytorium dystrybucyjne**, a nie checkout źródeł. Gałąź `main` zawiera gotowy statyczny build pod `/emi-math/` oraz dokumentację. Nie ma tutaj kodu TypeScript, pakietu źródłowego ani zależności do zainstalowania. Komendy `npm ci`, `npm test` i `npm run build:pages` są przeznaczone wyłącznie dla oddzielnego checkoutu źródłowego.

Opublikowano jedną misję `8 + 5`. Pozostałe krainy, misje i zapis postępów są planem. [Licencje dołączonych bibliotek i fontów](licenses.txt).
