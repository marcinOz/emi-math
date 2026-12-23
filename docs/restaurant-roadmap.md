# Restauracja Emi — zadania i odbiór

## Etap 0

- R-0.1. Uzgodnić projekt, kontrakty, migrację i kolejność prac w czterech dokumentach restauracji.
- R-0.2. Przegląd Astra obejmuje przedmioty współdzielone, cofanie, płatność, zapis i poprawność matematyczną. Ustalenia należy wpisać do kontraktu przed implementacją.

## Etap 1 — pierwsza grywalna restauracja

Zadania implementuje Terra. Każde kończy się testem właściwej reguły lub zachowania i aktualizacją krótkiego statusu.

| Zadanie          | Odbiór                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| R-1.1 Wejście    | Wyspa otwiera nową restaurację, wyjście wraca na wyspę, aktywny zapis i wygląd pozostają dostępne.            |
| R-1.2 Reguły     | Scenariusze jednego i dwóch gości, ceny, statusy oraz identyfikatory są deterministyczne i testowane bez DOM. |
| R-1.3 Scena      | Stanowiska i dwa rzędy po pięć miejsc parowaru są czytelne w pionie i poziomie.                               |
| R-1.4 Emi        | Dotknięcie stanowiska prowadzi Emi po wyznaczonej trasie, widoczna tacka odzwierciedla przedmioty.            |
| R-1.5 Goście     | Panda i kotek pokazują obrazkowe karteczki i reagują na obsługę.                                              |
| R-1.6 Kasa       | Ustawianie monetami i zatwierdzanie rozróżnia za małą, poprawną i za dużą kwotę.                              |
| R-1.7 Stoiska    | Każdy smak ma rozpoznawalny znak, pobranie i zwrot po jednej sztuce.                                          |
| R-1.8 Tacka      | Sześć miejsc, brak powielania i utraty przedmiotów, odzyskiwanie nadmiaru.                                    |
| R-1.9 Parowar    | Dziesięć miejsc, wspólne gotowanie i czytelna animacja bez presji czasu.                                      |
| R-1.10 Pakowanie | Oddzielne pudełka, poprawianie składu, weryfikacja i jednorazowa zapłata po dostarczeniu.                     |
| R-1.11 Pomoc     | Cofanie przygotowania i trzy stopnie dobrowolnej pomocy nie zdradzają wyniku przed sprawdzeniem.              |
| R-1.12 Partie    | Dwa zamówienia można przygotować oddzielnie lub z jednej partii dziewięciu bao.                               |
| R-1.13 Oprawa    | Polski głos, podpisy, dźwięki, reakcje i ruch ograniczony są spójne i działają offline.                       |
| R-1.14 Odbiór    | Testy, dwa buildy, przegląd dotykowy i próba na docelowym tablecie.                                           |

Próba z dzieckiem następuje po zintegrowaniu pętli. Obserwator nie pomaga bez prośby i nie mierzy czasu. Notuje zrozumienie karteczki, kasy, ruchu, pomyłki, pojemności i sposobu łączenia partii oraz to, czy po pięciu zamówieniach dziecko chce kolejne. Wniosek z próby kieruje poprawkami przed etapem 2.

## Etapy 2–4

Etap 2 obejmuje trzy aktywne zamówienia, dekoracje za 10, 15 i 20 monet, zadania z wieloma rozwiązaniami, fizyczną resztę oraz pięć powtarzalnych wydarzeń. Każdy zestaw zadań ma testy wykonalności. Etap 3 dodaje pięć niezależnie wybieranych poziomów trudności i ręcznie przygotowane warianty. Etap 4 obejmuje drugi przegląd Astra, poprawki Terra, dokumentację i przygotowanie obu buildów. Publikacja jest osobną czynnością.

## Kontrole

Uruchomić `npm test`, `npm run build`, `npm run build:pages`, `npm run tablet` i `npm run tablet:pages`. Zastąpić scenariusze przeglądarkowe starej kuchni odpowiednikami restauracji dopiero po uzyskaniu pokrycia. Sprawdzić trzy pełne przejścia offline po pierwszym pobraniu, wyciszenie, obrót, uśpienie i wznowienie. Cele dotyku to 56 × 56 px CSS i odstępy 8 px. Docelowo 60 FPS, co najmniej średnio 30 FPS, oraz widoczna reakcja do 100 ms dla 95% dotknięć. Faktyczna próba urządzenia i obserwacja dziecka pozostają osobnymi kryteriami od automatycznych testów.
