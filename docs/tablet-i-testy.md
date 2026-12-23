# Tablet, głos, offline i testy

[Wróć do README](../README.md) · [Budowanie i wydawanie](wydania.md) · [Mapa restauracji](restaurant-roadmap.md)

## Uruchomienie na tablecie

Źródła zawierają nową restaurację. [Publiczny build GitHub Pages](https://marcinoz.github.io/emi-math/) jest publikowany osobno i może nadal pokazywać poprzednią kuchnię. Do oceny nowej restauracji użyj odpowiednio udostępnionego buildu z bieżących źródeł. Przeglądarka wymaga WebGL 2. Gra ma duże przyciski dotykowe, polski głos i podpisy oraz przycisk wyciszenia. Odtwarzanie głosu może wymagać pierwszego gestu.

Przed próbą offline pobierz kompletny build przez HTTPS. Następnie otwieraj ten sam adres i profil przeglądarki. `localhost` lub `127.0.0.1` są wyjątkami dla podglądu na tym samym urządzeniu. Plik `index.html` otwierany z dysku ani zwykły adres HTTP w sieci lokalnej nie są próbą service workera. Tryb dev nie rejestruje workera. Po aktualizacji zamknij wszystkie karty gry. Usunięcie danych przeglądarki usuwa zapis i kopię offline. Odświeżenie wraca na ekran tytułowy bez wznawiania zamówienia.

## Testy z katalogu głównego

Użyj `npm ci` oraz poniższych poleceń. Do prób paczki najpierw zbuduj odpowiedni wariant. Przeglądarkowe scenariusze używają Playwright i zainstalowanego Google Chrome.

| Polecenie lub plik                                 | Zakres                                                                                                                                                            |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                         | Trzy kontrole TypeScript i testy `node:test`, w tym ceny, pomyłki, pojemność, wspólne i osobne partie, spójność przedmiotów, cofanie, wypłatę, zapisy i migrację. |
| `npm run build`                                    | Kontrola typów i pakiet w `dist/` dla hostingu w katalogu głównym.                                                                                                |
| `npm run build:pages`                              | Kontrola typów i pakiet w `dist-pages/` z podstawą `/emi-math/`.                                                                                                  |
| `npm run tablet`                                   | Scenariusze dotyku i offline dla lokalnego buildu `dist/`, bez publikacji.                                                                                        |
| `npm run tablet:pages`                             | Odpowiednie scenariusze dla lokalnego buildu Pages.                                                                                                               |
| `URL=http://127.0.0.1:4173 node tests/screens.mjs` | Zapis kadrów przy działającym podglądzie do `test-results/`.                                                                                                      |
| `URL=http://127.0.0.1:4173 node tests/frames.mjs`  | Pomiar odstępów klatek przy działającym podglądzie.                                                                                                               |

Przy podglądzie Pages dodaj `/emi-math/` do `URL`. Nie publikuj wyników z `test-results/`. Opcjonalny argument `npm run tablet -- /ścieżka/do/paczki-root` wskazuje pakiet z `firebase.json` i `dist`, a `npm run tablet:pages -- /ścieżka/do/statycznych-plików` katalog z buildem Pages.

## Kryteria odbioru na docelowym tablecie

To wymagania do sprawdzenia. Automatyczny Chrome nie potwierdza fizycznej próby na tablecie ani samodzielnej zabawy dziecka. Wykonaj próbę w pionie i poziomie, z etui, jeśli jest używane.

| Obszar             | Próba i próg                                                                                                                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kadr i matematyka  | Sprawdź zamówienie jednego gościa oraz wspólną partię dwóch gości w obu orientacjach. Widać menu, karteczki, sześć miejsc tacki i dziesięć miejsc parowaru. Smaki są rozróżnialne bez samego koloru. Para ani interfejs nie zasłaniają przedmiotów. Kontrast cyfr co najmniej 4,5:1, obrysu wyboru co najmniej 3:1. |
| Dotyk              | Cele co najmniej 56 × 56 px CSS, odstępy co najmniej 8 px. Na 20 celowych stuknięć przy krawędziach minimum 19 trafień w każdej orientacji. Anulowany dotyk i obrót nie wykonują podwójnego ruchu. Dziecko może samodzielnie przenieść i cofnąć bao.                                                                |
| Reakcja i płynność | Na początku i po 10 minutach wykonaj dwie aktywne próby po 60 sekund z głosem i parą. W każdej co najmniej 95% dotknięć daje widoczną reakcję do 100 ms. Cel to 60 FPS, minimum średnio 30 FPS i co najmniej 95% odstępów nie dłuższych niż 34 ms.                                                                  |
| Offline i ciągłość | Po pełnym pobraniu trzy razy otwórz grę w trybie samolotowym i obsłuż gościa. Sprawdź głos, wyciszenie, obrót, ograniczenie ruchu, uśpienie i wznowienie bez przeładowania. Obraz i zapis odpowiadają stanowi. Gra nie zależy od plików spoza aplikacji.                                                            |
| Zabawa             | Bez coachingu obserwuj zrozumienie zamówienia, ceny, ruchu i poprawiania błędów. Po pięciu dostawach sprawdź, czy dziecko chce kolejną. Nie mierz czasu rozwiązania.                                                                                                                                                |

Jeśli tablet nie daje rady, najpierw zmniejsz rozdzielczość renderowania 3D, uprość cienie, współdziel modele i ogranicz parę. Nie zmniejszaj przycisków ani ostrości HTML. Powtórz pomiar.
