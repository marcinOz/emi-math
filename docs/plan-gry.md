# Plan gry: Festiwal na Wyspach Pary

[Wróć do README](../README.md) · [Zagraj](https://marcinoz.github.io/emi-math/)

## Cel i zakres

Emi to fikcyjna organizatorka wędrownego festiwalu. W Kuchni Obłoczków pakuje bao dla zespołu, a na Scenie Iskier ustawia świetlne tancerki i układa autorski refren pop. Na pierwszym miejscu jest tablet i czytelna diorama 3D. Scen nie łączymy w jeden wystrój ani nie blokujemy dostępu punktami.

Matematyka jest potrzebna do wykonania ruchu. Gracz przewiduje, układa, widzi skutek, może cofnąć i pokazać swój sposób. Zamknięty koszyk, gotowy szyk lub zagrany refren to rezultat działania. Nie ma quizu między scenami, punktów, rankingu, serii dni, reklam ani nagród za tempo. Głos i obraz mają prowadzić bez wymagania lektury.

**Wdrożone:** Kuchnia Obłoczków i pojedyncza misja B2 `8 + 5`. Działa dotyk, przeciąganie, cofanie, pomoc, polski głos, ponowne otwarcie koszyka i gra offline po pierwszym pełnym pobraniu. Publiczne wdrożenie jest na GitHub Pages. **Do odbioru:** próby na docelowym tablecie i obserwacja poza ekranem. **Plan:** pozostałe misje i krainy, adaptacja, lokalny postęp i ewentualny Firebase Hosting.

## Cztery autorskie motywy

| Kraina | Oprawa i działanie | Status |
|---|---|---|
| **Kuchnia Obłoczków** | Miodowe światło, drewniany blat, bambus i delikatna para. Koszyk w układzie 2 × 5 i seledynowa tacka stanowią część zadania. Na nowych bao odciśnięty listek zachowuje ich tożsamość po przeniesieniu. | Działa misja `8 + 5`. Pozostałe misje kuchni są w planie. |
| **Scena Iskier** | Aksamitne kulisy, świetlne pola i autorski refren pop. Oświetlenie z góry pokazuje każde miejsce i rząd; bez oceniania synchronizacji. | Druga diorama, dopiero po odbiorze kuchni. |
| **Waga Eliksirów** | Własna pracownia z wagą i miarkami. Zrównoważ `3 + 2` i `4 + 1`, potem dołóż po jednym po obu stronach. Osobno podwój przepis z 1 miarki soku i 2 wody do 2 i 4. Sprawdź to miarką na stole. | Koncepcja warunkowa po próbie domowej. |
| **Polana Kucyków** | Własna polana i rekwizyty do układania trasy. Powtórz cztery razy „dwa pola naprzód, skręt w prawo”. Przewiduj powrót, popraw skręt i porównaj kwadrat z prostokątem 2 × 3. Poza ekranem dorosły wykonuje polecenia. | Koncepcja warunkowa po próbie domowej. |

W kuchni stała kamera ortograficzna pokazuje cały układ. W poziomie koszyk jest obok tacki; w pionie jeden pod drugim. Cichy pas pod układem mieści zapis. Para, rant i dekoracje nie powinny mylić się z bao ani zasłaniać miejsc. Motywy, bohaterowie, muzyka i ilustracje są projektowane dla gry. Użyte biblioteki, fonty i model głosu mają osobne źródła opisane w [architekturze](architektura.md).

## Pierwsze dwie krainy: sześć typów misji

Plan obejmuje po trzy ręcznie sprawdzone warianty na typ, razem 18. Kolejność to propozycja, nie blokada.

| Misja | Ruch i sens matematyczny | Warianty i próba poza ekranem |
|---|---|---|
| B1. Ostatnie miejsca | Dołóż do 7 bao tyle, by domknąć koszyk: `7 + 3 = 10`. | Start od 6 lub 9. Przygotuj 8 łyżeczek dla 10 gości i zapytaj o brakujące. |
| B2. Dostawa | Przenieś 2 z 5 do ośmiu, zostaw 3. Porównaj `8 + 5` z `10 + 3`. | `8 + 5` działa; `7 + 6` i `9 + 5` są planem. Daj osobno 7 i 5 klocków lub 9 i 4 guziki. `7 + 6` wymaga zmiany pojemności tacki lub osobnego układu, bo dziś mieści tylko 5. |
| B3. Skrzynki | Spakuj 16 sztuk, zamień 10 na skrzynkę, rozpakuj. Liczba się nie zmienia. | 12 lub 20. Zwiąż 10 z 14 patyczków, pozostaw 4 luźne i poproś o odtworzenie 14. |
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

Alternatywy dla nowych krain w F: zapłać 7 zł jako `5 + 2` lub `2 + 2 + 2 + 1`, pokaż `1/2 = 2/4` na jednakowych papierowych kołach albo graj w prosty Nim z 7 światełkami. W Nim gasimy na zmianę 1 lub 2, wygrywa ostatni ruch. Sprawdzamy na patyczkach, co daje pozostawienie 6, potem 3; bez rankingu.
