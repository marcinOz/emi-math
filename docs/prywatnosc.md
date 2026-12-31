# Prywatność

[Wróć do README](../README.md) · [Plan gry](plan-gry.md)

## Źródła i wersja publiczna

Nowa restauracja znajduje się w źródłach. Osobny build GitHub Pages może nadal zawierać poprzednią kuchnię. Gra nie wymaga konta. Nie prowadzi analityki, nie korzysta z kamery, mikrofonu, rozpoznawania mowy, lokalizacji, czatu ani modelu językowego. Polskie nagrania są gotowymi plikami. Bieżące zamówienia i cofanie żyją tylko w pamięci otwartej strony. Po przeładowaniu gra wraca na ekran tytułowy.

W `localStorage` zostają klucze `kuchnia-bao:slots` i lustrzany `kuchnia-bao:progress`. Trzy lokalne zapisy zawierają wygląd i przyjaciela, pamiątki, ukończenia oraz czas ostatniej gry. Nowe źródła zapisują także saldo, zakupione dekoracje i postęp restauracji. Początkowa wersja nie oferuje jeszcze zakupów dekoracji. Dawne identyfikatory ukończeń są zachowane. Stary pojedynczy zapis przenosi się do **Zapisu 1**. Trzy różne zamówienia restauracji i starsze ukończenia liczą się do pamiątek kucharza. Za powtórną prawidłową dostawę restauracja nadal otrzymuje zapłatę.

Gra nie zapisuje imienia, historii dotknięć, głosu ani nastroju. Brak trwałego zapisu nie blokuje gry. Czyszczenie danych witryny usuwa lokalne zapisy i kopię offline.

## Kopie na Firebase Hosting

Na emi-math.web.app i emi-math.firebaseapp.com po utworzeniu lub wykryciu zapisu gra automatycznie korzysta z anonimowego identyfikatora Firebase Authentication. Firestore w Warszawie przechowuje do trzech zaszyfrowanych wersji całej gry, numer wersji oraz osobny dokument powiązania z urządzeniem. Przy zmianach gra zastępuje najstarszą wersję. Kopie nie wygasają. Usunięcie lokalnych zapisów nie usuwa wcześniejszych kopii w chmurze. Po wyczerpaniu limitów bezpłatnego planu kopie mogą być niedostępne. [Prywatność Firebase](https://firebase.google.com/support/privacy).

Wybierz **Zapisy gry → Kopie i kod**. Zachowaj kod prywatnie poza urządzeniem. Każdy z kodem może odczytać i zastąpić zapisy. Bez kodu po usunięciu danych strony nie da się odzyskać kopii. Przywracanie przenosi zapisywanie na wybrane urządzenie. Przy konflikcie wybierz wersję ręcznie. Gra zachowuje lokalnie pierwotny zapis sprzed aktualizacji, ostatni stan sprzed odzyskania oraz kod i informacje o synchronizacji.

Starszy wariant GitHub Pages udostępniał publiczne pliki przez HTTPS. Pobranie tych plików to zwykłe żądania do hostingu, odrębne od danych rozgrywki. Zasady przetwarzania danych technicznych przez usługodawcę opisuje [polityka prywatności GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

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
4. Sprawdź żądania sieciowe w obu krainach. Publikacja ani próba domowa nie może ruszyć, jeśli dane rozgrywki są wysyłane poza opisaną obsługę kopii lub brakuje plików do gry offline.
