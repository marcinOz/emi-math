# Architektura gry

[Wróć do README](../README.md) · [Kontrakt restauracji](restaurant-architecture.md) · [Testy](tablet-i-testy.md)

## Źródła i build

Vite czyta `src/index.html` oraz `src/`, zasoby pobiera z `public/`, a pakiet zapisuje do `dist/` albo `dist-pages/`. Tryb Pages używa podstawy `/emi-math/`. Główny `index.html` i zasoby w korzeniu obsługują osobno opublikowany build GitHub Pages. Wersja publiczna może różnić się od bieżących źródeł. Sama kompilacja ani edycja źródeł nie publikuje gry. Szczegóły są w [instrukcji wydania](wydania.md).

## Warstwy

| Warstwa                                                                   | Odpowiedzialność                                                                                                                                                                                                |
| ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/restaurant/model.ts`, `orders.ts`, `reducer.ts`                      | Typy, ceny, scenariusze i jeden deterministyczny stan restauracji. Czysty reducer nie korzysta z DOM, Three.js, zegara, losowości ani I/O. Liczby przedmiotów i ceny wynikają z rzeczywistej zawartości i menu. |
| `src/restaurant/play.ts`, `scene.ts`, `restaurant.css`                    | Łączą stan z przyciskami, sceną Three.js i nawigacją Emi. Scena i animacje odczytują stan, a reguły pozostają w reducerze.                                                                                      |
| `src/restaurant/audio.ts`, `cues.ts`, `public/voice/`                     | Podpisy i lokalne polskie nagrania oraz odtwarzanie po geście. Efekty korzystają z Web Audio. Gra nie wysyła głosu do usług zewnętrznych.                                                                       |
| `src/main.ts`                                                             | Prowadzi ekran tytułowy, zapisy, pracownię, wyspę, restaurację i pamiątki. Podłącza dostawę do utrwalenia salda w aktywnym slocie.                                                                              |
| `src/festival.ts`, `saves.ts`, `look.ts`, `festival-ui.ts`, `title-ui.ts` | Trzy lokalne sloty, migracja starego zapisu, postać, przyjaciele, pamiątki oraz ekran tytułu, wyspy i pracowni. Starsze osiągnięcia pozostają dostępne.                                                         |
| `tools/cache.mjs`, `tools/sw.ts`                                          | Generują pliki wydania i pamięć offline dla zakresu aplikacji. Cache zawiera zasoby gry, a nie ruchy gracza ani źródła npm.                                                                                     |

Kontrakt stanu, akcje, pojemności, granicę cofania po dostawie i migrację opisuje [architektura restauracji](restaurant-architecture.md). Identyfikatory bao są stabilne, a przedmiot znajduje się w jednym miejscu. Po prawidłowej dostawie status zamówienia i saldo zmieniają się raz. Historia przygotowania jest czyszczona, żeby cofanie nie odtworzyło wydanego pudełka.

TypeScript działa w trybie `strict`, z `noUncheckedIndexedAccess` i `exactOptionalPropertyTypes`. `tsconfig.logic.json` sprawdza reguły bez DOM, `tsconfig.worker.json` sprawdza workera, a główny `tsconfig.json` aplikację i testy. Typowanie nie zastępuje testów wykonalności ani pomiarów na urządzeniu.

## Zasoby

Malowane postacie, przyjaciele, pamiątki i maski włosów leżą w `public/art/`. Opcjonalne `npm run paint` generuje tła, a `node tools/masks.mjs` maski. Zwykła kompilacja korzysta z gotowych zasobów. Licencje Three.js, Nunito i Baloo 2 znajdują się w [licenses.txt](../licenses.txt).

Polski głos przygotowano lokalnie przy użyciu Piper 1.9.2 i modelu [pl_PL-gosia-medium](https://huggingface.co/rhasspy/piper-voices/tree/main/pl/pl_PL/gosia/medium). Opcjonalna regeneracja wymaga Piper, FFmpeg i pliku modelu wraz z `.onnx.json`. Uruchom `python3 tools/voice.py /ścieżka/do/pl_PL-gosia-medium.onnx` i odsłuchaj zmienione nagrania. Model nie jest dystrybuowany z grą.
