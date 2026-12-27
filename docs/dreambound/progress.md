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

## D4 — kampania i kolekcja

Zaimplementowano 48 wzorów, osiem rywali i mapę, niezależną kolekcję na slot, migrację starych zapisów, kolejkę nagród, fragmenty i złote warianty. Nagroda i wynik są zapisywane razem, wybór jest zużywany raz, a kolejna oferta powstaje po poprzednim wyborze. Talia sprawdza również posiadanie wzorów. Testy obejmują 12→48 wzorów oraz 48 złotych wariantów, wszystkie rozmiary puli i błędy zapisu; `tests/dreambound-campaign.mjs` sprawdza przyspieszony przebieg w Chrome, a `tests/dreambound-offline.mjs` wznowienie obu buildów bez sieci.

Symulacja produkcyjnego silnika `node tools/dreambound/sim.mjs --campaign 100`: 2400 pojedynków (8 rywali × 3 talie × 100 ziaren), 1055 wygranych Emi, 1077 przegranych i 268 wspólnych wyników; 2005 z 43736 tur bez zagrania lub ruchu, 106693 akcji, różnice punktów od −10 do +10. Skrajne wyniki: talia startowa kontra Luna 38 wygranych/51 przegranych/11 wspólnych, talia magiczna kontra Piko 73/18/9. To wskazuje obszary do dalszego badania, nie dowodzi balansu. Model automatyczny nie jest obserwacją dziecka ani dowodem balansu.

Nagrania 36 nowych kart pozostają niedostępne; interfejs pokazuje ich pisemne opisy i nie odtwarza brakujących plików. Rzeczywista obserwacja dziecka, w tym odnalezienie nagrody, zamiana talii i wybór kolejnej krainy, nie została przeprowadzona.

Najkrótsza ścieżka po wygraniu z Luną daje 24/48 wzorów (sześć kart rywali i sześć zwykłych nagród). Dwie pieczęcie z pierwszej trójki otwierają kolejną trójkę; licznik pomija Mimi i Lunę. Wszystkie 720 kolejności sześciu środkowych rywali sprawdza test progów.

## D4.1 B — ilustracje kolekcji

36 nowych kart i osiem portretów przeciwników korzysta z osobnych plików WebP; 12 oryginalnych kart i formy smoka pozostają w atlasach. Usunięto zastąpione pliki SVG. Mapowanie uwzględnia ścieżkę bazową aplikacji, a atlas zaklęć ma osobne skalowanie dla dwóch rzędów o różnej wysokości. Testy obejmują identyfikatory oraz dekodowanie i pamięć offline obu wersji. Galerię 48 kart można wygenerować skryptem `tests/dreambound-gallery.mjs` po zbudowaniu aplikacji.

## D4.1 C — mapa przygód

Siatkę zastąpiono pełnoekranową mapą wysp z osobnymi układami pionowym i poziomym. Zamknięta kraina wyjaśnia warunek po dotknięciu; dostępna otwiera dotychczasowy podgląd przeciwnika. Stan pobierany jest z `campaign.ts`, bez zmian w formacie zapisu. Uwzględniono ograniczenie animacji i klawiaturę. Test `tests/dreambound-map.test.ts` sprawdza wszystkie kombinacje pieczęci i powtarzane zwycięstwa, a `tests/dreambound-map-review.mjs` wymaga serwera na porcie 5183 i Chrome, sprawdza obszary dotyku oraz generuje sześć obrazów do `D41-review`.

## D4.1 D — otwieranie prezentu

Po wyniku jedyną drogą pozostaje „Wróć do menu”. W menu „Odbierz prezent” otwiera pierwszą ofertę z kolejki. Można odsłaniać karty pojedynczo albo wszystkie naraz. Po odkryciu całego zestawu dotknięcie karty otwiera szczegóły. Dopiero potwierdzenie i udany zapis przenoszą kartę do kolekcji. Pierwsze zwycięstwo przyznaje kartę rywala osobno.

Odsłonięte pozycje są pamiętane w bieżącym widoku gry. Po przeładowaniu zobaczymy te same karty zakryte. Zasady fragmentów, ostatniej karty i złotych wydań pozostają w `campaign.ts`. Format zapisu bez zmian.

Do prób lokalnych uruchom `npm run dev -- --port 5183` i otwórz `/reward-preview.html`. Strona symuluje zwycięstwo nad Mimi w pamięci, bez zapisu profilu. Odświeżenie rozpoczyna próbę od nowa. Produkcja używa wyłącznie zwykłego wejścia przez menu. Scenariusz dotykowy uruchamia `node --experimental-strip-types tests/dreambound-reward.mjs`.

## D4.1 E — złote wydania

Etapy C i D wydano na Pages w `f01230b`. Etap E wykorzystuje dotychczasowe `campaign.golden`. Odblokowanie ozdabia istniejące kopie, nie zmienia składu talii ani formatu zapisu. Podgląd deweloperski `/reward-preview.html?gold` pokazuje Bubu, Ul i Śnieżynkę. Wariant `?plain` służy do porównania wyglądu tych samych kart. Oba działają w pamięci.

Z serwerem Vite na porcie 5183 uruchom `node --experimental-strip-types tests/dreambound-gold.mjs` i `node --experimental-strip-types tests/dreambound-reward.mjs`. Pierwszy porównuje 48 wzorów w obu orientacjach i zapisuje zrzuty obok repozytorium. Po obu buildach sprawdź offline przez `node --experimental-strip-types tests/dreambound-art-offline.mjs` i `node tests/dreambound-play.mjs`. Test fizycznego tabletu pozostaje w etapie F.

## Księżycowe obserwatorium

Wspólny stół wszystkich rywali i samouczka ma własną ilustrację mapy nieba. Mosiężny księżyc przy krawędzi zmienia położenie wraz z turą. Podgląd kart i legalne pola korzystają z tych samych akcji co wcześniej. Przycisk pełnego ekranu śledzi stan przeglądarki również po wyjściu gestem.

Próbę obrazu, obrotu z wybraną kartą i obu sposobów wyjścia z pełnego ekranu uruchamia `node tests/dreambound-observatory.mjs URL`. URL wskazuje działającą grę i kończy się ukośnikiem.

## D5 — pierwszy pojedynek z własną taktyką

Po zwycięstwie nad Mimi można odwiedzić Bubu w Miodowym Lesie. Zapowiedź wyjaśnia, że Bubu gromadzi przyjaciół przy jednym źródle. Przy dwóch stworzeniach pojawia się wzór plastra miodu; czytnik ekranu otrzymuje nazwę źródła i liczebność grupy. Sygnał znika, gdy zostaje mniej niż dwóch przyjaciół. To sygnał dla Emi, że może walczyć o pozostałe źródła. Gdy grupa zajmie trzy miejsca, Bubu zaczyna kolejną. Zasady punktowania pozostają wspólne dla wszystkich krain.

Test `node tests/dreambound-bubu.mjs URL` sprawdza zapowiedź i sygnał grupy w obu orientacjach tabletu. Jest to pierwszy krok D5, a nie ukończenie kolejnych światów; zrozumiałość taktyki i przyjemność z pojedynku wymagają jeszcze obserwacji dziecka. Zmiany D5 pozostają na gałęzi rozwojowej.

## D5 — taktyki pozostałych rywali

Piko wybiera korzystne przemieszczenia, Yuki i Nori preferują odpowiednio osłabianie oraz wzmacnianie, Aura magię, Iskierka wzrost, a Luna różne umiejętności. Ekran przed pojedynkiem przedstawia wskazówkę i symbol taktyki. Są to preferencje wyboru legalnych akcji, nie nowe zasady; dostępne karty i sytuacja na planszy nadal wpływają na decyzje. Format zapisów i zasady punktowania pozostają bez zmian. Testy obejmują profile, legalność i deterministyczne zakończenie gier. Symulacja 2400 gier pomaga wykrywać skrajności, ale nie zastępuje testu z dzieckiem ani oceny przyjemności i balansu.
