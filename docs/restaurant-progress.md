# Restauracja Emi — stan prac

## Decyzje

- Pierwszy zakres to nowa restauracja z pełną obsługą jednej osoby oraz próbą dwóch zamówień i wspólnego gotowania.
- Wejście do kuchni otwiera restaurację. Wyspa, wygląd i zdobyte pamiątki zostają zachowane.
- Tacka mieści sześć bao, parowar dziesięć. Ceny mango, jagody i matchy wynoszą odpowiednio 2, 3 i 5 monet.
- Płatność następuje po prawidłowej dostawie. Pomyłki można naprawić bez kary i presji czasu.
- Stan restauracji jest lokalny i niezależny dla każdego z trzech slotów. Niedokończona runda nie jest wznawiana po przeładowaniu.
- Rozszerzenia z pięcioma systemami są zaplanowane po próbie podstawowej pętli z dzieckiem.

## Stan prac

- R-0.1–0.2. Terra opracowała dokumentację. Pierwszy przegląd Astra ustalił granicę cofania po dostawie, rosnące identyfikatory, zachowanie drugiego pudełka, obsługę pełnej tacki i parowaru oraz zgodność zapisu z pamiątkami.
- R-1.1–1.13. W źródłach jest grywalna restauracja. Pierwsza karteczka daje 7 monet, a karteczki drugiej rundy po 12 monet każda. Po powrocie można od razu wybrać dwoje gości. Restauracja ma 46 polskich nagrań. Polecenie `python3 tools/voice.py /ścieżka/do/pl_PL-gosia-medium.onnx --restaurant` odtwarza je przy zainstalowanych Piper, Node i FFmpeg.
- R-1.14. Przeszło 41 testów i trzy kontrole TypeScript w `npm test`, kompilacje `npm run build` i `npm run build:pages` oraz próby `npm run tablet` i `npm run tablet:pages`. Każda próba Chrome obejmuje pojedyncze i wspólne gotowanie, wypłatę i pamiątki, wyciszenie, zmianę orientacji, rozmiary i odstępy przycisków oraz trzy przejścia offline z odczytem fragmentu MP3. Kompilator Vite zgłasza ostrzeżenie o rozmiarze pakietu JavaScript z Three.js. Wersji nie opublikowano.
- Minutowa próba na komputerze w Chrome przy 1024 × 768 dała średnio 60 klatek/s, 95. percentyl 16,8 ms i 100% odstępów do 34 ms. Pomiar dotyczy przebudowanej sceny w lokalnym Chrome przed ostatnimi korektami interfejsu. Nie mierzono jeszcze opóźnienia dotyku na docelowym tablecie.

## Zmiany po pierwszej ocenie

- Terra rozbudowała scenę 3D i interfejs, Luna opracowała ilustracje SVG i testy wskazówek. Zasady wyglądu opisuje [kierunek artystyczny](restaurant-art-direction.md).
- Wprowadzono powitanie pandy, obsługę monet dotykiem, tackę i narzędzia przy stanowiskach oraz [wskazówki zależne od doświadczenia](restaurant-guidance.md). W rundzie dwóch gości widać obydwa pudełka.
- Zrzuty z lokalnej wersji można odtworzyć poleceniem `node tests/screens.mjs`, gdy działa serwer podglądu na porcie 4173. Pliki trafiają do pomijanego przez Git katalogu `test-results`.

## Następny krok

Sprawdzić na tablecie [kryteria odbioru](tablet-i-testy.md#kryteria-odbioru-na-docelowym-tablecie), w tym rozpoznawanie smaków, odsłuch, dotyk przy krawędziach, uśpienie, wznowienie oraz płynność po dziesięciu minutach. W krótkiej próbie domowej obserwować, czy dziecko samodzielnie odczytuje karteczkę, poprawia pomyłkę i odkrywa wspólne gotowanie. Po pięciu zamówieniach pozwolić wybrać kolejną obsługę, zmianę zabawy albo przerwę. Nie zbierać danych osobowych.

Po próbie zdecydować o poprawkach i przejściu do [pięciu rozszerzeń](restaurant-roadmap.md#etapy-24). Drugi przegląd Astra pozostaje na etap 4. Dodatkowe eskalacje wymagają zgody właściciela projektu.
