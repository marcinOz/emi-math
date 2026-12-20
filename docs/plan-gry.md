# Plan gry: Festiwal na Wyspach Pary

[Cztery światy i ich misje](swiaty-i-misje.md) · [Wróć do README](../README.md) · [Zagraj](https://marcinoz.github.io/emi-math/)

## Cel i zakres

Emi to fikcyjna organizatorka wędrownego festiwalu. Cztery krainy mają własne zadania: kuchnia wydaje zamówienia, scena przygotowuje koncert, pracownia przyrządza eliksiry, a polana wyznacza trasy dostaw i lotów. Na pierwszym miejscu jest tablet i czytelna diorama 3D. Scen nie łączymy w jeden wystrój ani nie blokujemy dostępu punktami.

Matematyka jest potrzebna do wykonania ruchu. Gracz przewiduje, układa, widzi skutek, może cofnąć i pokazać swój sposób. Zamknięty koszyk, gotowy szyk lub zagrany refren to rezultat działania. Nie ma quizu między scenami, punktów, rankingu, serii dni, reklam ani nagród za tempo. Głos i obraz mają prowadzić bez wymagania lektury.

**Wdrożone:** Wyspa Festiwalu na Wyspach Pary, pracownia wyglądu organizatorki, pamiątki z kuchni oraz Kuchnia Obłoczków z zamówieniami `8 + 5`, `9 + 3`, `7 + 3`, `6 + 4`, `9 + 5` i `9 + 6` oraz Parowarami piętrowymi `16`, `12` i `20`. Działa karteczka, przewidywanie, dotyk, przeciąganie, cofanie, pomoc z pokazem jednego ruchu, polski głos i gra offline po pierwszym pełnym pobraniu. Publiczne wdrożenie jest na GitHub Pages. **Do odbioru:** próby na docelowym tablecie i obserwacja poza ekranem. **Plan:** pozostałe misje i krainy, adaptacja, pełniejszy lokalny postęp i ewentualny Firebase Hosting.

## Cztery autorskie motywy

| Kraina | Ruch i zakres | Stan |
|---|---|---|
| [Kuchnia Obłoczków](swiaty-i-misje.md#kuchnia-obłoczków) | Pakowanie i gotowanie wyznacza arytmetykę: ramka dziesiątkowa, piętra parowara i wartość pozycyjna, zakupy, krojenie, kombinacje i przewidywanie. | Działają zamówienia `8 + 5`, `9 + 3`, `7 + 3`, `6 + 4`, `9 + 5` i `9 + 6` oraz Parowary piętrowe `16`, `12` i `20`. Inne misje w planie. |
| [Scena Iskier](swiaty-i-misje.md#scena-iskier) | Łowczynie zakłóceń naprawiają koncert przez układanie rytmu, kroków i szyków, rozdzielanie rekwizytów oraz strategiczne wygaszanie świateł. | Pierwsze misje w etapie C, dopiero po odbiorze kuchni. |
| [Pracownia Eliksirów i Równowagi](swiaty-i-misje.md#pracownia-eliksirów-i-równowagi) | Waga wykonuje działania po obu stronach równania; przepis wiąże proporcje i jednostki, a praca nad eliksirem daje zadania z zegarem i kalendarzem. | Kandydat do jednego prototypu w etapie F, po decyzji w E. |
| [Mapa Polany i Lotów](swiaty-i-misje.md#mapa-polany-i-lotów) | Kucyki odnajdują cel przez kodowanie tras i poprawianie błędów; teren, skrzydła i rekwizyty wymagają figur, sortowania, symetrii i pomiarów. | Kandydat do jednego prototypu w etapie F, po decyzji w E. |

[Pełny projekt wszystkich czterech krain](swiaty-i-misje.md) opisuje je równorzędnie: wygląd 3D, rdzenną mechanikę, zadania na poziomie klasy I, ścieżkę wyzwań klas IV–VI i most do zapisu symbolicznego. Kompletność katalogu projektu nie oznacza jednoczesnego budowania scen. Motywy, bohaterowie, muzyka i ilustracje są autorskie; użyte biblioteki, fonty i model głosu mają osobne źródła opisane w [architekturze](architektura.md).

## Pierwsze dwie krainy: sześć typów misji

To zakres etapu C, nie cały katalog gry. Plan zakłada ręczne sprawdzenie po trzech wariantów na typ, razem 18. Kolejność to propozycja, nie blokada.

| Misja | Ruch i sens matematyczny | Warianty i próba poza ekranem |
|---|---|---|
| B1. Ostatnie miejsca | Dołóż do 7 bao tyle, by domknąć koszyk: `7 + 3 = 10`. Działa też start od 6: `6 + 4 = 10`. | `7 + 3` i `6 + 4` działają. Start od 9 zostaje planem. Przygotuj 8 łyżeczek dla 10 gości i zapytaj o brakujące. |
| B2. Dostawa | Przenieś 2 z 5 do ośmiu, zostaw 3. Porównaj `8 + 5` z `10 + 3`. Działa też `9 + 3`, `9 + 5` i `9 + 6`. | `8 + 5`, `9 + 3`, `9 + 5` i `9 + 6` działają. Tacka mieści 6 bao w układzie 2×3. Daj osobno 7 i 5 klocków, 9 i 3 guziki albo 9 i 6 klocków. |
| B3. Skrzynki | Spakuj 16 sztuk, zamień 10 na piętro parowara, rozpakuj. Liczba się nie zmienia. Działają `16`, `12` i `20`. | 12 lub 20 działają w kuchni. Zwiąż 10 z 14 patyczków, pozostaw 4 luźne i poproś o odtworzenie 14. |
| S1. Refren | Ułóż i odtwórz trzy razy „klaśnij, tupnij”. Wskaż najkrótszy powtarzany fragment `AB`. | `AAB` lub `ABB`. Na klockach dwóch kształtów poproś o dalszy ciąg i pokazanie fragmentu. |
| S2. Świetlny szyk | Ustaw 3 rzędy po 4, obróć na 4 rzędy po 3. `4 + 4 + 4 = 3 × 4 = 12`. | `2 × 3` lub `2 × 5`. Ustaw 8 kubków jako 2 rzędy po 4 i 4 po 2. |
| S3. Garderoba | Rozdaj 12 wstążek równo 3 tancerkom (**po 4**), potem pakuj 12 po 3 (**4 paczki**). `12 : 3 = 4` ma dwa znaczenia. | `8 : 2` lub `15 : 5`. Rozdaj 10 kredek 2 osobom i pogrupuj je po 2; poproś o pokazanie, co oznacza pięć. |

Nowe znaki `×` i `:` nazywa dorosły lub nagranie. Dziecko może pokazać układ bez czytania zapisu. Nie używamy mechaniki szybkości jako zamiennika rozumienia.

## Etapy i decyzje

| Etap | Zakres i kryterium przejścia |
|---|---|
| A. Próba mechaniki | Papier lub rekwizyty są dobrowolne. Szukamy samodzielnego pokazania sposobu w dwóch spotkaniach i chęci powrotu. Jeśli problemem jest forma papierowa, sprawdzamy ruch na tablecie; jeśli samo zadanie, upraszczamy liczby. |
| B. Kuchnia 3D | Najpierw odbiór kadru, potem ruchu i pełnej misji. Oprogramowanie działa publicznie, ale odbiór wymaga [czterech prób na docelowym tablecie](tablet-i-testy.md#kryteria-odbioru-na-tablecie) oraz samodzielnego odsłuchu, przesunięcia i cofnięcia. |
| C. Dwie krainy | Dopiero po B. Dla 18 wariantów sprawdzamy poprawny i niepełny układ, cofnięcie i odpowiednik poza ekranem. Osobno: zachowanie liczby przedmiotów, zamiana rzędów i obie jednostki wyniku dzielenia. Druga diorama przechodzi te same próby dotyku i płynności. |
| D. Pomoc, powroty i lokalny postęp | Po C. Sprawdzamy ścieżki bez pomocy, po wskazówce i po pokazie, opuszczone terminy, obie krainy offline z głosem oraz [przerwanie aktualizacji, wycofanie i usunięcie fikcyjnego postępu](prywatnosc.md#testy-przed-wprowadzeniem-postępu). Brak nagrania lub transmisja danych rozgrywki blokują próbę domową. |
| E. Próba domowa | Po D. Porównujemy strategie z pierwszą zabawą, na nowych przedmiotach i w różnych dniach. Rozszerzamy dopiero po samodzielnym transferze sposobu z obu krain i przy chęci powrotu. Jeśli warunek nie jest spełniony, zmieniamy jedną rzecz i ponawiamy próbę. |
| F. Jedno rozszerzenie | Dopiero po decyzji w E. Prototypujemy jeden ruch na prostych bryłach lub znanych modelach, nie produkujemy wszystkich czterech dioram naraz. |

W F można wybrać pierwszą próbę w pracowni lub na polanie albo nowe zadanie w gotowej krainie, np. zakupy, porcjowanie bao lub Nim. Wybór zależy od tego, jaki ruch lub pojęcie warto sprawdzić po E. Rozszerzenia z katalogu, które nie trafiają do pierwszej partii misji, są opisanymi kierunkami dalszego rozwoju, bez obietnicy wspólnego wydania.
