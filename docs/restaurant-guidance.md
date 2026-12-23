# Jak Emi prowadzi dziecko

Pierwsze wejście rozpoczyna machająca panda. Dotknięcie gościa odsłania karteczkę i wskazuje kasę. Dziecko może też od razu podejść do kasy. Po powrocie do restauracji z ukończonym zamówieniem kasa otwiera się od razu.

## Kolejność

1. Przy kasie wyróżniamy całą grupę monet. Po wybraniu dowolnej monety dziecko może zatwierdzić cenę lub dalej ją zmieniać. Dotknięcie monety na ladzie usuwa ją. Dopiero sprawdzenie ceny daje informację o kierunku pomyłki.
2. Po zatwierdzeniu ceny panel znika. Emi idzie do dotkniętego stoiska. Kolejne dotknięcie stoiska albo przycisku z plusem dodaje bao. Dotknięcie bao przy właściwym stoisku zwraca je.
3. Przy pierwszym gościu wskazówka prowadzi najpierw po składniki. Uwzględnia rzeczy na tacce, w parowarze i wybranym pudełku. Można wcześniej pójść do parowaru oraz ugotować mniejszą partię.
4. Dotknięcie przedmiotu na tacce przy parowarze wkłada go do koszyka. Dotknięcie w koszyku przenosi go z powrotem. Po gotowaniu widać scenę i parę.
5. Przy pakowaniu dotknięcie ugotowanego bao w koszyku przenosi je do wybranego pudełka. Wyjęcie działa również z drugiego pudełka. Dziecko podaje zamówienie przy ladzie przyciskiem **Gotowe!**. Przy pomyłce można zmienić zawartość.
6. Przy pierwszej parze gości po wycenieniu pierwszego zamówienia gra zwraca uwagę na drugą karteczkę. Można od razu odejść po składniki. Nie ma obowiązku łączenia partii.

## Pomoc i zapis

Pole `restaurant.experience` jest licznikiem dostaw ograniczonym do trzech w każdym slocie. Każda sprzedaż, również ponowne zamówienie pandy, zwiększa go aż do osiągnięcia limitu. Dla starszych zapisów przyjmujemy liczbę różnych zachowanych zamówień. Bilans, pamiątki i odblokowanie gości pozostają oddzielne.

| Licznik | Wskazówki automatyczne |
| --- | --- |
| 0 | Dłoń, złota obwódka i głos |
| 1 | Obwódka i głos |
| 2 | Obwódka |
| 3 | Pomoc na żądanie |

Żarówka przywraca wskazanie następnego ruchu. Powtórne naciśnięcie podkreśla grupy smaków i pozwala obejrzeć pokaz jednego dostępnego ruchu. Dotknięcie karteczki powtarza zamówienie. Wyłączenie głosu zachowuje ilustracje, a ograniczenie ruchu zatrzymuje animację dłoni.

## Kontrola zmian

Funkcja `deriveGuidance` wylicza wskazówkę z danych rundy bez modyfikowania ekwipunku. Interfejs dopasowuje cel do widocznego okna. Przykładowo po zapakowaniu pudełka można przejść do lady bez zamykania okna. Testy w Chrome sprawdzają cel dłoni na każdym etapie pierwszej obsługi. Próbę domową przeprowadzamy zgodnie z [zasadami obserwacji](pedagogika.md).
