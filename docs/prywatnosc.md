# Prywatność

[Wróć do README](../README.md) · [Plan gry](plan-gry.md)

## Wersja publiczna dziś

Gra nie wymaga konta. Nie prowadzi analityki, nie korzysta z kamery, mikrofonu, rozpoznawania mowy, lokalizacji, czatu ani modelu językowego. Polskie nagrania są gotowymi plikami, a stan planszy i cofanie żyją tylko w pamięci otwartej strony. Po przeładowaniu gra wraca na wyspę festiwalu.

W `localStorage` zostają klucze `kuchnia-bao:slots` oraz lustrzany `kuchnia-bao:progress`. Są w nich trzy zapisy gry. Każdy zapis trzyma: identyfikator ostatniej ukończonej karteczki albo parowara, listę ukończonych karteczek (`85`, `94`, `73`, `64`, `95`, `76`) i parowarów (`16`, `12`, `20`), wybrany wygląd organizatorki (fryzura, kolor włosów, kolor oczu, kolor stroju, przyjaciel), pamiątki i to, które z nich są założone, oraz czas ostatniej gry. Stary pojedynczy zapis przenosi się automatycznie do **Zapisu 1**. Pamiątki z kuchni zapisują się po ukończeniu trzech różnych zamówień spośród sześciu karteczek. Bambusowy parowarek zapisuje się po ukończeniu trzech parowarów piętrowych. Nie ma imienia, historii dotknięć, głosu, nastroju ani synchronizacji. Brak zapisu nie blokuje zabawy. Wyczyszczenie danych witryny usuwa te wpisy razem z kopią offline.

GitHub Pages udostępnia publiczne pliki przez HTTPS. Pobranie tych plików to zwykłe żądania do hostingu, odrębne od danych rozgrywki. Zasady przetwarzania danych technicznych przez usługodawcę opisuje [polityka prywatności GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

Service worker zapisuje w Cache Storage kod, obraz, dźwięk i inne pliki wydania, nie ruchy gracza. Klucz cache jest związany ze ścieżką projektu i wersją. Nowa wersja czeka na komplet plików i na zamknięcie starych kart. Usuwa tylko stare cache należące do tego zakresu. Jeśli pobranie się nie powiedzie, poprzedni aktywny worker może nadal obsługiwać grę. Wyczyszczenie danych witryny usuwa kopię offline. Publiczna dokumentacja nie zawiera prywatnych danych dziecka, materiałów z prób domowych ani danych logowania operatora.

## Planowany lokalny postęp

To projekt, nie funkcja obecnego wydania. Ewentualny zapis w IndexedDB na urządzeniu jest niezależny od plików w Cache Storage. Nie trafia na hosting ani na konto operatora. Brak zapisu nie może blokować zabawy.

- Minimalne dane na umiejętność: poziom, identyfikatory ostatnich wariantów, licznik prób do dwóch, informacja o pomocy oraz dzień i numer powtórki. Bez nazwy gracza, daty urodzenia, historii dotknięć, zapisów głosu, zdjęć, nastroju, analityki i synchronizacji.
- Panel rodzica pokazuje propozycję następnej zabawy i pozwala usunąć postęp po potwierdzeniu. Nie wysyła przypomnień i nie wymaga konta. Po usunięciu aplikacja ma nadal działać offline.
- Aktualizacja lub wycofanie buildu nie może kasować bazy. Zmiana formatu wymaga sprawdzenia migracji i odczytu po wycofaniu. Zmiana domeny, urządzenia lub profilu nie przenosi zapisu automatycznie. Ręczne usunięcie danych przeglądarki może go skasować, a hosting nie jest kopią zapasową.
- W grze nie planuje się otwartego tutora. Ewentualne przyszłe narzędzie do doboru wyłącznie zatwierdzonych wskazówek wymaga osobnej decyzji i testów. Warianty z narzędzi wspomagających pracę dorosłych muszą być sprawdzone rachunkowo i nie mogą zawierać danych dziecka.

## Testy przed wprowadzeniem postępu

1. Wypełnij bazę fikcyjnym postępem w tym samym profilu i pod tym samym adresem. Sprawdź poziom i termin powtórki bez sieci.
2. Przerwij pobieranie nowego pakietu, potem ukończ aktualizację, a następnie wycofaj wydanie. Po każdym kroku sprawdź offline dostępność gry i zachowanie zapisu.
3. Usuń postęp w panelu. Ponowne otwarcie bez sieci ma uruchomić grę bez danych gracza.
4. Sprawdź żądania sieciowe w obu krainach. Publikacja ani próba domowa nie może ruszyć, jeśli są wysyłane dane rozgrywki lub brakuje plików do gry offline.
