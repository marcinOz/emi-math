# Kontrakty

`catalog.ts` opisuje definicje 48 wariantów. Każde uruchomienie tworzy osobny identyfikator instancji, a definicja ma identyfikator rozdziału, rundy, poziomu i gościa. Tacka mieści 6 bao, parowar 10. Ceny zamówień i kwota przekazana w rozdziale skarbonki mieszczą się w granicach 5/10/20.

Po sprawdzeniu pudełka zamówienie z resztą przechodzi w stan `change`: pudełko jest zablokowane, historia cofania wyczyszczona, a pozostałych gości można nadal obsłużyć. Wypłata następuje raz, po poprawnym rozliczeniu. Monety 1, 2, 5 i 10 można łączyć dowolnie. Zmiana propozycji zeruje wpisaną cenę; zatwierdzony zestaw i rzeczywista zawartość pudełka są sprawdzane przed dostawą.

Slot przechowuje saldo, zakupy, wyposażenie, poziom, ukończone rundy i nagrody rozdziałów. Migracja dawnej pandy oznacza `opening-1`, a obu zamówień pary `friends-1`; wyspa i pamiątki pozostają bez zmian. Niedokończona runda nie jest zapisywana.

Terra: model, reduktor, zapis, scena, integracja i testy logiki. Luna: katalog, książka opowieści, sklep, komponenty propozycji i reszty, ilustracje, style oraz próby przeglądarkowe.
