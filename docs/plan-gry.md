# Plan gry: Festiwal na Wyspach Pary

[Cztery światy i ich misje](swiaty-i-misje.md) · [Wróć do README](../README.md) · [Zagraj](https://marcinoz.github.io/emi-math/)

## Cel i zakres

Emi to fikcyjna organizatorka wędrownego festiwalu. Cztery krainy mają własne zadania: kuchnia wydaje zamówienia, scena przygotowuje koncert, pracownia przyrządza eliksiry, a polana wyznacza trasy dostaw i lotów. Na pierwszym miejscu jest tablet i czytelna diorama 3D. Scen nie łączymy w jeden wystrój ani nie blokujemy dostępu punktami.

Matematyka jest potrzebna do wykonania ruchu. Gracz przewiduje, układa, widzi skutek, może cofnąć i pokazać swój sposób. Zamknięty koszyk, gotowy szyk lub zagrany refren to rezultat działania. Nie ma quizu między scenami, punktów, rankingu, serii dni, reklam ani nagród za tempo. Głos i obraz mają prowadzić bez wymagania lektury.

**Stan źródeł:** Wyspa Festiwalu, pracownia wyglądu, trzy lokalne zapisy, pamiątki i nowa restauracja z jednym lub dwoma gośćmi. Publiczny build Pages może jeszcze pokazywać wcześniejszą kuchnię. **Do odbioru:** próba na docelowym tablecie i obserwacja dziecka. Pozostałe krainy oraz rozszerzenia restauracji są projektem.

## Cztery autorskie motywy

| Kraina                                                                               | Ruch i zakres                                                                                                                                      | Stan                                                                       |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| [Kuchnia Obłoczków](swiaty-i-misje.md#kuchnia-obłoczków)                             | Obsługa gości łączy liczenie cen, pakowanie, pojemność i przygotowanie partii.                                                                     | Restauracja w źródłach. Próby urządzenia i dziecka przed dalszą rozbudową. |
| [Scena Iskier](swiaty-i-misje.md#scena-iskier)                                       | Łowczynie zakłóceń naprawiają koncert przez układanie rytmu, kroków i szyków, rozdzielanie rekwizytów oraz strategiczne wygaszanie świateł.        | Pierwsze misje po odbiorze kuchni.                                         |
| [Pracownia Eliksirów i Równowagi](swiaty-i-misje.md#pracownia-eliksirów-i-równowagi) | Waga wykonuje działania po obu stronach równania; przepis wiąże proporcje i jednostki, a praca nad eliksirem daje zadania z zegarem i kalendarzem. | Kandydat do prototypu po ocenie restauracji.                               |
| [Mapa Polany i Lotów](swiaty-i-misje.md#mapa-polany-i-lotów)                         | Kucyki odnajdują cel przez kodowanie tras i poprawianie błędów; teren, skrzydła i rekwizyty wymagają figur, sortowania, symetrii i pomiarów.       | Kandydat do prototypu po ocenie restauracji.                               |

[Pełny projekt wszystkich czterech krain](swiaty-i-misje.md) opisuje je równorzędnie: wygląd 3D, rdzenną mechanikę, zadania na poziomie klasy I, ścieżkę wyzwań klas IV–VI i most do zapisu symbolicznego. Kompletność katalogu projektu nie oznacza jednoczesnego budowania scen. Motywy, bohaterowie, muzyka i ilustracje są autorskie; użyte biblioteki, fonty i model głosu mają osobne źródła opisane w [architekturze](architektura.md).

## Kolejność rozwoju

Pierwszy cel to pełna obsługa gościa oraz dwa zamówienia możliwe do przygotowania osobno lub we wspólnej partii. Po obserwacji zabawy decydujemy, co poprawić w pętli przed dodaniem następnych systemów. [Mapa restauracji](restaurant-roadmap.md) obejmuje wiele zamówień, dekoracje, specjalne prośby, resztę, wydarzenia i poziomy matematyki.

Po odbiorze kuchni kandydatami na pierwsze misje Sceny Iskier są Refren z rytmami `AB`, `AAB` i `ABB`, Świetlny szyk z układaniem równych rzędów oraz Garderoba z rozdzielaniem rekwizytów. Każda wymaga sprawdzenia na przedmiotach, bez presji czasu. Znaki mnożenia i dzielenia nazywa dorosły lub nagranie, a dziecko może pokazać układ gestem.

## Etapy i decyzje

| Etap                        | Zakres i kryterium                                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| A. Restauracja              | Przygotowanie i dostawa jednego oraz dwóch zamówień, w tym wspólnej partii. Testy reguł i scenariuszy przeglądarkowych.            |
| B. Próba                    | Pomiar na docelowym tablecie w obu orientacjach oraz dobrowolna obserwacja dziecka. Ustalenie, czy chce obsłużyć kolejnego gościa. |
| C. Rozszerzenia restauracji | Kolejne systemy dopiero po ocenie podstawowej pętli. Zadania mają testy wykonalności i łatwiejszy wariant.                         |
| D. Kolejna kraina           | Decyzja o prototypie Sceny, Pracowni lub Mapy po ocenie zabawy i matematycznych strategii.                                         |

Powyższe cele nie oznaczają ukończenia próby na urządzeniu ani dowodu skuteczności edukacyjnej. Pełny katalog innych światów pozostaje w [opisie krain](swiaty-i-misje.md).
