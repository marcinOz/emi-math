# Budowanie i wydawanie

[Wróć do README](../README.md) · [Testy](tablet-i-testy.md) · [Prywatność](prywatnosc.md)

Polecenia npm uruchamiaj w katalogu repozytorium obok `package.json`. Vite czyta `src/index.html` i `public/`; wynik `dist/` jest ignorowany przez Git i stanowi pakiet Firebase Hosting. Historyczne pliki statycznego wydania w korzeniu nie są używane do wdrażania.

## Powtarzalny build

Użyj Node.js 22.13+ lub zgodnej nowszej wersji LTS, npm i zainstalowanego Google Chrome do prób przeglądarkowych. Zapisz identyfikator rewizji źródłowej, wersje Node i npm oraz użyty plik blokady. Użyj `npm ci`, nie aktualizuj zależności podczas wydania. Normalny build korzysta z gotowych zasobów bez ponownego generowania tła ani głosu.

| Cel | Kompilacja | Podgląd | Test pakietu |
|---|---|---|---|
| GitHub Pages pod `/emi-math/` | `npm run build:pages` → `dist-pages/` | `npm run preview:pages` i adres Vite z końcówką `/emi-math/` | `npm run tablet:pages` |
| Hosting w katalogu głównym | `npm run build` → `dist/` | `npm run preview`, zwykle `http://localhost:4173/` | `npm run tablet` |

W obu przypadkach zacznij od `npm ci` i `npm test`. Kompilacja jeszcze raz sprawdza typy, buduje pakiet Vite i dołącza `licenses.txt` oraz service workera. Skrypt wylicza wersję cache z kodu workera oraz posortowanych ścieżek i zawartości plików w odpowiednim katalogu wyjściowym; nie skanuje korzenia repozytorium i nie dołącza `src/` ani plików npm. `npm run dev` nie rejestruje workera, więc nie służy do testu offline. Statyczny `dist/` można obejrzeć lokalnie także przez `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist`.

Chcąc odtworzyć wydanie, zbuduj ponownie z tej samej rewizji, pliku blokady i wersji narzędzi. Porównaj ścieżki i SHA-256 poszczególnych plików z zatwierdzonym buildem. Jeśli pakujesz ZIP do przekazania poza repozytorium, zachowaj też jego SHA-256. Metadane i kolejność wpisów ZIP mogą zmienić jego skrót mimo identycznych plików w środku; nie zakładaj identyczności różnych środowisk bez porównania.

## Firebase Hosting: publikacja

- GitHub Actions uruchamia workflow `.github/workflows/firebase-hosting.yml` po pushu na `main` lub ręcznie. Workflow wykonuje `npm ci`, `npm run build` i wdraża katalog `dist/` na kanał `live` witryny `emi-math`, wskazanej w `firebase.json`.
- Workflow wymaga sekretów repozytorium `FIREBASE_SERVICE_ACCOUNT` (dane konta serwisowego z uprawnieniami do wdrożenia) i `FIREBASE_PROJECT_ID`. Nie umieszczaj ich wartości w repozytorium ani w logach. Przed wdrożeniem sprawdź, czy są skonfigurowane i wskazują właściwy projekt.
- Przed pushem uruchom `npm test` i `npm run build`. Po pushu sprawdź wynik odpowiedniego commita w [GitHub Actions](https://github.com/marcinOz/emi-math/actions) oraz działającą witrynę Firebase. Oczekujący lub błędny workflow nie oznacza zakończonego wdrożenia.
- GitHub Pages jest wyłączony i nie jest celem publikacji. Nie kopiuj zawartości `dist-pages/` do korzenia repozytorium. Tryb Pages pozostaje dostępny do lokalnych testów starszego wariantu.
- W razie nieudanego wdrożenia sprawdź log workflow i konfigurację Firebase; po usunięciu przyczyny ponów workflow. Wycofanie zmian wykonuj kolejnym commitem bez przepisywania historii.

[Dokumentacja Firebase Hosting](https://firebase.google.com/docs/hosting).

## Kopie gry

Hosting korzysta z anonimowego Firebase Auth oraz domyślnej bazy Standard w europe-central2. Zmiany reguł lub dostawcy logowania wdrażaj przed hostingiem przez `npx -y firebase-tools@latest deploy --only auth,firestore --project emi-math`. Pozostaw wyłączone rozliczenia. Gra grupuje zmiany przez 15 sekund, pomija powtórki i zapisuje maksymalnie 512 KiB zaszyfrowanej historii na kod. Liczba kodów nie jest ograniczona przez grę. Nie ma płatnego TTL.

Kontrola reguł: brak listowania, kasowania, odczytu powiązania i dostępu do podkolekcji. Dokładna ścieżka historii pozwala anonimowemu klientowi pobrać szyfrogram. Odczyt treści wymaga kodu. Zmiana urządzenia wymaga dowodu powiązanego ze ścieżką i własnego UID. Reguły odrzucają obce UID, dodatkowe lub brakujące pola, błędne typy i rozmiary, pominięte lub powtórzone rewizje. Czas w zaszyfrowanej treści służy wyłącznie do prezentacji. Przed szerszą dystrybucją sprawdź reguły w emulatorze i ochronę limitów przed masowym tworzeniem kodów.
