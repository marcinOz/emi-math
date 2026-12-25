# Kierunek artystyczny Dreambound

## Atlas portretów

`/public/dreambound/portraits.webp` to autorska plansza 4 × 3 z równymi kaflami 362 × 362 px, bez odstępów i ramek. Kolejność czytania: od lewej do prawej, od góry do dołu.

1. pszczoła, pisklę, królik, żaba
2. młody smok, panda, lis, niedźwiedź
3. rozwinięty smok, majestatyczny smok niebiański, Emi z ciemnymi włosami w dwóch kokach, księżniczka kotka Mimi

Każdy kafel pokazuje wycentrowany portret postaci na tle nocnego, gwiezdnego nieba. Wspólny język ilustracji to kolekcjonerskie figurki o porcelanowym połysku, złote zdobienia, duże przyjazne oczy oraz świetliste akcenty różu, turkusu i fioletu. Atlas ma proporcje 4:3 (1448 × 1086 px); można go próbkować po siatce bez dodatkowych marginesów.

## Tło planszy

`/public/dreambound/sky.webp` (1536 × 1024 px) przedstawia pałace unoszące się po bokach, chmury i gwiaździste niebo. Ciemny, spokojny środek pozostawia miejsce na elementy rozgrywki. Paleta łączy granat i teal z fioletem, różem oraz ciepłym złotem. Kadr jest bez napisów i interfejsu.

## Użycie

Portrety są przeznaczone do kart i znaczników postaci; tło do pełnoekranowej planszy. Zachowuj kolejność atlasu przy mapowaniu indeksów postaci. W małych rozmiarach kadruj środek kafla, by nie ucinać uszu, rogów ani ozdób.

## Atlas zaklęć

`/public/dreambound/spells.webp` to plansza 2 × 2 (1254 × 1254 px), bez odstępów; górny rząd ma 558 px wysokości, dolny 696 px. Kolejność kafli: zaklęte czerwone jabłko, lodowy płatek śniegu, tort w kształcie gwiazdy, ozdobne magiczne lustro. Każdy przedmiot jest centralnym, czytelnym motywem na nocnym tle, ze złotymi detalami i porcelanowym połyskiem. Rozmiar tła CSS dla każdego rzędu wyznacza `spellAtlasSize` w `art.ts`; pozycje to kolejno lewy górny, prawy górny, lewy dolny i prawy dolny kafel.

## D4: nowe wzory i złoto

36 nowych wzorów ma oddzielne ilustracje WebP w `public/dreambound/{id}.webp` (identyfikatory i źródła w `cards.md`). Osiem portretów przeciwników, w tym Mimi, używa osobnych plików `public/dreambound/{id}-portrait.webp`. Mapowanie obsługuje `src/dreambound/art.ts` z uwzględnieniem bazowej ścieżki aplikacji. Dotychczasowe 12 zachowuje istniejące atlasy, podobnie jak formy smoka. Złoty wariant jest ramką i oznaczeniem wyglądu; nie zmienia liczb ani zasad. Brakujące nagrania nowych wzorów są jawnie oznaczone w `voice-registry.ts`; tekst opisu pozostaje dostępny, a niedostępny odsłuch jest ukryty.

## D4.1 C — mapa krain

Mapa korzysta z osobnego nocnego tła `map-sky.webp` i ośmiu przezroczystych ilustracji `island-{id}.webp`. Wyspy układają się w konstelację 1–3–3–1: od Mimi, przez dwie trójki krain, do Luny. W pionie droga biegnie z góry na dół, w poziomie od lewej do prawej. Ilustracja wraz z podpisem jest przyciskiem; portret nie zasłania głównego motywu. Mgła oznacza zamknięte krainy, poświata otwarte, a zielona pieczęć zdobyte. Ścieżki i wyspy korzystają z tych samych współrzędnych.

## D4.1 D — oprawa nagrody

Rewers `reward-back.webp` jest wspólny dla wszystkich kart, aby nie zdradzać ich tożsamości przed odkryciem. Szkatułka `reward-chest.webp` należy do ekranu prezentu. Awersy i podgląd korzystają z ilustracji kart, w tym z atlasów zaklęć i stworzeń. Obie nowe grafiki trafiają do pamięci offline obu wersji. Ruch przy odkrywaniu można wyłączyć ustawieniem systemowym.

## D4.1 E — złote wydania

Złote karty zachowują ilustrację zwykłego wzoru. Wspólny emblemat `gold-crest.webp` (ImageGen, 512 × 284 px z przezroczystością) powtarza motyw skrzydlatej opalowej gwiazdy z rewersu. Na górze tłoczonej ramki zostaje widoczny także w bezruchu. Po odkryciu lub powiększeniu po ramce raz przesuwa się refleks, a portret delikatnie rośnie. Przy ograniczonym ruchu oba efekty są wyłączone. Na planszy oznaczenie przysługuje wyłącznie kartom Emi.
