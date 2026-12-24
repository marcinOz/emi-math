# Postęp

Zaimplementowano cztery rozdziały, wybór poziomu i powtórek, swobodną zabawę, sklep, modele gości i ozdoby sceny. Reduktor rozdziela dostawę od wydania reszty; zapis migruje dawny postęp i zachowuje pamiątki wyspy. Nagrania opisują wybrane zamówienie z osobnych fragmentów, a otwarte prośby mają różne warunki liczby bao.

`npm test` przechodzi 55 testów, w tym ilustracje sześciu stanów bao, mieszaną partię z cofnięciem i limity poziomów. Oba buildy i obie automatyczne próby tabletowe (`npm run tablet` i `npm run tablet:pages`) przeszły; każda próba obejmuje trzy przejścia offline. Przegląd wizualny zakończono. Przegląd zrzutów objął książkę, sklep, podgląd ozdoby, trzech gości i propozycję. Fizyczna próba na docelowym tablecie i obserwacja dziecka pozostają do wykonania. Pages zawiera opublikowaną wersję 1; wersja 2 pozostaje lokalna.

Podgląd ozdoby ma osobny panel, przywraca pozycję sklepu i uwzględnia zasłoniętą część sceny. Zakup oraz ponowne zakładanie i zdejmowanie zapisują stan kolekcji. Próby tabletowe rozszerzono o te operacje. Porównanie zrzutów znajduje się w `test-results/visual-review/porownanie.html`.
