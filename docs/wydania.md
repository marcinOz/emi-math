# Budowanie i wydawanie

[Wróć do README](../README.md) · [Testy](tablet-i-testy.md) · [Prywatność](prywatnosc.md)

Polecenia npm uruchamiaj z katalogu głównego `marcinOz/emi-math`, obok `package.json` i `package-lock.json`. Źródła i bieżący build Pages współistnieją na `main`. Vite czyta `src/index.html` i `public/`; gotowy `index.html` w korzeniu jest osobnym plikiem używanym przez Pages. Katalogi `dist/`, `dist-pages/`, `node_modules/` oraz wyniki testów są ignorowane.

## Powtarzalny build

Użyj Node.js 22.13+ lub zgodnej nowszej wersji LTS, npm i zainstalowanego Google Chrome do prób przeglądarkowych. Zapisz identyfikator rewizji źródłowej, wersje Node i npm oraz użyty plik blokady. Użyj `npm ci`, nie aktualizuj zależności podczas wydania. Normalny build korzysta z gotowych zasobów bez ponownego generowania tła ani głosu.

| Cel | Kompilacja | Podgląd | Test pakietu |
|---|---|---|---|
| GitHub Pages pod `/emi-math/` | `npm run build:pages` → `dist-pages/` | `npm run preview:pages` i adres Vite z końcówką `/emi-math/` | `npm run tablet:pages` |
| Hosting w katalogu głównym | `npm run build` → `dist/` | `npm run preview`, zwykle `http://localhost:4173/` | `npm run tablet` |

W obu przypadkach zacznij od `npm ci` i `npm test`. Kompilacja jeszcze raz sprawdza typy, buduje pakiet Vite i dołącza `licenses.txt` oraz service workera. Skrypt wylicza wersję cache z kodu workera oraz posortowanych ścieżek i zawartości plików w odpowiednim katalogu wyjściowym; nie skanuje korzenia repozytorium i nie dołącza `src/` ani plików npm. `npm run dev` nie rejestruje workera, więc nie służy do testu offline. Statyczny `dist/` można obejrzeć lokalnie także przez `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`.

Chcąc odtworzyć wydanie, zbuduj ponownie z tej samej rewizji, pliku blokady i wersji narzędzi. Porównaj ścieżki i SHA-256 poszczególnych plików z zatwierdzonym buildem. Jeśli pakujesz ZIP do przekazania poza repozytorium, zachowaj też jego SHA-256. Metadane i kolejność wpisów ZIP mogą zmienić jego skrót mimo identycznych plików w środku; nie zakładaj identyczności różnych środowisk bez porównania.

## GitHub Pages: bieżący sposób publikacji

- Publiczny adres gry to [marcinoz.github.io/emi-math/](https://marcinoz.github.io/emi-math/). W `Settings → Pages` administratora wybrane jest **Deploy from a branch**, `main`, `/(root)`, z HTTPS. Za wydanie odpowiada wbudowany proces Pages. Skrypty źródłowe niczego nie publikują. Zobacz [instrukcję konfiguracji źródła Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
- W wydaniu gry skopiuj do korzenia **zawartość** `dist-pages/` bez nadrzędnego katalogu: `index.html`, `assets/`, `voice/`, pozostałe zasoby, manifest, licencje oraz `sw.js`. Zachowaj `.nojekyll`, źródła, README i `docs/`. Nie kopiuj katalogu `dist/` z bazą `/`.
- Źródła są publiczne w repozytorium i mogą być dostępne bezpośrednio pod ścieżkami Pages, bo Pages publikuje korzeń `main`. Nie są częścią pakietu gry ani pamięci offline. Nie umieszczaj w repozytorium danych graczy, sekretów, ZIP-ów, map źródeł, zależności ani wyników testów.
- Przy zmianie samych źródeł lokalna kompilacja niczego nie kopiuje do działającej wersji. Przed wydaniem gry sprawdź różnicę plików: usuń tylko nieużywane zasoby poprzedniego buildu, nie źródła ani dokumentację. Uruchom test pakietu pod `/emi-math/` i zachowaj zakres workera tego projektu. Nie zmieniaj głównej witryny właściciela na GitHub Pages.
- Po autoryzowanym pushu bez wymuszania sprawdź wynik wdrożenia dla właściwego commita w [GitHub Actions](https://github.com/marcinOz/emi-math/actions). Sprawdź anonimowy HTTPS, porównaj odpowiedzi i zawartość wszystkich zasobów z paczką, rozegraj misję i powtórz po odłączeniu sieci. Nie testuj wyłącznie w profilu, który mógł zachować stary cache.
- Jeśli release jest nieudany, wycofaj commit z buildem kolejnym zwykłym commitem, zachowując dokumentację i adres. Sprawdź status Pages i powtórz test na aktualnym wdrożeniu. Nie przepisuj historii. Już otwarte karty mogą nadal obsługiwać poprzednią wersję do ich zamknięcia.

Pierwsze statyczne wydanie gry: [commit `f40a0e3`](https://github.com/marcinOz/emi-math/commit/f40a0e33f30b45d24a63d1fd9bd339a813d14ff9), [zweryfikowany deploy](https://github.com/marcinOz/emi-math/actions/runs/50502505142). W publicznym teście wszystkie 33 pliki gry odpowiadały zatwierdzonemu pakietowi, a misja przeszła w Chrome online i offline.

## Firebase Hosting: przyszły cel, nie bieżące wdrożenie

W źródłach jest `firebase.json` z `hosting.public: dist` i nagłówkami bezpieczeństwa, w tym CSP ograniczającą źródła do aplikacji oraz wyłączeniem dostępu do kamery, mikrofonu i geolokalizacji. Nie ma przypisania do projektu ani witryny. Te nagłówki są testowane przez lokalny podgląd Firebase; nie należy przypisywać tej konfiguracji GitHub Pages.

1. Przed utworzeniem projektu lub wysłaniem czegokolwiek uzgodnij prywatnie właściwe konto operatora, identyfikator projektu, witrynę, publiczny adres i zakres kosztów. Konto operatora nie jest kontem gracza.
2. Wyjaśnij zakres dostępu: standardowy Firebase Hosting udostępnia stronę i pliki publicznie. Jeśli dostęp ma być wyłącznie rodzinny, najpierw uzgodnij i sprawdź kontrolę dostępu również do statycznych zasobów. Ukryty adres lub klientowy ekran logowania nie zabezpiecza publicznych plików.
3. Dopiero po oddzielnej zgodzie operator przygotowuje `dist/`, uruchamia testy lokalne i publikuje na wskazanej witrynie przez oficjalne narzędzia Firebase. Korzysta z `firebase.json` w katalogu głównym, bez danych konta w repozytorium.
4. Powtórz anonimowy test HTTPS, zasobów, dźwięku, misji, wymiany wersji i offline na docelowym adresie. Zmiana domeny oznacza nowe pobranie offline oraz odrębne dane przeglądarki. Nie wyłączaj działającego Pages bez decyzji o migracji.

[Oficjalna dokumentacja Firebase Hosting](https://firebase.google.com/docs/hosting).
