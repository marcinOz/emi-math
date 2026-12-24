# Postęp i przegląd D0

Samodzielne demo planszy, interakcji i ilustracji jest w `public/dreambound/`. Uruchom `npm run dev`, a następnie otwórz `/dreambound/`; symulacje: `node tools/dreambound/sim.mjs`, testy: `npm test` i `node tests/dreambound.mjs` (lokalny Chrome). Demo przedstawia jedną przykładową turę, a model jest osobnym przybliżeniem; żadne z nich nie jest pełnym silnikiem ani integracją z grą.

Przegląd D0 poprawił początkowe 5/5 energii, obsadę planszy, sumowanie widocznych stworzeń, wybór legalnych celów, siłę i ewolucję smoka, tarczę pandy, cofanie i zakończenie pokazu. Sprawdzane są widoki poziomy i pionowy oraz dotyk. Należy jeszcze przeprowadzić obserwowany playtest dziecka i zmierzyć czas pełnej gry.

Wariant 18 kart z dwoma dobraniami od rundy 5 jest propozycją do dalszego testowania, nie zatwierdzoną zmianą; szczegóły i ograniczenia w [balance.md](balance.md). Przed D1 potrzebne są porównania rozdzielające wpływ rozmiaru talii i tempa dobierania oraz ocena wyników playtestu.

## Przekazanie D1–D3

D1: deterministyczny silnik pojedynku, komplet 16 kart, legalne akcje, punktowanie, dogrywka, cofanie w turze i wersjonowany stan do zapisu offline. Otwarcie gwarantuje każdej stronie możliwość wystawienia stworzenia w pierwszej turze. D2: plansza, wybór celów i podział tortu, dostępność dotykowa oraz opcjonalna krótka animacja przywołania. D3: samouczek Emi kontra Mimi i deterministyczny przeciwnik. Zatwierdzony kierunek wizualny wykorzystuje ilustracje z atlasu; efekty dźwiękowe są opcjonalne i respektują ustawienie dźwięku.

Sprawdzenia: `npm test`, `npm run build`, `node tests/dreambound.mjs` oraz test przeglądarkowy tabletu, jeśli środowisko udostępnia przeglądarkę. Automatyczne testy nie zastępują obserwowanego playtestu na fizycznym tablecie: nadal trzeba sprawdzić czytelność, obsługę dotykiem, zrozumienie zasad i zmierzyć czas całego pojedynku z dzieckiem.

## D3 — nauka pełnego pojedynku

Trening prowadzi przez dziewięć rund. Licznik pokazuje manę aktywnej osoby i limit w kolejnej rundzie. Dotknięcie karty pokazuje koszt i działanie bez wydawania many. Okna po rundach 3 i 6 rozbijają wynik na trzy źródła. Po dziewiątej rundzie wyświetla się wynik lub wyjaśnienie dogrywki na Księżycu. Mimi czeka na zamknięcie okna.

Po obu buildach uruchom `node tests/dreambound-play.mjs` dla treningu i wznowienia offline. Przy działającym serwerze deweloperskim na porcie 5182 uruchom `node --experimental-strip-types tests/dreambound-gestures.mjs` dla gestów oraz wymuszonego remisu. Podczas testu nie edytuj plików gry, bo Vite przeładuje stronę.

## Lobby, talia i mana

Menu udostępnia wznowienie pojedynku, wybór przeciwniczki Mimi, atlas kart, edytor talii i naukę gry. Talia i zapis pojedynku są niezależne w każdym slocie; trening nie nadpisuje pojedynku. Atlas i edytor obsługują filtry, opisy kart, dotyk i widoki pionowy oraz poziomy. Edytor podaje skład, rozkład kosztów oraz konkretne warunki poprawności. Test `node tests/dreambound-lobby.mjs` wymaga serwera deweloperskiego na porcie 5182 i Chrome; sprawdza między innymi edycję, anulowanie, wznowienie zapisu oraz rozpoczęcie gry wybraną talią.

Silnik zachowuje ostatnią pozostałą manę obu stron i podaje limit kolejnej tury z uwzględnieniem inicjatywy. Starsze zapisy nadal się wczytują; brak migawki nieaktywnej strony ma wartość zastępczą 0. Testy `tests/dreambound-mana.test.ts` obejmują zmianę tury, cofanie, poprzedni format i dogrywkę.

Każdą nową rundę i dogrywkę zaczyna Emi, po niej gra Mimi. Wznowiony zapis zachowuje kolejność rozpoczętej rundy, a nowa zasada obowiązuje od następnej rundy.
