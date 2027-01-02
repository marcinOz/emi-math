# Dreambound — Plan ulepszeń: magia, animacje i różnorodność (dla Emi)

> **Kontekst:** Po zagraniu w Rozdział II Emi stwierdziła, że *„to jest to samo cały czas”*. Dla dziecka w pierwszej klasie gra karciana musi być przede wszystkim magicznym, żywym doświadczeniem: każda wyspa powinna zaskakiwać czymś nowym, rzucona śnieżka musi lecieć i wyraźnie mrozić stworzenie, a tarcza musi być widoczną złotą bańką, która pęka przy pierwszym trafieniu.
>
> **Ograniczenia projektowe:** ciepły, bajkowy styl ilustrowanej książeczki (*porcelain storybook / Studio Ghibli-kawaii*), polski interfejs i polski lektor offline, duże pola dotykowe na tablet (`≥ 56 px`, orientacja pionowa `768×1024` i pozioma `1024×768`), płynne **60 fps na średniej klasy tablecie z Androidem**, pełne działanie offline (Service Worker z `tools/cache.mjs`, zero zapytań zewnętrznych), brak zegara i karzących mechanik.

---

## 1. Diagnoza: dlaczego gra wydaje się teraz „cały czas tym samym”

Analiza aktualnego kodu w `src/dreambound/` i zasobów w `public/dreambound/` pokazuje pięć konkretnych, mierzalnych przyczyn monotonii i niedosytu wizualnego.

### 1.1. 78 kart w kodzie, ale ogromna monotonia efektów i tylko 5 zaklęć

- W `src/dreambound/engine.ts` (`CARDS`) oraz `src/dreambound/catalog.ts` (`EXPANSION`, `NIGHT_CARDS`) jest łącznie **78 kart**: 12 bazowych + 4 z D4.1 + 32 z `EXPANSION` (Rozdział I) + 30 z `NIGHT_CARDS` (Rozdział II).
- Z tych 78 kart aż **73 to stworzenia**, a tylko **5 to zaklęcia**: `apple`, `snowflake`, `cake`, `mirror` z bazy oraz zaledwie **jedno** nowe zaklęcie w całym Rozdziale II (`piorko`). Zaklęcia są najbardziej „widowiskowym” typem kart dla dziecka — ich niemal całkowity brak w Rozdziale II odbiera grze momenty magii.
- W Rozdziale I aż **15 kart to karty „waniliowe”** (`ability: "plain"`, bez żadnej umiejętności), a wiele kart z umiejętnościami to identyczne klony statystyk (np. `kitten`, `macaron`, `pearl` i `owl` mają dokładnie ten sam koszt `2`, moc `2` i umiejętność `shield`).
- W Rozdziale II (`NIGHT_CARDS`) aż **20 z 30 kart** obraca się wokół drobnych premii `+1` (koszt 1–3, moc 1–3, mały bonus od iskry lub światła). Brakuje efektów, które naprawdę zmieniają planszę i wywołują uśmiech dziecka: zamrażania, przywoływania małego pomocnika, dawania karty-prezentu do ręki, prostego wyboru z 2 obrazków, zamiany miejsc czy odradzania się w złotych iskrach.

### 1.2. 75% talii każdego rywala w Rozdziale II jest niemal identyczne

- W `src/dreambound/engine.ts` (`opponentDeck()`, linie 244–283) każda z 10 talii nocnych rywali (`rudek` → `strazniczka`) składa się z:
  - **10 dokładnie takich samych kart z Rozdziału I** (`bee`, `rabbit`, `dragon`, `panda`, `fox`, `bear`, `apple`, `snowflake`, `cake`, `mirror`),
  - u 9 z 10 rywali dodatkowo tych samych **2 kart iskry** (`swietlik`, `cma`),
  - i zaledwie **4 kart charakterystycznych dla wyspy** (2 kopie podpisu rywala + 2 karty partnerów).
- W praktyce **12 z 16 kart (75%) w talii rywala powtarza się od wyspy do wyspy**. Niezależnie od tego, czy Emi walczy z Salamandrą, Wydrą, Borsukiem czy Krukiem, w większości tur ogląda te same Króliki, Pszczoły, Niedźwiedzie, Świetliki i Ćmy.
- Dodatkowo sama Emi często gra w Rozdziale II **tą samą talią co w Rozdziale I**, bo ręczne przebudowanie 16-kartowej talii z walidacją (`deckProblems` w `engine.ts`) jest dla 7-latki trudne i nużące, a edytor w `src/dreambound/play.ts` nie oferuje szybkich, 1-klikowych talii tematycznych.

### 1.3. Wszystkie 18 wysp ma dokładnie tę samą strukturę pojedynku i brak osobowości AI w Rozdziale II

- Każdy z 18 pojedynków (8 w Rozdziale I + 10 w Rozdziale II) rozgrywa się według identycznego schematu: 9 rund, zawsze te same 3 źródła (`Księżyc`, `Gwiazda`, `Słońce`), zawsze punktowanie po rundach `3 / 6 / 9` za `1 / 1 / 2` pkt, zawsze mana `2..10`, brak specjalnej zasady wyspy i brak wydarzeń w połowie meczu.
- Mechanika światła (`lightLane()` w `engine.ts:388–396`) działa wyłącznie na **4 z 10 wysp** Rozdziału II (`lunetka`, `rosiczka`, `rys`, `strazniczka`) i daje tylko pasywne `+1`. Na pozostałych 14 wyspach 8 kart światła/cienia staje się martwymi kartami bez efektu (`play.ts:558` wyświetla nawet o tym ostrzeżenie).
- W `chooseAiAction()` (`engine.ts:987–1196`) rywale z Rozdziału I mają choć proste preferencje (`bubu` grupuje, `piko` skacze, `yuki` osłabia, `aura` lubi zaklęcia). Natomiast **żaden z 10 rywali Rozdziału II nie ma własnej wagi ani osobowości w `rank()`** (jedynym wyjątkiem jest wybór stworzenia u Rudka w `prepareIntent`). Wszyscy grają według jednego, identycznego algorytmu.
- Zapowiedź zamiaru (`intent`) to wyłącznie mały przycisk tekstowy w nagłówku (`.db-intent`) i 18-pikselowa strzałka `➤` (`.db-plan-pin`). Rywale nie reagują, nie mówią nic do Emi i nie mają żadnej ekspresji na planszy.

### 1.4. Animacje są „płaskie”, niekompletne i nie pokazują magii

- **Śnieżynka (`snowflake`) nie wygląda jak śnieżka i nie mrozi celu:** w `src/dreambound/spell-fx.ts` i `spell-fx.css` pocisk `.db-spell-fx__bolt` to zwykła 23-pikselowa kropka z `radial-gradient`, a po trafieniu pojawia się cienki pierścień i 7 małych gwiazdek. Nie leci kula śnieżna z płatkami, a trafione stworzenie w żaden sposób nie zamarza (brak szronu, sopli, drżenia czy kruszenia lodu przy zniknięciu).
- **Tarcza (`shield`) jest prawie niewidoczna:** w `src/dreambound/board.ts:488` i `board.css:288` aktywna tarcza to zaledwie **11-pikselowe emoji `🛡`** wciśnięte w prawy górny róg kafelka (`56×56 px`). Przy trafieniu Śnieżynką `spell-fx.ts` mruga na 440 ms błękitnym owalem (`db-spell-fx__ring--shield`) i napisem `Zablokowano`, po czym emoji po prostu znika. Nie ma **złotej bańki ochronnej** wokół całego stworzenia ani efektu jej **pękania / rozprysku** przy pierwszym ciosie.
- **Brak animacji większości zdarzeń gry:**
  - `board.ts:285–287` natychmiast wywołuje `commitAction()` dla każdej akcji innej niż `play` — **skoki (`move`) i wycofania (`retreat`) teleportują karty bez żadnego ruchu**.
  - Efekty wejścia i pasywki stworzeń (`boost`, `boost2`, `royal`, `weaken` Yuki/Lodowego Lisa, `grow`, `magic`, `sparks`, ewolucja `dragon` przy 5 i 10 mocy, usunięcie stworzenia `removed` przy 0 mocy) **nie mają żadnych efektów wizualnych** — liczby mocy cicho przeskakują przy pełnym `app.innerHTML = ...`.
  - Nowe zaklęcie `piorko` nie ma nawet własnej palety w `spell-fx.ts` (wpada w fallback `"mirror"`).
  - `src/dreambound/summon.ts` (stary prototyp Three.js WebGL dla 8 kart bazowych) jest martwym kodem nieużywanym w `board.ts`, podczas gdy `three` nadal obciąża listę zależności i licencji.
- **Blokady architektoniczne:**
  - `engine.ts` zwraca zbyt skąpe zdarzenia `Event` (`{ type, player, card, lane, message }`) — nie raportuje szczegółów takich jak `creatureId`, `delta`, `cause`, `shieldBroken`, `fromLane/toLane`, `sparkCreated/Consumed`, `evolved`. Przez to `board.ts:320–327` ręcznie „zgaduje” skutki zaklęć jeszcze przed wywołaniem `reduceDuel`.
  - `board.ts:493` przy każdym `render()` nadpisuje cały `app.innerHTML`, co uniemożliwia utrzymywanie płynnych przejść CSS między stanami i delikatne animowanie pojedynczych kafelków.
  - W trybie poziomym tabletu kafelki stworzeń (`.db-socket` w `duel-layout.css:191`) mają zaledwie `42–56 × 48–60 px` — ilustracje są za małe, by dziecko mogło podziwiać złotą bańkę, szron i szczegóły zwierzątek.

### 1.5. Brak bajkowego udźwiękowienia FX

- Cała gra ma dokładnie **jeden** efekt dźwiękowy (`public/dreambound/card.mp3`) odgrywany wyłącznie przy zagraniu karty przez Emi (`board.ts:178`). Brakuje świstu lecącej śnieżki, trzasku mrozu, dźwięcznego pęknięcia złotej bańki, harfy wzmocnienia, miękkiego skoku czy iskrzenia świetlików.

---

## 2. System efektów wizualnych (VFX) — architektura „magii na żywo”

### 2.1. Wybór technologii i uzasadnienie wydajności (60 fps na średnim tablecie Android)

Zamiast ciężkiego Three.js / WebGL (tworzenie kontekstu WebGL na kartę powoduje 150–300 ms zacięcia na Androidzie, ryzyko `webglcontextlost` i wyższe zużycie baterii) oraz zamiast tworzenia dziesiątek elementów DOM per cząsteczka, projektujemy **lekką architekturę hybrydową 3-warstwową**:

| Warstwa | Technologia | Do czego służy | Koszt wydajnościowy na tablecie |
| :--- | :--- | :--- | :--- |
| **1. Stany trwałe na kafelkach** | CSS (`transform`, `opacity` na warstwie GPU) + lekkie inline SVG | Złota bańka tarczy, szron/lód zamrożenia, żywa kulka Iskry, snop Światła na źródle, aura ewolucji Smoka | Minimalny; zero layout thrashingu, zero `backdrop-filter` na ruszających się elementach |
| **2. Cząsteczki i pociski** | **Jeden współdzielony `<canvas>` 2D** (`.db-fx-canvas`, `position: fixed; inset: 0; pointer-events: none`) | Lecąca śnieżka z ogonem płatków, wybuch kryształków lodu, rozprysk pękającej złotej bańki, iskry, płatki/gwiazdki wzmocnienia, delikatny ambient wyspy | `< 1,5 ms` na klatkę przy limicie 120 cząsteczek i `dpr = Math.min(devicePixelRatio, 1.5)`; pętla `rAF` **zatrzymuje się całkowicie (0% CPU)**, gdy kolejka jest pusta |
| **3. Ruch elementów i liczby** | Web Animations API (`element.animate`) na wyizolowanej warstwie `.db-fx-dom` | Płynne skoki kart (`FLIP` z kafelka A do B), drżenie trafionej karty, pęknięcie SVG bańki, wyskakujące liczby `+2` / `−2` / `Tarcza!` | Kompozytowane na wątku GPU (tylko `transform` + `opacity`) |
| **4. Efekty dźwiękowe** | Lekki syntezator **Web Audio API** (`src/dreambound/sfx.ts`) | 8–10 bajkowych SFX zero-latency (śnieżka, mróz, pęknięcie bańki, tarcza, wzmocnienie, skok, iskra, ewolucja, wygrana) | 0 KB zasobów sieciowych, 100% offline, pełne poszanowanie `isMuted()` |

**Zasady wydajności i dostępności (obowiązkowe dla wszystkich pakietów VFX):**
- **Zero `box-shadow` i `filter: blur()` animowanych w klatkach** (zamiast tego pre-renderowane radial-gradienty na `<canvas>` lub statyczny glow z animowanym `opacity`).
- **Pełne `prefers-reduced-motion: reduce`**: tarcza i zamrożenie pozostają w 100% czytelne jako statyczne nakładki, bez cząsteczek i szybkiego ruchu, a etykiety zmian pokazują się krótko bez wstrząsów.
- **Bezpieczne anulowanie (`cancel()`)**: wyjście do menu lub unmount planszy natychmiast czyści `rAF`, timery, animacje WAAPI i nakładkę.
- **Usunięcie martwego `summon.ts`**: zamyka ścieżkę przypadkowego ładowania `three` w Dreambound (jeśli `three` jest używane wyłącznie przez `summon.ts`, odciąża to też projekt; jeśli używają go inne moduły `emi-math`, usuwamy tylko `src/dreambound/summon.ts`).

### 2.2. Przepływ danych: `RichEvent` (silnik) → `VfxRunner` (choreografia) → aktualizacja planszy

Aby UI nie musiało już „zgadywać” skutków kart, wprowadzamy czysty, deterministyczny potok:

1. **Silnik (`engine.ts`)** przypisuje każdemu stworzeniu stabilne `instanceId` (pole już istnieje w `Creature`) i podczas `reduceDuel(state, action)` emituje uporządkowaną listę bogatych zdarzeń `RichEvent`:
   - `play-card` (`player`, `card`, `lane`, `creatureId?`, `targets?`)
   - `move-creature` (`player`, `creatureId`, `card`, `fromLane`, `fromIndex`, `toLane`, `toIndex`)
   - `power-change` (`player`, `lane`, `creatureId`, `delta`, `newPower`, `cause`: `"frost" | "weaken" | "apple" | "cake" | "mirror" | "boost" | "grow" | "magic" | "spark" | "twist"`)
   - `shield-gain` (`player`, `lane`, `creatureId`, `cause`)
   - `shield-break` (`player`, `lane`, `creatureId`, `cause`: `"snowflake" | "weaken" | "twist"`)
   - `freeze-apply` / `freeze-thaw` (`player`, `lane`, `creatureId`)
   - `spark-create` / `spark-consume` (`player`, `lane`, `creatureId?`)
   - `creature-evolve` (`player`, `lane`, `creatureId`, `stage`)
   - `creature-removed` (`player`, `lane`, `creatureId`, `card`, `cause`)
   - `creature-rebirth` (`player`, `lane`, `creatureId`, `card`)
   - `lane-light-shift` (`fromLane`, `toLane`)
   - `score-lane` (`lane`, `winner`, `points`)
   - `intent-blocked` (`opponent`)
   - `twist-trigger` (`twistId`, `lane?`, `message`)
2. **Adapter (`vfx-adapter.ts`)** przed nadpisaniem stanu zapisuje mapę geometrii `Map<creatureId, DOMRect>` oraz prostokąty źródeł (`lane-emi-0` itd.) i ręki.
3. **Sekwenser (`vfx/runner.ts`)** odtwarza zdarzenia w krótkich, soczystych krokach (całość akcji Emi trwa **550–850 ms**, nigdy nie zamula tempa gry!), wywołując odpowiednie efekty z `VfxRegistry` oraz dźwięki z `sfx.ts`.
4. **Częściowa aktualizacja / bezinwazyjne `render()`:** w trakcie trwania choreografii warstwa `.db-fx-canvas` i `.db-fx-dom` żyją poza kontenerem przerenderowywanym przez `board.ts` (jako rodzeństwo `.db-app` wewnątrz `.db-board-app`), a docelowo aktualizujemy stan kafelków bez migotania całej planszy.

### 2.3. Szczegółowa specyfikacja 2 efektów priorytetowych (wymaganie Marcina)

#### A. Rzut Śnieżką (`snowflake` / `weaken` / `freeze`) — lot + widoczne mrożenie
1. **Start (0–100 ms):** z karty Śnieżynki (lub od przeciwnika po krótkim reveal karty) formuje się wyraźna **śnieżka** (okrągła, jasnobłękitna kula śniegu z białym połyskiem i kryształowym rdzeniem, `28–34 px` średnicy — nie rozmyta kropka!).
2. **Lot po łuku (100–480 ms):** śnieżka leci wyraźną parabolą (w szczycie powiększa się do `1.35×` dla poczucia głębi) i co 16 ms zostawia za sobą **ogon wirujących płatków śniegu i zimnej mgiełki** na `<canvas>` (SFX: miękki świst wiatru).
3. **Trafienie w cel BEZ tarczy (480–850 ms):**
   - Rozbłysk lodowej gwiazdy + 18 kryształków śniegu rozpryskujących się na boki.
   - **Efekt mrożenia na stworzeniu:** na kafelku stworzenia pojawia się półprzezroczysta **lodowa tafla z kryształowymi soplami u góry i oszronioną ramką** (`.db-fx-frost-hit`), stworzenie wykonuje 2 szybkie drgnięcia „brrr!” (`translateX(±4px)`), a w górę wypływa lodowa etykieta `−2` (SFX: krystaliczny trzask lodu).
   - Jeśli zaklęcie/umiejętność nakłada status **Zamrożenie (`frozen`)**, lodowa skorupa zostaje na kafelku do końca tury i potem widowiskowo **topnieje** z kropelkami wody!
   - Jeśli moc stworzenia spada do `≤ 0` (`creature-removed`), zamarznięta karta przez 280 ms pęka i **rozsypuje się w wir skrzących się płatków śniegu**, znikając miękko z planszy.

#### B. Złota Bańka Tarczy (`shield`) — stale widoczna i pękająca przy pierwszym ciosie
1. **Stan stały (`.db-shield-bubble`):** zamiast mikroskopijnego 11-pikselowego emoji `🛡`, każde stworzenie z `c.shield === true` jest otoczone **półprzezroczystą, świetlistą złotą bańką** (wystającą 3–4 px poza ramkę slotu, `border-radius: 50% / 46%`):
   - ciepłe złoto-miodowe obramowanie z delikatnym opalizującym refleksem u góry po lewej,
   - powolny, bajkowy połysk przesuwający się po łuku bańki (tylko `transform: rotate` / `opacity`),
   - 100% widoczności ilustracji w środku (środek bańki niemal całkowicie przezroczysty, jedynie lekka złota poświata przy krawędziach).
2. **Zyskanie tarczy (`shield-gain`):** bańka „nadmuchuje się” od środka kafelka ze sprężystym efektem (`scale(0.2 → 1.14 → 1.0)`, `320 ms`) i złotym dźwiękiem dzwoneczka (dla Piórka dodatkowo spływa złote piórko!).
3. **Pierwsze trafienie i pęknięcie (`shield-break`):**
   - Lecąca śnieżka (lub lodowa fala Yuki) zatrzymuje się **na powierzchni złotej bańki** (nie na samej karcie!), odbija się lekko wstecz i rozpryskuje w śnieg.
   - Na bańce pojawia się na `140 ms` **złota siatka pęknięć** (inline SVG), bańka błyska jasno-złoto i robi **`POP!`** — rozpada się na **18–22 złotych bąbelków i świetlistych odłamków** na `<canvas>` (SFX: krystaliczno-bańkowe „ping-pop!”).
   - Stworzenie pod spodem pozostaje nietknięte (robi krótki uśmiechnięty podskok `scale(1 → 1.08 → 1)`), pojawia się czytelny napis `Tarcza pękła!` / `Ochrona!`, a warstwa `.db-shield-bubble` znika z kafelka.

### 2.4. Katalog efektów VFX dla wszystkich istniejących i nowych słów kluczowych

| Zdarzenie / Słowo kluczowe | Karty przykładowe | Efekt wizualny (Canvas + CSS/WAAPI) | Dźwięk SFX |
| :--- | :--- | :--- | :--- |
| **Zagranie stworzenia** (`play`) | wszystkie stworzenia | Lot karty po łuku + złoty krąg lądowania + 8 małych iskierek pyłku (większe dla kosztu 4) | Miękki „puff” + dzwoneczek |
| **Śnieżynka** (`snowflake`) | Śnieżynka | Lecąca śnieżka z ogonem płatków → lodowe uderzenie, szron + sople, drżenie, `−2` (lub pęknięcie złotej bańki) | Świst + chrupnięcie lodu |
| **Osłabienie obszarowe** (`weaken`) | Yuki, Lodowy Lis | Fala błękitnego mrozu przechodząca przez całe wrogie źródło od lewej do prawej, mini-sople na każdym wrogu (`−1` lub pęknięcie tarczy) | Mroźny podmuch |
| **Złota Bańka** (`shield`) | Panda, Kotek, Ul, Borsuk, Piórko, Złota Bańka | Stała złota bańka wokół kafelka; pojawienie: sprężyste nadmuchanie; zbicie: siatka pęknięć + wybuch złotych odłamków | Dzwonek / „ping-pop!” |
| **Jabłko / Leczenie / Buff** (`apple`, `kakao`) | Jabłko, Ciepłe Kakao | Ciepły pomarańczowo-złoty promień z listkami/serduszkami, karta podskakuje, wyskakuje `+2` | Ciepła harfa w górę |
| **Tort** (`cake`) | Tort | 4 pastelowe gwiazdki lukru lecą kaskadowo co 80 ms do wybranych celów, każda daje mini-rozbłysk i `+1` (z sumą na końcu) | 4 rosnące nutki dzwonka |
| **Lustro** (`mirror`) | Lustro | Fioletowo-złoty błysk zwierciadła, „duch” portretu stworzenia wyskakuje na bok i wchłania się z powrotem, dając `+N` | Magiczny akord |
| **Wzmocnienie sąsiadów** (`boost`, `boost2`, `royal`) | Lis, Mimi, Bubu, Nori, Luna, Ryś | Od wejściowego stworzenia rozchodzi się złoty pierścień fali obejmujący sąsiadów na tym źródle; każdy podskakuje z `+1` lub `+2` | Promienny akord |
| **Wzrost** (`grow`, `kret`, `senek`) | Kurczak, Iskierka, Żar, Smoczek | Po punktowaniu z kafelka wyrastają złote iskry/listki, karta rośnie impulsowo i pokazuje `+1` | Wesoły wzlot 2 nut |
| **Magia** (`magic`, `kruk`) | Aura, Blask Gwiazd, Kruk | Po rzuceniu zaklęcia fioletowa nić światła łączy zaklęcie z Aurą/Krukiem, dając `+1` lub zapalając Iskrę | Iskrzący blask |
| **Skok / Ruch** (`move`) | Żaba, Piko, Chmurka, Wydra, Łabędź, Lunetka | Płynna animacja FLIP po wysokim łuku z miękkim cieniem pod kartą i śladem pyłku (u Wydry zostaje Iskra, za Łabędziem leci świetlista kulka!) | Miękki „boing” |
| **Iskra** (`spark-create` / `spark-consume`) | Świetlik, Ćma, Salamandra, Strażniczka | Zamiast statycznego `⚡`: żywa, unosząca się świetlista kulka (świetlik) nad źródłem; przy zużyciu przelatuje świetlistym strumieniem w kartę i rozbłyska | Błysk świetlika |
| **Wędrujące Światło** (`lightLane`) | Lunetka, Rosiczka, Ryś, Strażniczka | Ciepły, półprzezroczysty snop światła księżycowo-słonecznego opadający na aktywne źródło + płynne przesunięcie po punktowaniu | Miękki szum światła |
| **Ewolucja** (`creature-evolve`) | Smok (5 i 10 mocy), Biedronka (3 przyjaciół) | Złoty wir świetlny wokół kafelka, krótkie powiększenie `1.25×`, podmiana portretu w szczycie błysku + 20 gwiazdek | Krótka fanfara! |
| **Zniknięcie** (`creature-removed`) | dowolna karta przy `0` mocy | Karta zamienia się w wir delikatnych gwiazdek/płatków (bez przemocy!) i unosi się w górę, znikając | Delikatne „poof” |
| **Zamrożenie / Odmrożenie** (`frozen`) | Śnieżny Bałwanek, Kryształek Lodu | Trwała lodowa oprawa + kryształki na kafelku do końca tury; odmrożenie: 8 spadających kropelek wody i ciepły błysk | Trzask / kropelki |
| **Odrodzenie** (`rebirth`) | Feniks Pisklak | Przy usunięciu ognisto-złoty wir piórek leci z planszy prosto do ręki Emi, a karta ląduje z `+1` mocy! | Ognista harfa |
| **Punktowanie źródeł** (`score-lane`) | Rundy 3, 6, 9 | Z wygranych źródeł startują świetliste kryształki punktów lecące prosto do licznika wyniku przed pokazaniem podsumowania | Kryształowy akord |

---

## 3. Różnorodność rozgrywki: koniec z „tym samym cały czas”

Aby każdy kolejny pojedynek i każda kolejna wyspa były dla Emi małą przygodą, zmieniamy rozgrywkę w **pięciu warstwach**:

### 3.1. Przebudowa talii i osobowości 10 rywali Rozdziału II

Usuwamy monotonię 12 powtarzających się kart bazowych z `opponentDeck()`. Każda wyspa Rozdziału II dostaje:
1. **Tematyczną 16-kartową talię** (max 4–5 kart z bazy dopasowanych klimatycznie, np. u Borsuka Panda i Kotek z tarczami, u Kruka dużo zaklęć i Aura, u Wydry i Łabędzia Żaba/Delfin/Jaskółka — ZERO przypadkowego Niedźwiedzia i Pszczoły w każdej talii!).
2. **Własny profil AI w `chooseAiAction()`**, który wyraźnie zmienia styl gry przeciwnika:

| Rywal (Rozdział II) | Motyw talii | Osobowość AI w `chooseAiAction()` | Krótkie dymki reakcji (przykłady) |
| :--- | :--- | :--- | :--- |
| **Rudek** (Zatoka Rudka) | Zapowiedzi + lekkie stworzenia + niespodzianki | Gra agresywnie na 2 źródła, uczy czytania zapowiedzi | *„Zobaczysz mój ruch!”* / *„Ojej, przejrzałaś mnie!”* |
| **Salamandra** (Las Świetlików) | Iskry i konsumenci iskier | Zawsze najpierw zapala iskrę, potem wrzuca konsumenta na to samo źródło | *„Złapmy świetliki!”* / *„Ale blask!”* |
| **Lunetka** (Wędrujący Księżyc) | Światło i cień | Celuje kartami światła w oświetlone źródło, a Śpioszka chowa w cieniu | *„Księżyc już świeci!”* / *„Cichutko w cieniu…”* |
| **Wydra** (Most Wydry) | Skoki + zostawianie iskier | Aktywnie przeskakuje Wydrą i Pliszką przed zagraniem kart, budując łańcuchy iskier | *„Plusk na drugie źródło!”* |
| **Rosiczka** (Zatopiony Sad) | Oświetlone źródło + wzmacnianie | Silnie broni aktywnego światła, kumuluje Gruszki i Kreta w cieniu | *„Kropelka rosy dla przyjaciół!”* |
| **Borsuk** (Twierdza Borsuka) | Złote Bańki i obrona | Priorytetowo zakłada tarcze najsilniejszym stworzeniom i prowokuje Kasztankiem | *„Moja złota bańka!”* / *„Oj, pękła!”* |
| **Kruk** (Pracownia Kruka) | Zaklęcia + dobieranie kart | Oszczędza zaklęcia do zagrania przy Kruku/Aurze, używa nowych czarów | *„Czas na odrobinę magii!”* |
| **Łabędź** (Jezioro Odbić) | Przenoszenie iskier + kopie | Przenosi iskry na puste źródło i odpala Nenufar na pełnym torze | *„Spójrz w taflę jeziora!”* |
| **Ryś** (Przełęcz Rysia) | Zwinne skoki + samotny Świstak | Wykorzystuje puste źródła pod Świstaka, a potem doskakuje Kozicą | *„Szybki skok przez przełęcz!”* |
| **Strażniczka** (Latarnia Snów) | Finałowa kombinacja wszystkich mechanik | Zmienia priorytet co 3 rundy zgodnie z fazą Latarni! | *„Latarnia Snów budzi się!”* |

### 3.2. „Magia Wyspy” (`IslandTwist`) — każda wyspa ma własną, prostą i radosną zasadę!

Zasada jest wyświetlana jako czytelna odznaka z ikoną na ekranie przed pojedynkiem (z przyciskiem odsłuchu) oraz jako mały medalion na planszy. Nigdy nie wprowadza zegara ani kary — zawsze daje ciekawe możliwości **dla obu stron**.

**Rozdział I (łagodne warianty wprowadzające różnorodność od 2. wyspy):**
- **Mimi (Słodkie Wzgórza):** klasyczne zasady — czysty start bez dodatkowej reguły.
- **Bubu (Miodowy Las) — *Miodowy Ul*:** źródło z 3 stworzeniami jednego gracza dostaje bonus `+1` miodowej mocy.
- **Piko (Podniebne Wyspy) — *Pomyślny Wiatr*:** pierwszy skok stworzenia w turze daje mu `+1` mocy.
- **Yuki (Kryształowa Zima) — *Śnieżny Podmuch*:** po rundzie 3 i 6 lekka śnieżka spada na najsilniejsze stworzenie każdego gracza (`−1` mocy; Złota Bańka ją zatrzymuje i pęka!).
- **Nori (Perłowa Laguna) — *Perłowy Przypływ*:** w każdej tercji (1–3, 4–6, 7–9) jedno źródło mieni się perłowo i daje `+2` do sumy temu, kto ma tam przynajmniej 2 stworzenia.
- **Aura (Biblioteka Gwiazd) — *Magiczny Prąd*:** pierwsze zaklęcie w każdej turze kosztuje o 1 manę mniej (minimum 1).
- **Iskierka (Dolina Smoków) — *Smoczy Żar*:** na początku rundy 7 wszystkie stworzenia na planszy dostają `+1` mocy (wielki finał!).
- **Luna (Księżycowy Pałac) — *Złoty Księżyc*:** w rundzie 9 źródło Księżyca jest warte aż **3 punkty** zamiast 2!

**Rozdział II (wyraźne, zapadające w pamięć zasady na każdej wyspie):**
- **Rudek — *Skrzynia Przypływu*:** w rundzie 4 obie strony dostają do ręki darmowy prezent (losowe zaklęcie za 1–2 many z efektem niespodzianki!).
- **Salamandra — *Rój Świetlików*:** na początku rund 2, 5 i 8 na jednym źródle sama zapala się złota Iskra dla obu graczy.
- **Lunetka — *Tańczący Blask*:** wędrujące Światło daje aż `+2` mocy (zamiast `+1`), ale po rundzie 6 przeskakuje w przeciwnym kierunku!
- **Wydra — *Rzeczny Prąd*:** po punktowaniu w rundach 3 i 6 po jednym losowym stworzeniu z wolnym sąsiednim miejscem „spływa” z prądem o jedno źródło w prawo (z animacją fali!).
- **Rosiczka — *Kwitnąca Rosa*:** pierwsze stworzenie położone w rundzie na oświetlonym źródle dostaje **Złotą Bańkę (Tarczę)**!
- **Borsuk — *Złota Twierdza*:** każde stworzenie o koszcie 3 lub więcej wchodzi od razu ze **Złotą Bańką**! (Pojedynek pełen pękających baniek!)
- **Kruk — *Księga Czarów*:** na starcie meczu i w rundzie 6 obaj gracze dostają do ręki losowe zaklęcie z Pracowni Kruka (poza swoją talią!).
- **Łabędź — *Lustrzana Tafla*:** pierwsze stworzenie zagrane w rundzie 5 przez każdego gracza przywołuje obok siebie swoje słodkie lustrzane odbicie (moc `1`, jeśli jest miejsce).
- **Ryś — *Zwinne Łapy*:** stworzenia za 1–2 many mogą raz w turze skoczyć na sąsiednie źródło (nawet jeśli normalnie nie mają skoku!).
- **Strażniczka (Finał!) — *Trzy Fazy Latarni*:** rundy 1–3: *Rój Świetlików*; rundy 4–6: *Kwitnąca Rosa (światło + tarcze)*; rundy 7–9: *Blask Latarni* (wszystkie trzy źródła świecą jednocześnie na złoto!).

### 3.3. 6 nowych, przyjaznych dziecku mechanik / słów kluczowych

1. **`frozen` (Zamrożenie):** stworzenie zostaje skute lodem na 1 turę — nie może skakać ani aktywować umiejętności końca rundy/punktowania; wizualnie otoczone kryształkami lodu, topi się automatycznie po turze (lub od zaklęcia *Ciepłe Kakao*). Złota Bańka blokuje zamrożenie i pęka.
2. **`summon` (Towarzysz):** przy wejściu przywołuje małego przyjaciela (np. *Kropelkę* o mocy 1) na wolne miejsce obok.
3. **`gift` (Prezent do ręki):** dodaje do ręki gracza darmową mini-kartę (np. *Mini-Jabłuszko* koszt 0, `+1` mocy).
4. **`choose` (Wybór 2 obrazków):** zagranie karty otwiera prosty, dwuprzyciskowy wybór z dużymi ikonami (np. `+2 mocy` albo `dobierz 2 karty`) — bez tekstu ściany!
5. **`rebirth` (Odrodzenie):** gdy stworzenie zostanie usunięte z planszy (moc `≤ 0`), nie przepada — w złotych iskrach wraca do ręki z `+1` bazowej mocy (eliminuje dziecięcy smutek po stracie ulubionego zwierzaka).
6. **`lightshift` (Latarnia / Przeniesienie Światła):** pozwala karcie zapalić Światło na swoim źródle **na dowolnej wyspie**, dzięki czemu wszystkie karty światła/cienia z Rozdziału II działają zawsze i wszędzie!

### 3.4. Pakiet 18 nowych kart (8 zaklęć + 10 stworzeń)

#### Nowe zaklęcia (8 szt. — wzrost z 5 do 13 zaklęć w grze!)

| ID | Nazwa (PL) | Koszt | Efekt | Główny VFX |
| :--- | :--- | :---: | :--- | :--- |
| `lodek` | **Kryształek Lodu** | 2 | Odbiera 1 mocy wrogiemu stworzeniu i **Zamraża** je na 1 turę (Tarcza zatrzymuje i pęka). | Śnieżka + grube sople lodu |
| `banka` | **Złota Bańka** | 2 | Daje twojemu stworzeniu **Złotą Bańkę (Tarczę)** i `+1` mocy. | Nadmuchanie złotej bańki + złote iskry |
| `most` | **Tęczowy Most** | 1 | Przesuwa wybrane twoje stworzenie na sąsiednie wolne źródło i daje mu `+1` mocy. | Tęczowy łuk nad planszą + skok FLIP |
| `zyczko` | **Gwiazdka Życzeń** | 2 | **Wybierz:** daj `+2` mocy twojemu stworzeniu **ALBO** dobierz 2 karty. | Spadająca gwiazdka + 2 duże karty wyboru |
| `kakao` | **Ciepłe Kakao** | 2 | Odmraża twoje stworzenie, daje mu `+2` mocy i `+1` mocy jego sąsiadom na tym źródle. | Ciepła para z serduszkami + topnienie lodu |
| `wicher` | **Wicher Chmurek** | 3 | Przesuwa wrogie stworzenie na losowe sąsiednie wolne źródło i odbiera mu `1` mocy (Tarcza chroni). | Wir białych chmurek + zdmuchnięcie |
| `latarnia` | **Latarnia Świetlików** | 1 | Zapala twoją **Iskrę** na wybranym źródle; jeśli już tam świeci, dobiera 1 kartę i daje `+1` stworzeniu tutaj. | Wylot roju złotych świetlików |
| `kolysanka` | **Księżycowa Kołysanka** | 3 | Daje `+1` mocy **wszystkim** twoim stworzeniom na całej planszy. | Fala księżycowego światła przez 3 źródła |

#### Nowe stworzenia (10 szt. — wyraziste efekty zamiast „waniliowych” statystyk!)

| ID | Nazwa (PL) | Koszt | Moc | Mechanika / Efekt |
| :--- | :--- | :---: | :---: | :--- |
| `chomik` | **Chomik Skarbnik** | 2 | 2 | **Prezent:** przy wejściu dodaje do twojej ręki *Mini-Jabłuszko* (koszt 0, `+1` mocy). |
| `biedronka` | **Biedronka Szczęściara** | 1 | 1 | **Ewolucja:** gdy na tym źródle stoją 3 twoje stworzenia, zmienia wygląd w Złotą Biedronkę i dostaje `+3` mocy! |
| `balwanek` | **Śnieżny Bałwanek** | 2 | 2 | **Mróz:** przy wejściu rzuca małą śnieżką i **Zamraża** losowe wrogie stworzenie na tym źródle na 1 turę. |
| `plaszczka` | **Płaszczka Snów** | 3 | 3 | **Towarzysz:** przy wejściu przywołuje obok siebie małą *Kropelkę* (moc 1), jeśli jest wolne miejsce. |
| `feniks` | **Feniks Pisklak** | 3 | 2 | **Odrodzenie:** gdy moc spadnie do 0, wraca do twojej ręki w złotych iskrach z `+1` bazowej mocy. |
| `zolwik` | **Żółwik Kryształowy** | 3 | 3 | Wchodzi ze **Złotą Bańką**; po każdym punktowaniu odnawia Złotą Bańkę, jeśli ją stracił. |
| `jelonek` | **Świetlny Jelonek** | 4 | 4 | **Latarnia:** zapala lub przenosi **Światło** na swoje źródło aż do kolejnego punktowania! |
| `sowka` | **Sówka Mądrala** | 2 | 2 | Przy wejściu dobiera 1 kartę i pokazuje Emi jedną kartę z ręki rywala (mały podgląd!). |
| `myszka` | **Myszka Cukierniczka** | 2 | 1 | Na początku każdej twojej tury częstuje innego sojusznika na tym źródle `+1` mocy. |
| `lisek` | **Lisek Zamieniacz** | 3 | 3 | Przy wejściu zamienia miejscami wybrane dwa twoje stworzenia na różnych źródłach i daje im po `+1` mocy! |

*(Dodatkowe tokeny generowane w locie, niekolekcjonowane w talii: `mini-apple` — Mini-Jabłuszko, koszt 0, `+1` mocy; `kropelka` — Kropelka, moc 1; `odbicie` — Lustrzane Odbicie, moc 1.)*

### 3.5. Nagrody, niespodzianki i 1-klikowe „Magiczne Talie” dla Emi

1. **Szybkie talie 1-klik w edytorze (`deck-presets.ts`):** w ekranie „Moja talia” obok ręcznego `+ / −` dodajemy 4 kolorowe przyciski budujące legalną 16-kartową talię wyłącznie z kart posiadanych przez Emi:
   - *„Talia Świetlików”* (iskry + konsumenci),
   - *„Talia Złotych Baniek”* (tarcze + obrońcy),
   - *„Talia Magii”* (maksimum zaklęć + Aura/Kruk),
   - *„Włóż moje nowe karty!”* (automatycznie podmienia najsłabsze „waniliowe” karty nowo zdobytymi!).
2. **„Gwiazdki Przygody” (mini-cele bez kary):** w każdym pojedynku pojawia się 1 przyjazne wyzwanie (np. *„Rozbij Złotą Bańkę rywala”*, *„Wykonaj 2 skoki”*, *„Użyj 2 zaklęć”*, *„Zapal 2 iskry”*). Zaliczenie daje radosny rozbłysk konfetti na żywo i bonusowy **+1 fragment karty** po walce; niezaliczenie nie daje żadnej kary.
3. **Skrzynie Niespodzianek na mapie:** co 2 zapalone latarnie w Rozdziale II na mapie otwiera się złota skrzynia z **gwarantowanym nowym zaklęciem** (żeby Emi szybko dostawała efektowne czary i chciała je testować w kolejnych walkach!).

---

## 4. Kierunek artystyczny i pipeline grafik (Art Direction)

### 4.1. Ocena obecnego stylu i co poprawić

Po bezpośrednim przeglądzie obecnych zasobów (`portraits.webp`, `spells.webp`, `bubu.webp`, `rudek.webp`, `strazniczka.webp`, `board-rudek.webp`, `board-salamandra.webp`, `map-night.webp`):
- **Mocne strony do zachowania:** ilustracje z `portraits.webp`, `spells.webp` i `bubu.webp` są znakomite — przypominają ręcznie malowane, porcelanowo-bajkowe figurki w ciepłym świetle Studio Ghibli-kawaii ze złotymi zdobieniami i dużymi, przyjacielskimi oczami.
- **Co powoduje wizualną powtarzalność w Rozdziale II:**
  - Karty z Rozdziału II mają bardzo ciemne, niemal czarne koliste winiety, przez co na małych slotach wyglądają dość podobnie (dużo ciemnego granatu).
  - Plansze `board-*.webp` mają piękne, szczegółowe ramki przy brzegach, ale całkowicie czarny, pusty środek — brakuje im subtelnego „oddechu” (powolnych świetlików, płatków śniegu, ciepłej mgiełki dopasowanej do wyspy).
  - Zaklęcia są wizualnie zbyt rzadkie i mają na planszy bardzo małe kafelki.

### 4.2. Spójny Style Guide (Bible) dla nowych kart, zaklęć i teł

1. **Stworzenia (10 nowych kart + forma ewolucji Złotej Biedronki):**
   - **Format:** generowanie `1024×1024`, eksport docelowy `512×512` WebP (jakość `85`, docelowy rozmiar **35–50 KB/plik**).
   - **Kompozycja:** pojedyncza, centralna postać mieszcząca się w bezpiecznym kole 80% (uszy/skrzydła/korony nie dotykają krawędzi); **zamiast ciężkiej czarnej ramki** — miękkie pastelowo-gwiaździste tło (granat + turkus + ciepłe złoto/róż jak w `portraits.webp`), dzięki czemu karty świecą jasno na planszy.
   - **Szablon promptu (Stworzenie):**
     > `Cute collectible storybook figurine of [POSTAĆ, np. cozy snow bunny snowman with a tiny golden scarf], warm Studio Ghibli kawaii illustration style, glazed porcelain sheen with soft painterly fur/feathers, big sparkling friendly eyes, delicate gold filigree accents, glowing pastel starry sky backdrop (deep indigo, teal, warm gold and blush clouds), centered composition with 15% breathing margin around ears and props, soft rim light, no text, no border, no numbers, square 1:1.`
2. **Zaklęcia (8 nowych zaklęć):**
   - **Kluczowa zasada czytelności dla dziecka:** każde zaklęcie ma **jeden silny kolor sygnaturowy** i centralny magiczny przedmiot w stylu `spells.webp`, by Emi rozpoznawała zaklęcie w ułamku sekundy bez czytania:
     - *Kryształek Lodu* — lodowy błękit + srebro,
     - *Złota Bańka* — świetliste ciepłe złoto + tęczowy połysk bańki mydlanej,
     - *Tęczowy Most* — pastelowa tęcza nad puszystymi chmurkami,
     - *Gwiazdka Życzeń* — opalowa złoto-różowa gwiazda z warkoczem iskier,
     - *Ciepłe Kakao* — porcelanowy kubeczek z parą w kształcie serduszek i piankami,
     - *Wicher Chmurek* — wirujące uśmiechnięte chmurki ze złotymi listkami,
     - *Latarnia Świetlików* — szklany lampionek pełen złotych świetlików,
     - *Księżycowa Kołysanka* — złoty półksiężyc z nutkami z gwiezdnego pyłu.
   - **Szablon promptu (Zaklęcie):**
     > `Magical storybook spell icon of [PRZEDMIOT], matching ornate porcelain-and-gold fantasy miniature style, glowing [KOLOR SYGNATUROWY] magic aura and swirling stardust ribbons, pastel twilight clouds background, crisp silhouette readable at 64px, centered with generous margin, no text, no frame, no letters, square 1:1.`
3. **Nakładki statusów i cząsteczki (VFX):**
   - Złota bańka, pęknięcia bańki, sople lodu i świetliki **nie są bitmapami WebP**, tylko lekkim **inline SVG + proceduralnym Canvas 2D**. Dzięki temu pozostają idealnie ostre na tabletach Retina/Android, ważą `< 4 KB` i nie powiększają pamięci cache Service Workera.
4. **Ożywienie teł wysp (`board-*.webp`):**
   - Nie trzeba generować od zera 18 nowych plansz! Wystarczy dodać:
     - **Lekkie presety kolorów źródeł i poświaty** per wyspa w CSS (ciepły bursztyn u Rudka, szmaragdowy blask u Salamandry, lodowy błękit u Yuki, złocisty świt u Strażniczki),
     - **Subtelną warstwę ambientową na wspólnym `<canvas>`** (6–12 powolnych, nieodwracających uwagi cząsteczek: świetliki, płatki śniegu, miodowy pyłek, bąbelki laguny, opadające gwiazdki — renderowane co 2. klatkę, wyłączane przy `prefers-reduced-motion`).

### 4.3. Pipeline generowania, kompresji i nagrań głosowych offline

- **Obrazy:** generowanie ImageGen z referencją stylu (`public/dreambound/portraits.webp` + `public/dreambound/spells.webp`) → automatyczny skrypt `tools/dreambound/pack-art.mjs` (wykorzystujący już obecne w `devDependencies` `@napi-rs/canvas`) przycinający/skalujący do `512×512` WebP i weryfikujący wagę `< 60 KB` → automatyczne dodanie do `sw.js` przez `tools/cache.mjs` podczas `npm run build` i `npm run build:pages` → walidacja testem `tests/dreambound-art.test.ts` i `tests/dreambound-art-offline.mjs`.
- **Budżet pamięci offline:** 18 nowych kart × ~45 KB = **~0,8 MB**; 18 nowych nagrań MP3 (64 kbps, ~4 s) + 18 krótkich zapowiedzi Magii Wyspy = **~1,2 MB**. Łącznie **~2 MB**, więc instalacja offline na tablecie pozostaje błyskawiczna.
- **Polski lektor offline:** rozszerzenie `tools/dreambound/night-voice.mjs` o nowe karty i opisy *Magii Wyspy* (plus poprawka wymowy słowa „źródło” zanotowana w `docs/dreambound/d6.md`, np. fonetyczny zapis albo nagranie nowym, cieplejszym polskim głosem neuralnym zapisanym jednorazowo jako lokalne 64 kbps MP3).

---

## 5. Mapa drogowa: fale równoległe i pakiety robocze (PR-sized)

Praca została podzielona na **15 niezależnych, małych pakietów PR** ułożonych w **6 fal** według wpływu na wrażenia Emi (najpierw magia wizualna i zróżnicowanie istniejących walk, potem nowe mechaniki, karty i niespodzianki).

### Zasady orkiestracji (Neon High vs Helium Medium)
- **Neon High** dostaje pakiety architektoniczne i wysokiego ryzyka: silnik gry (`engine.ts` + `tsconfig.logic.json`), fundament VFX Canvas 2D, integrację pętli animacji z `board.ts`, osobowości AI i analizę balansu/wydajności 60 fps.
- **Helium Medium** dostaje pakiety dobrze wyspecyfikowane o jasnym kontrakcie: syntezator SFX, kolejne presety VFX na gotowym API, dane reakcji i ambient, 1-klikowe talie, pipeline/zasoby kart, dane 18 kart, polską narrację MP3 i mini-wyzwania.
- **Gwarancja braku konfliktów w obrębie fali:** żadne dwa pakiety z tej samej fali nie edytują tego samego pliku! Wszystkie pakiety w danej fali można uruchamiać równolegle jako osobne cloud-agenty i mergować niezależnie.

### Tabela przeglądowa fal i przypisania modeli

| Fala | Pakiet | Nazwa pakietu (1 PR) | Model | Uzasadnienie wyboru modelu | Zależności | Równolegle z |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **P1.1** | Bogate zdarzenia silnika (`RichEvent`) + stabilne `instanceId` | **Neon High** | Zmiana czystego silnika (`tsconfig.logic.json`, `erasableSyntaxOnly`) bez regresji zapisów | — | P1.2, P1.3 |
| **1** | **P1.2** | Fundament VFX: współdzielony `<canvas>` 2D + sekwenser `VfxRunner` | **Neon High** | Architektura 60 fps (pula cząsteczek, DPR cap, 0% CPU w spoczynku, `cancel()`) | — | P1.1, P1.3 |
| **1** | **P1.3** | Lekki syntezator bajkowych SFX (Web Audio API, offline) | **Helium Medium** | Izolowany moduł z jasną specyfikacją 8–10 prostych dźwięków bez zmian w silniku | — | P1.1, P1.2 |
| **2** | **P2.1** | Integracja VFX w `board.ts`: Złota Bańka, lot Śnieżki + mrożenie, większe sloty | **Neon High** | Delikatna przebudowa `apply()`/`render()` w `board.ts` i gestów dotykowych na tablecie | P1.1, P1.2, P1.3 | P2.2 |
| **2** | **P2.2** | Tematyczne talie + osobowości AI 10 rywali Rozdziału II | **Neon High** | Projekt zbalansowanych talii i heurystyk `chooseAiAction()` weryfikowany symulacją | P1.1 | P2.1 |
| **3** | **P3.1** | Katalog VFX pozostałych umiejętności (skoki FLIP, fale, iskry, ewolucja, punkty) | **Helium Medium** | Dopisywanie kolejnych efektów na gotowym i ustalonym API `VfxRegistry` z P1.2/P2.1 | P2.1 | P3.2, P3.3 |
| **3** | **P3.2** | Żywe dymki reakcji rywali + lekki ambient cząsteczek wysp | **Helium Medium** | Proste dane dialogów per rywal + lekka nakładka CSS/Canvas z krótkim hookiem | P2.1 | P3.1, P3.3 |
| **3** | **P3.3** | 1-klikowe „Magiczne Talie” i „Włóż nowe karty” w edytorze talii | **Helium Medium** | Deterministyczny dobór talii nad gotowym `isValidDeck()` i proste przyciski w `play.ts` | — | P3.1, P3.2 |
| **4** | **P4.1** | Silnik: 6 nowych mechanik (`frozen`, `summon`, `gift`, `choose`, `rebirth`, `lightshift`) + „Magia Wyspy” | **Neon High** | Rozbudowa `State`/`Action`/`reduceDuel`/`parseDuel`, cofania `undo` i migracji zapisów | P2.2 | P4.2 |
| **4** | **P4.2** | Pipeline grafik (`pack-art.mjs`), Style Guide i 18 nowych ilustracji WebP | **Helium Medium** | Zautomatyzowana konwersja `@napi-rs/canvas`, prompt-book i testy walidacji assetów | — | P4.1 |
| **5** | **P5.1** | Katalog 18 nowych kart (8 zaklęć + 10 stworzeń) i podpięcie nagród kampanii | **Helium Medium** | Wypełnienie danych kart w `catalog.ts`/`campaign.ts`/`art.ts` na bazie mechanik z P4.1 | P4.1, P4.2 | P5.2, P5.3 |
| **5** | **P5.2** | UI „Magii Wyspy”, modal wyboru 2 opcji (`choose`) i VFX nowych mechanik | **Neon High** | Nowa interakcja dotykowa w `board.ts` (wybór + `undo`) oraz efekty lodu i odrodzenia | P3.1, P4.1 | P5.1, P5.3 |
| **5** | **P5.3** | Polska narracja offline (teksty + MP3) dla nowych kart, wysp i poprawka „źródło” | **Helium Medium** | Jasna tabela tekstów PL + skrypt TTS `night-voice.mjs` + test dekodowania offline | P4.1 | P5.1, P5.2 |
| **6** | **P6.1** | „Gwiazdki Przygody” (mini-cele bez kary) i Skrzynie Niespodzianek na mapie | **Helium Medium** | Prosty licznik osiągnięć oparty na `RichEvent` + karta skrzyni w `reward-ui.ts` | P5.1, P5.2 | P6.2 |
| **6** | **P6.2** | Symulacja balansu (3000+ gier), audyt 60 fps na tablecie i pełny test offline | **Neon High** | Analiza skrajności balansu, profiling klatek w Playwright i weryfikacja obu buildów SW | P5.1, P5.2, P5.3 | P6.1 |

*(Podsumowanie podziału kosztów: **7 pakietów Neon High**, **8 pakietów Helium Medium** — ponad połowa PR-ów wykonywana tanim i szybkim modelem Helium bez utraty jakości architektury.)*

---

## 6. Szczegółowe pakiety robocze (gotowe prompty dla cloud-agentów)

> **Wspólne zasady dla każdego pakietu (dołączone do kontekstu repo):**
> - Repozytorium używa ścisłego TypeScriptu (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `noUnusedLocals`).
> - `src/dreambound/engine.ts` podlega `tsconfig.logic.json` (`lib: ["ES2022"]`, `types: []`, `erasableSyntaxOnly: true` — zero DOM, zero Node, zero TS `enum`).
> - Po zmianach zawsze uruchamiaj `npm test` (obejmuje `typecheck` + testy Node) oraz wskazany test Playwright/build.
> - Respektuj `prefers-reduced-motion: reduce`, brak zapytań zewnętrznych i pełną zgodność z offline Service Worker (`tools/cache.mjs`).

---

### Fala 1 — Fundamenty (P1.1, P1.2, P1.3 — 100% równoległe)

#### P1.1 — Bogate zdarzenia silnika (`RichEvent`) i stabilne `instanceId`
- **Model:** `Neon High` — wymaga bezpiecznej rozbudowy czystego deterministycznego silnika (`tsconfig.logic.json`) z zachowaniem kompatybilności zapisów `parseDuel` i cofania `undo`.
- **Zależności:** brak | **Równolegle z:** P1.2, P1.3
- **Cel:** Zapewnić warstwie UI pełną, precyzyjną informację o każdym efekcie akcji bez ręcznego zgadywania przed `reduceDuel`.
- **Pliki:** `src/dreambound/engine.ts`, `tests/dreambound-engine.test.ts`, `tests/dreambound-night.test.ts`.
- **Prompt dla agenta:**
  > Rozszerz `src/dreambound/engine.ts` tak, aby każde stworzenie na planszy zawsze otrzymywało deterministyczne `instanceId` (z `state.nextCreatureId`, także w Rozdziale I, `createDuel` i `createTutorial`, przy zachowaniu wstecznej kompatybilności z istniejącymi zapisami bez `instanceId` w `parseDuel`). Rozbuduj typ `Event` (zachowując wsteczną kompatybilność dotychczasowych pól `type`, `player`, `card`, `lane`, `message`) o opcjonalne, jednoznaczne pola opisujące skutki akcji w kolejności ich zachodzenia:
  > - `move`: dodaj `creatureId`, `fromLane`, `fromIndex`, `toLane`, `toIndex`;
  > - dodaj zdarzenia `power-change` (`creatureId`, `delta`, `newPower`, `cause`: `"apple" | "cake" | "mirror" | "snowflake" | "weaken" | "boost" | "grow" | "magic" | "spark"`),
  > - `shield-gain` (`creatureId`, `cause`), `shield-break` (`creatureId`, `cause`: `"snowflake" | "weaken"`),
  > - `spark-create` (`player`, `lane`), `spark-consume` (`player`, `lane`, `creatureId`),
  > - `evolve` (`creatureId`, `stage`: `1 | 2` dla `dragon` przy przekroczeniu progu 5 i 10 mocy),
  > - `removed` wzbogać o `creatureId` i `cause`.
  > Nie zmieniaj zasad gry ani deterministyczności RNG. Zachowaj pełną zgodność z `tsconfig.logic.json` (`types: []`, `erasableSyntaxOnly: true`). Dodaj testy jednostkowe sprawdzające emitowane zdarzenia dla Śnieżynki na tarczy i bez tarczy, Yuki `weaken`, `boost`, `grow`, `magic`, `move`, iskier, ewolucji Smoka i usunięcia przy 0 mocy.
- **Kryteria akceptacji i test:** `npm test` przechodzi w 100%, wszystkie istniejące testy zapisów i kampanii zielone, nowe testy pokrywają każdy typ zdarzenia `RichEvent`.

#### P1.2 — Fundament silnika VFX: współdzielony `<canvas>` 2D + sekwenser `VfxRunner`
- **Model:** `Neon High` — projektuje główną, wielokrotnego użytku architekturę 60 fps dla tabletu (zarządzanie pulą cząsteczek, cyklem życia `rAF`, `DPR`, `cancel()` i `reduced-motion`).
- **Zależności:** brak | **Równolegle z:** P1.1, P1.3
- **Cel:** Stworzyć niezależny, wydajny moduł `src/dreambound/vfx/` gotowy na podpięcie efektów zaklęć i umiejętności bez użycia WebGL/Three.js.
- **Pliki (wyłącznie nowe):** `src/dreambound/vfx/types.ts`, `src/dreambound/vfx/canvas-stage.ts`, `src/dreambound/vfx/runner.ts`, `src/dreambound/vfx/effects-core.ts`, `src/dreambound/vfx/vfx.css`, `tests/dreambound-vfx.test.ts`.
- **Prompt dla agenta:**
  > Stwórz w katalogu `src/dreambound/vfx/` czysty, wielokrotnego użytku system efektów wizualnych dla Dreambound zoptymalizowany pod 60 fps na średniej klasy tablecie Android:
  > 1. `types.ts`: zdefiniuj kontrakt `VfxCue` (union typów m.in. `projectile`, `frost-hit`, `shield-gain`, `shield-break`, `power-pop`, `aura-wave`, `creature-move`, `spark-orb`, `evolve`, `vanish`, `score-crystal`), `VfxContext` (współrzędne `DOMRect`, `canvasStage`, `domLayer`, `reducedMotion`, `playSfx`) oraz `VfxRegistry`.
  > 2. `canvas-stage.ts`: pojedynczy współdzielony `<canvas>` nakładkowy (`position: fixed; inset: 0; pointer-events: none; z-index: 10001`), DPR ograniczony do `Math.min(window.devicePixelRatio || 1, 1.5)`, automatyczny resize przez `ResizeObserver`, stała pula max 120 cząsteczek (typy: `snow`, `iceShard`, `goldBubble`, `goldShard`, `sparkle`, `petal`, `droplet`) oraz prymityw `spawnProjectile()` (tor paraboliczny z ogonem cząsteczek). **Krytyczne:** pętla `requestAnimationFrame` uruchamia się tylko gdy są aktywne cząsteczki/pociski i sama się zatrzymuje (0% CPU) w bezruchu!
  > 3. `runner.ts`: sekwenser `createVfxRunner(root)` potrafiący odtwarzać kolejkę `VfxCue[]` (w grupach równoległych i krokach sekwencyjnych), zwracający `{ finished: Promise<void>, cancel(): void }`, w pełni respektujący `prefers-reduced-motion: reduce` i bezpieczny na unmount.
  > 4. `effects-core.ts` i `vfx.css`: bazowe helpery WAAPI (wyskakujące liczby `power-pop` tylko na `transform`+`opacity`, drżenie karty `shake`, czysty rejestr `registerEffect`).
  > 5. `tests/dreambound-vfx.test.ts`: testy jednostkowe sekwensera, `cancel()`, limitu cząsteczek i zachowania przy `reducedMotion: true` (w Node, bez ciężkich zależności).
- **Kryteria akceptacji i test:** `npm test` przechodzi; w trybie spoczynku `canvas-stage` ma 0 aktywnych `rAF`; `cancel()` natychmiast zwalnia zasoby i rozwiązuje obietnice bez błędów.

#### P1.3 — Lekki syntezator bajkowych SFX (Web Audio API, offline)
- **Model:** `Helium Medium` — izolowany moduł o jednoznacznej specyfikacji dźwięków, brak ingerencji w logikę lub layout.
- **Zależności:** brak | **Równolegle z:** P1.1, P1.2
- **Cel:** Dodać natychmiastowe, ciepłe, bajkowe efekty dźwiękowe dla magii i tarcz bez dokładania ciężkich plików audio.
- **Pliki (wyłącznie nowe):** `src/dreambound/sfx.ts`, `tests/dreambound-sfx.test.ts`.
- **Prompt dla agenta:**
  > Stwórz moduł `src/dreambound/sfx.ts` wykorzystujący wyłącznie natywny Web Audio API (leniwą inicjalizację `AudioContext` po pierwszym geście użytkownika, bezpieczny fallback w środowiskach bez AudioContext, 100% offline). Zaimplementuj funkcję `playSfx(name: SfxName)` respektującą `isMuted()` z `src/dreambound/narration.ts` (oraz eksportuj `SfxName`):
  > - `card-play` (miękki szelest + delikatny dzwonek),
  > - `snowball-throw` (krótki przefiltrowany świst wiatru, ~220 ms),
  > - `frost-hit` (krystaliczne chrupnięcie lodu + wysoki zimny dzwonek),
  > - `shield-gain` (ciepły złoty akord narastający, ~260 ms),
  > - `shield-pop` (wyraźny, przyjemny dźwięk pękającej bańki „ping-pop!” + opadające iskierki),
  > - `buff` (radosna 2-nutowa harfa w górę),
  > - `jump` (miękki, krótki „boing” dla skoku stworzenia),
  > - `spark` (jasne iskrzenie świetlika),
  > - `evolve` (krótka bajkowa fanfara 4 nut),
  > - `vanish` (delikatne „poof” z opadającym tonem).
  > Zadbaj o miękkie obwiednie (`exponentialRampToValueAtTime`, brak klików audio, umiarkowana głośność przyjemna dla dziecka — max gain 0.18). Napisz `tests/dreambound-sfx.test.ts` testujący wyciszenie, obsługę wszystkich nazw SFX i brak wyjątków bez `AudioContext`.
- **Kryteria akceptacji i test:** `npm test` przechodzi; zero błędów konsoli na tablecie przed i po pierwszym dotknięciu ekranu; wyciszenie (`isMuted()`) w pełni blokuje SFX.

---

### Fala 2 — Flagowa magia na planszy i koniec monotonii talii rywali (P2.1, P2.2 — równoległe)

#### P2.1 — Podpięcie VFX + SFX do `board.ts`: Złota Bańka Tarczy, lot Śnieżki + mrożenie + pękanie bańki i powiększenie slotów
- **Model:** `Neon High` — delikatna refaktoryzacja pętli `apply()`/`render()` w `board.ts`, zarządzanie cyklem życia nakładek i poprawa rozmiaru slotów na tablecie bez łamania gestów dotykowych.
- **Zależności:** P1.1, P1.2, P1.3 | **Równolegle z:** P2.2
- **Cel:** Dostarczyć **najważniejszy wizualny przełom dla Emi** — widoczną złotą bańkę tarczy, jej pękanie przy pierwszym trafieniu, lecącą śnieżkę z płatkami śniegu, widoczne mrożenie celu oraz większe, czytelniejsze kafelki stworzeń na tablecie.
- **Pliki:** `src/dreambound/board.ts`, `src/dreambound/duel-layout.css`, `src/dreambound/vfx/effects-frost-shield.ts` (nowy), `src/dreambound/vfx/vfx.css`, `src/dreambound/summon.ts` (usunięcie martwego kodu), `tests/dreambound-animations.mjs`.
- **Prompt dla agenta:**
  > Zintegruj `src/dreambound/vfx/` (z P1.2) i `src/dreambound/sfx.ts` (z P1.3) z `src/dreambound/board.ts`, wykorzystując bogate zdarzenia `RichEvent` z P1.1:
  > 1. **Złota Bańka Tarczy (`.db-shield-bubble`)**: zastąp 11-pikselowe emoji `🛡` (`.db-shield`) na kafelku `.db-socket` wyraźną, świetlistą, półprzezroczystą złotą bańką otaczającą cały portret stworzenia (lekki opalizujący refleks + powolny obrót blasku tylko przez `transform`, `overflow: visible` na `.db-socket` dla warstwy bańki przy zachowaniu przyciętej ramki portretu). Zachowaj `aria-label` o aktywnej tarczy.
  > 2. **Efekty flagowe (`vfx/effects-frost-shield.ts`)**:
  >    - **Śnieżynka (`snowflake`)**: wyraźna śnieżka (`~30 px`, białobłękitna kula z połyskiem) lecąca parabolą na `<canvas>` z ogonem wirujących płatków śniegu + `playSfx("snowball-throw")`.
  >    - **Trafienie w Tarczę (`shield-break`)**: śnieżka zatrzymuje się na bańce, pojawia się złota siatka pęknięć SVG (`140 ms`), bańka błyska i pęka z wybuchem ~20 złotych bąbelków/odłamków na `<canvas>`, `playSfx("shield-pop")`, karta pod spodem robi krótki radosny podskok z napisem `Tarcza ochroniła!`, po czym bańka znika.
  >    - **Trafienie bez Tarczy (`frost-hit`)**: wybuch kryształków lodu na `<canvas>`, na kafelku pojawia się lodowy szron + sople (`.db-fx-frost-hit`), stworzenie drży „brrr!”, wyskakuje lodowa liczba `−2`, `playSfx("frost-hit")`. Jeśli moc spadła do `0` (`removed`), zamarznięta karta rozsypuje się w wir płatków śniegu.
  >    - **Zyskanie tarczy (`shield-gain`)**: sprężyste nadmuchanie złotej bańki (`scale(0.2 → 1.14 → 1.0)`) + `playSfx("shield-gain")`.
  > 3. **Adapter w `board.ts`**: zamontuj warstwę `VfxRunner` jako trwałe rodzeństwo `.db-app` (aby `app.innerHTML` w `render()` nigdy nie niszczyło nakładki FX). Zastąp stare wywołanie `spellFlight` nowym potokiem `RichEvent → VfxCue[]` (w tym dla `piorko` i `weaken`). Usuń nieużywany `src/dreambound/summon.ts`.
  > 4. **Czytelniejsze kafelki na tablecie (`duel-layout.css`)**: zwiększ rozmiar `.db-socket` w widoku poziomym tabletu (`701–1180px`) z `42–56 × 48–60 px` do ok. `60–76 × 66–84 px` (kosztem zbędnych marginesów, bez obcinania ręki i bez łamania obszarów dotyku `≥ 56 px`).
  > 5. Zaktualizuj `tests/dreambound-animations.mjs`, aby weryfikował obecność `.db-shield-bubble`, pęknięcie tarczy przy Śnieżynce, efekt mrożenia bez tarczy oraz tryb `prefers-reduced-motion: reduce` w `768×1024` i `1024×768`.
- **Kryteria akceptacji i test:** `npm test`, `npm run build`, `node tests/dreambound-animations.mjs` (z serwerem Vite). Na tablecie (`1024×768` i `768×1024`) złota bańka jest wyraźnie widoczna na pierwszy rzut oka, śnieżka leci i mrozi cel, a przy pierwszym uderzeniu w tarczę bańka pęka i znika.

#### P2.2 — Tematyczne talie i osobowości AI dla 10 rywali Rozdziału II
- **Model:** `Neon High` — wymaga starannego projektu zbalansowanych talii i spersonalizowanej heurystyki `chooseAiAction()`, zweryfikowanego symulacją tysięcy gier.
- **Zależności:** P1.1 | **Równolegle z:** P2.1
- **Cel:** Natychmiast usunąć wrażenie „każdy rywal w Rozdziale II ma te same karty i gra tak samo”.
- **Pliki:** `src/dreambound/engine.ts` (`opponentDeck`, `chooseAiAction`), `tools/dreambound/sim.mjs`, `tests/dreambound-night.test.ts`, `tests/dreambound-sim.test.mjs`.
- **Prompt dla agenta:**
  > Przebuduj `opponentDeck()` i `chooseAiAction()` w `src/dreambound/engine.ts` dla wszystkich 10 rywali Rozdziału II (`rudek`, `salamandra`, `lunetka`, `wydra`, `rosiczka`, `borsuk`, `kruk`, `labedz`, `rys`, `strazniczka`):
  > 1. **Tematyczne talie 16-kartowe**: usuń wspólny blok 10 identycznych kart startowych; każda z 10 talii musi być legalna (`isValidDeck`), mieć max 4–5 kart z bazy i wyraźną tożsamość (mieszankę kart własnej wyspy, sąsiednich nocnych wysp oraz tematycznych kart Rozdziału I — np. Borsuk z Pandą/Kotkiem/Ulem/Piórkiem, Kruk z Aurą/Blaskiem Gwiazd i kompletem zaklęć, Wydra i Łabędź ze skaczącymi stworzeniami). Żadne dwie talie Rozdziału II nie powinny dzielić więcej niż 8 kart!
  > 2. **Indywidualne profile AI w `rank()` / `chooseAiAction()`**: dodaj dedykowane wagi dla każdego z 10 rywali (zgodnie z sekcją 3.1 planu: Salamandra priorytetowo łączy zapalenie iskry z jej zużyciem; Lunetka i Rosiczka polują na `lightLane` i chowają Śpioszka/Kreta w cieniu; Wydra i Łabędź aktywnie wykorzystują skoki z iskrami; Borsuk chroni najsilniejsze stworzenia tarczami; Kruk maksymalizuje zaklęcia przy Kruku/Aurze; Ryś szuka pustego pola dla Świstaka; Strażniczka zmienia priorytety między rundami 1–3, 4–6 i 7–9).
  > 3. Rozszerz `tools/dreambound/sim.mjs`, aby testował także Rozdział II, i sprawdź na próbie `>= 50` ziaren na rywala, że żaden rywal nie ma skrajnego współczynnika wygranych (`< 20%` lub `> 80%`) przeciwko poprawnej talii Emi oraz że wszystkie gry kończą się bez martwych pętli.
  > 4. Dodaj testy w `tests/dreambound-night.test.ts` weryfikujące legalność wszystkich 10 talii, maksymalne pokrywanie się talii (`<= 8` wspólnych kart dla par) i deterministyczność AI.
- **Kryteria akceptacji i test:** `npm test`, `node --experimental-strip-types tools/dreambound/sim.mjs --campaign 50` przechodzi bez skrajności; każda z 10 walk Rozdziału II wyraźnie różni się repertuarem zagrywanych kart.

---

### Fala 3 — Pełny katalog VFX, żywa plansza i szybkie talie dla Emi (P3.1, P3.2, P3.3 — 100% równoległe)

#### P3.1 — Komplet efektów VFX dla pozostałych umiejętności, skoków i punktowania
- **Model:** `Helium Medium` — systematyczna implementacja kolejnych presetów VFX na gotowym i przetestowanym API z P1.2/P2.1.
- **Zależności:** P2.1 | **Równolegle z:** P3.2, P3.3
- **Cel:** Sprawić, aby KAŻDA karta i akcja w grze (nie tylko Śnieżynka i Tarcza) miała własną, magiczną animację.
- **Pliki:** `src/dreambound/vfx/effects-abilities.ts` (nowy), `src/dreambound/vfx/effects-scoring.ts` (nowy), `src/dreambound/vfx/effects-core.ts` (rejestracja presetów), `tests/dreambound-vfx-abilities.mjs` (nowy).
- **Prompt dla agenta:**
  > Na bazie rejestru `VfxRegistry` z `src/dreambound/vfx/` dodaj pełny zestaw efektów wizualnych i podepnij dźwięki z `sfx.ts`:
  > 1. `effects-abilities.ts`:
  >    - `creature-move` (skok FLIP po wysokim łuku z miękkim cieniem i śladem pyłku + `playSfx("jump")`),
  >    - `weaken` (fala błękitnego mrozu przechodząca wzdłuż wrogiego źródła dla Yuki/Lodowego Lisa),
  >    - `boost` / `boost2` / `royal` (złoty pierścień fali rozchodzący się na sąsiadów + podskok + `+1`/`+2`),
  >    - `apple` (ciepły promień + serduszka/listki `+2`), `cake` (kaskada 4 słodkich gwiazdek), `mirror` (podwójny odbiciowy błysk ducha portretu), `piorko` (spływające złote piórko wywołujące `shield-gain`),
  >    - `grow` (listki/iskry wzrostu po punktowaniu), `magic` (fioletowa nić światła od zaklęcia do Aury/Blasku Gwiazd/Kruka),
  >    - `spark-create` / `spark-consume` (żywa świetlista kulka zamiast statycznego `⚡` oraz przelot światła do konsumenta),
  >    - `evolve` (złoty wir + powiększenie + 20 gwiazdek dla Smoka przy 5 i 10 mocy + `playSfx("evolve")`),
  >    - `vanish` (delikatne rozsypanie w gwiazdki przy `removed` + `playSfx("vanish")`).
  > 2. `effects-scoring.ts`: animacja świetlistych kryształków lecących z wygranych źródeł do licznika punktów przed otwarciem okna podsumowania oraz płynny snop światła dla `lightLane`.
  > 3. Napisz test Playwright `tests/dreambound-vfx-abilities.mjs` odpalający kluczowe akcje (skok Żaby, wejście Lisa, Tort, iskrę Świetlik→Ćma, ewolucję Smoka) w `1024×768` bez błędów konsoli.
- **Kryteria akceptacji i test:** `npm test` + `node tests/dreambound-vfx-abilities.mjs` przechodzą; żadna akcja na planszy nie „teleportuje” już kart ani nie zmienia mocy bez wizualnej informacji.

#### P3.2 — Dymki reakcji rywali + lekki ambient cząsteczek wysp
- **Model:** `Helium Medium` — dobrze zdefiniowane teksty reakcji, prosty komponent dymka nad awatarem i lekka warstwa ambientowa na istniejącym `<canvas>`.
- **Zależności:** P2.1 | **Równolegle z:** P3.1, P3.3
- **Cel:** Nadać każdemu z 18 rywali ciepły charakter i ożywić ciemny środek plansz delikatnymi cząsteczkami biomu.
- **Pliki:** `src/dreambound/rival-banter.ts` (nowy), `src/dreambound/rival-banter.css` (nowy), `src/dreambound/vfx/ambient.ts` (nowy), minimalny hook w `src/dreambound/board.ts`, `tests/dreambound-banter.mjs` (nowy).
- **Prompt dla agenta:**
  > Dodaj dwa nieblokujące elementy budujące bajkowy klimat planszy:
  > 1. `rival-banter.ts` + `rival-banter.css`: tabela krótkich, ciepłych polskich wypowiedzi (2–5 słów) dla każdego z 18 rywali na 4 momenty: `start` (powitanie), `intentBlocked` (zdziwienie, gdy Emi udaremni plan), `shieldPop` (reakcja na pęknięcie tarczy), `roundScore` (kibicowanie po punktowaniu). Wyświetlaj je w lekkim, zaokrąglonym dymku przy awatarze rywala (`.db-avatar`, znika sam po 2,6 s, `pointer-events: none`, nigdy nie zasłania źródeł ani przycisków, awatar robi delikatny podskok).
  > 2. `vfx/ambient.ts`: bardzo lekki generator atmosfery wyspy na współdzielonym `<canvas>` (max 10 powolnych cząsteczek, aktualizowanych z budżetem `< 0,5 ms/klatkę` — np. świetliki w Lesie Świetlików, płatki śniegu u Yuki, miodowy pyłek u Bubu, bąbelki u Nori/Wydry, spadające gwiazdki u Aury/Luny). Wyłączony całkowicie przy `prefers-reduced-motion: reduce`.
  > 3. Podepnij oba komponenty krótkim, czystym hookiem w `board.ts` (sprzątanym w funkcji `dispose`). Dodaj test Playwright `tests/dreambound-banter.mjs` sprawdzający, że dymek nie nachodzi na źródła na tablecie `1024×768` i `768×1024`.
- **Kryteria akceptacji i test:** `npm test` + `node tests/dreambound-banter.mjs`; dymek jest czytelny i nigdy nie przesłania slotów kart; brak spadku płynności na tablecie.

#### P3.3 — 1-klikowe „Magiczne Talie” i „Włóż nowe karty” w edytorze talii
- **Model:** `Helium Medium` — jasny algorytm budowania legalnej talii z posiadanych kart + duże dotykowe przyciski w `play.ts`.
- **Zależności:** brak | **Równolegle z:** P3.1, P3.2
- **Cel:** Ułatwić Emi zabawę nowo zdobytymi kartami z Rozdziału II bez żmudnego ręcznego układania 16 kart.
- **Pliki:** `src/dreambound/deck-presets.ts` (nowy), `src/dreambound/play.ts`, `src/dreambound/play.css`, `tests/dreambound-deck-presets.test.ts` (nowy).
- **Prompt dla agenta:**
  > Stwórz `src/dreambound/deck-presets.ts` z funkcją `buildPresetDeck(preset, owned, currentDeck)` generującą ZAWSZE poprawną 16-kartową talię (`isValidDeck(result) === true`, używającą wyłącznie kart z `owned`) dla 4 przyjaznych dla dziecka stylów:
  > - `"sparks"` (*Talia Świetlików* — priorytet dla kart iskry i konsumentów),
  > - `"shields"` (*Talia Złotych Baniek* — priorytet dla kart z tarczą i ochrony),
  > - `"magic"` (*Talia Magii* — maksymalna liczba posiadanych zaklęć + Aura/Blask Gwiazd/Kruk),
  > - `"fresh"` (*Włóż moje nowe karty!* — bierze obecną talię i podmienia „waniliowe” karty nowo zdobytymi z `owned`, dbając o zachowanie min. 8 stworzeń i min. 4 stworzeń za 1–2 many).
  > Dodaj w `src/dreambound/play.ts` (widok edycji talii `collection(true)`) wyraźny, kolorowy pasek 4 dużych przycisków (`min-height: 56px`) z ikonami i natychmiastowym podglądem zmian przed kliknięciem „Zapisz talię”. Napisz `tests/dreambound-deck-presets.test.ts` sprawdzający wszystkie 4 presety dla minimalnej kolekcji (12 kart), połowy kampanii i pełnej kolekcji.
- **Kryteria akceptacji i test:** `npm test`; każdy preset dla każdej możliwej kolekcji `owned` zwraca talię przechodzącą `isValidDeck()`; przyciski na tablecie (`768×1024` i `1024×768`) mają `≥ 56 px` wysokości i nie rozbijają layoutu.

---

### Fala 4 — Nowe mechaniki, „Magia Wyspy” i pipeline grafik (P4.1, P4.2 — 100% równoległe)

#### P4.1 — Silnik: 6 nowych mechanik + system „Magia Wyspy” (`IslandTwist`) dla 18 wysp
- **Model:** `Neon High` — głęboka rozbudowa logiki gry, stanu `State`/`Creature`/`Action`, cofania `undo`, AI i bezpiecznych migracji zapisów offline (`saves.ts`).
- **Zależności:** P2.2 | **Równolegle z:** P4.2
- **Cel:** Zbudować w silniku mechaniczny fundament dla nowych kart i sprawić, by każda z 18 wysp miała własną, pamiętną regułę gry.
- **Pliki:** `src/dreambound/twists.ts` (nowy), `src/dreambound/engine.ts`, `src/saves.ts`, `tests/dreambound-twists.test.ts` (nowy), `tests/dreambound-mechanics.test.ts` (nowy), `tests/saves.test.ts`.
- **Prompt dla agenta:**
  > Rozbuduj czysty silnik Dreambound (z pełnym zachowaniem `tsconfig.logic.json` i wstecznej kompatybilności istniejących zapisów):
  > 1. **Nowe mechaniki w `engine.ts`** (gotowe pod 18 nowych kart z sekcji 3.4, dodaj też ich ID i tokeny `mini-apple`, `kropelka`, `odbicie` do `CARDS` lub przyjmij definicje w `engine.ts`/`catalog.ts` tak, by testy silnika mogły je uruchamiać):
  >    - `frozen?: boolean` na `Creature`: zamrożone stworzenie nie może wykonywać `move` ani odpalać efektów końca rundy/punktowania; rozmraża się automatycznie na końcu kolejnej tury właściciela (`freeze-thaw`), a Tarcza blokuje zamrożenie i pęka (`shield-break`).
  >    - `summon` (przywołanie tokenu na wolne miejsce tego samego źródła),
  >    - `gift` (dodanie darmowej karty-prezentu do ręki, jeśli `hand.length < 7`),
  >    - `choose` (akcja `play` z opcjonalnym polem `choice?: 0 | 1`, w pełni wspierana przez `legalActions`, `same`, `undo`, `parseDuel` i `chooseAiAction`),
  >    - `rebirth` (gdy stworzenie z `rebirth` spada do `≤ 0` mocy, wraca do ręki z podbitą mocą zapisaną np. w polu bonusu i emituje `creature-rebirth`),
  >    - `lightshift` (pole `state.customLightLane?: number | null`, nadpisujące `lightLane(state)` na dowolnej wyspie do następnego punktowania).
  > 2. **System „Magia Wyspy” (`src/dreambound/twists.ts`)**: zdefiniuj czyste opisy i deterministyczne reguły dla wszystkich 18 wysp z sekcji 3.2 (Mimi bez twistu, pozostałe 17 wysp z unikalnym, przyjaznym efektem: *Miodowy Ul*, *Pomyślny Wiatr*, *Śnieżny Podmuch*, *Perłowy Przypływ*, *Magiczny Prąd*, *Smoczy Żar*, *Złoty Księżyc*, *Skrzynia Przypływu*, *Rój Świetlików*, *Tańczący Blask*, *Rzeczny Prąd*, *Kwitnąca Rosa*, *Złota Twierdza*, *Księga Czarów*, *Lustrzana Tafla*, *Zwinne Łapy*, *Trzy Fazy Latarni*). Emituj `twist-trigger` przy każdej aktywacji.
  > 3. Zaktualizuj `parseDuel` oraz `src/saves.ts` tak, aby stare zapisy z `localStorage` nadal wczytywały się bezbłędnie (pola opcjonalne mają bezpieczne wartości domyślne).
  > 4. Napisz obszerne testy jednostkowe w `tests/dreambound-twists.test.ts` i `tests/dreambound-mechanics.test.ts` (każda z 6 mechanik, każdy z 17 twistów, `undo`, `parseDuel`, determinizm AI).
- **Kryteria akceptacji i test:** `npm test` w 100% zielony; stare zapisy migrują bez utraty danych; każda mechanika i twist ma test pozytywny, brzegowy i test cofania `undo`.

#### P4.2 — Pipeline grafik (`pack-art.mjs`), Style Guide i 18 nowych ilustracji WebP
- **Model:** `Helium Medium` — zautomatyzowany skrypt kompresji, spis promptów z Style Guide oraz walidacja rozmiarów i dekodowania zasobów.
- **Zależności:** brak | **Równolegle z:** P4.1
- **Cel:** Zapewnić spójny, bajkowy zestaw 18 nowych kart (+ 3 tokeny + forma Złotej Biedronki) w formacie WebP gotowym do buforowania offline.
- **Pliki:** `tools/dreambound/pack-art.mjs` (nowy), `docs/dreambound/art-prompts-v2.md` (nowy), `public/dreambound/{id}.webp` (nowe ilustracje), `tests/dreambound-art.test.ts`.
- **Prompt dla agenta:**
  > Przygotuj powtarzalny pipeline grafik dla nowych kart Dreambound zgodnie z sekcją 4 planu:
  > 1. `tools/dreambound/pack-art.mjs`: skrypt Node wykorzystujący `@napi-rs/canvas` (już w `devDependencies`), który bierze obrazy wejściowe z katalogu roboczego, skaluje je z wycentrowaniem do `512×512`, zapisuje jako WebP (q=85) do `public/dreambound/{id}.webp` i zgłasza błąd, jeśli plik przekracza `60 KB`.
  > 2. `docs/dreambound/art-prompts-v2.md`: kompletna tabela 22 gotowych promptów (8 nowych zaklęć, 10 nowych stworzeń, Złota Biedronka `biedronka-gold`, 3 tokeny: `mini-apple`, `kropelka`, `odbicie`) w jednolitym stylu porcelanowo-bajkowym dopasowanym do `portraits.webp` i `spells.webp`.
  > 3. Wygeneruj (lub przygotuj przy pomocy narzędzia ImageGen z referencją `public/dreambound/portraits.webp` / `spells.webp`) i przepuść przez `pack-art.mjs` wszystkie 22 pliki WebP w `public/dreambound/`.
  > 4. Rozszerz `tests/dreambound-art.test.ts`, aby sprawdzał istnienie, poprawne wymiary `512×512` i limit wagi `< 60 KB` dla nowych zasobów (bez regresji w istniejących 78 kartach).
- **Kryteria akceptacji i test:** `npm test`, `npm run build`, `node --experimental-strip-types tests/dreambound-art-offline.mjs` — wszystkie nowe pliki dekodują się poprawnie offline i mieszczą się w budżecie `< 1 MB`.

---

### Fala 5 — Nowe karty, UI „Magii Wyspy” & wyboru, polska narracja (P5.1, P5.2, P5.3 — 100% równoległe)

#### P5.1 — Katalog 18 nowych kart i podpięcie nagród w kampanii
- **Model:** `Helium Medium` — dobrze wyspecyfikowana rejestracja danych kart, opisów tekstowych, mapowania grafik i ofert nagród na bazie gotowego silnika z P4.1.
- **Zależności:** P4.1, P4.2 | **Równolegle z:** P5.2, P5.3
- **Cel:** Udostępnić 8 nowych zaklęć i 10 nowych stworzeń w atlasie, edytorze talii, nagrodach kampanii oraz w taliach rywali.
- **Pliki:** `src/dreambound/catalog.ts`, `src/dreambound/campaign.ts`, `src/dreambound/art.ts`, `src/dreambound/guidance.ts`, `tests/dreambound-campaign.test.ts`, `tests/dreambound-night-campaign.test.ts`.
- **Prompt dla agenta:**
  > Dodaj 18 nowych kolekcjonerskich kart z sekcji 3.4 (8 zaklęć: `lodek`, `banka`, `most`, `zyczko`, `kakao`, `wicher`, `latarnia`, `kolysanka` oraz 10 stworzeń: `chomik`, `biedronka`, `balwanek`, `plaszczka`, `feniks`, `zolwik`, `jelonek`, `sowka`, `myszka`, `lisek`) do:
  > 1. `src/dreambound/catalog.ts` (jasne polskie nazwy, koszt, moc, krótkie 1-zdaniowe opisy dla dziecka i przypisanie do wysp/rozdziałów),
  > 2. `src/dreambound/art.ts` (mapowanie do `public/dreambound/{id}.webp`, w tym dla 3 tokenów i formy ewolucji `biedronka-gold`),
  > 3. `src/dreambound/guidance.ts` (opisy w `effects` i podpowiedzi celowania dla nowych zaklęć),
  > 4. `src/dreambound/campaign.ts` (włączenie nowych kart do puli nagród wysp oraz gwarancja, że pierwsze wygrane w Rozdziale I/II szybko oferują nowe zaklęcia; zachowanie kompatybilności istniejących zapisów `parseCampaign`).
  > Zaktualizuj testy kampanii (`tests/dreambound-campaign.test.ts`, `tests/dreambound-night-campaign.test.ts`), sprawdzając 100% pokrycie ID i brak pustych ofert nagród.
- **Kryteria akceptacji i test:** `npm test` przechodzi; wszystkie 96 kart kolekcjonerskich pojawia się w Atlasie kart i może być wybrane jako nagroda i dodane do talii.

#### P5.2 — UI „Magii Wyspy”, modal wyboru (`choose`) i VFX nowych mechanik
- **Model:** `Neon High` — nowa interakcja dotykowa dla kart `choose` (bez łamania drag&drop/undo/klawiatury) oraz wizualizacja zamrożenia, topnienia i odrodzenia w `board.ts`.
- **Zależności:** P3.1, P4.1 | **Równolegle z:** P5.1, P5.3
- **Cel:** Sprawić, by nowe mechaniki i zasady wysp były natychmiast zrozumiałe i spektakularne wizualnie dla dziecka na tablecie.
- **Pliki:** `src/dreambound/board.ts`, `src/dreambound/play.ts` (karta zapowiedzi `IslandTwist` na ekranie rywala), `src/dreambound/vfx/effects-new-mechanics.ts` (nowy), `src/dreambound/vfx/vfx.css`, `tests/dreambound-new-mechanics-ui.mjs` (nowy).
- **Prompt dla agenta:**
  > Dodaj interfejs i efekty wizualne dla mechanik oraz „Magii Wyspy” z P4.1:
  > 1. **Zapowiedź „Magii Wyspy”**: na ekranie podglądu rywala (`play.ts`) pokaż wyraźną, bajkową ramkę z ikoną, nazwą zasady wyspy, 1-zdaniowym wyjaśnieniem i przyciskiem odsłuchu; na planszy (`board.ts`) pokaż dyskretny medalion zasady (po dotknięciu wyświetla opis i odtwarza głos), który błyska przy zdarzeniu `twist-trigger`.
  > 2. **Modal wyboru (`choose`)**: gdy Emi zagrywa kartę z wyborem (np. *Gwiazdka Życzeń*), pokaż 2 duże, obrazkowe przyciski (`≥ 110×90 px`) z wyraźnymi ikonami (np. `+2 ✹` vs `Dobiera 2 🃏`) oraz przycisk „Anuluj”. Anulowanie nie zużywa karty ani many.
  > 3. **VFX nowych mechanik (`vfx/effects-new-mechanics.ts` + `vfx.css`)**:
  >    - Trwały status `frozen` (`.db-fx-frozen` — lodowa skorupa + sople na kafelku) i animacja topnienia `freeze-thaw` (kropelki wody),
  >    - `creature-rebirth` (ognisto-złoty wir piórek lecący z planszy prosto do ręki Emi),
  >    - `summon` (pojawienie się małego towarzysza z bąbelkowym/świetlnym rozbłyskiem),
  >    - `lightshift` (przelot snopa światła na wybrane źródło),
  >    - tęczowy łuk dla *Tęczowego Mostu*, fala przez 3 źródła dla *Księżycowej Kołysanki* i zdmuchnięcie dla *Wichru Chmurek*.
  > 4. Napisz test Playwright `tests/dreambound-new-mechanics-ui.mjs` sprawdzający na tablecie (`1024×768` i `768×1024`) wybór 2 opcji, widoczność lodu przy `frozen`, odznakę Magii Wyspy i brak nakładania się elementów.
- **Kryteria akceptacji i test:** `npm test` + `node tests/dreambound-new-mechanics-ui.mjs` przechodzą bez błędów; wybór 2 opcji działa płynnie dotykiem, a status zamrożenia jest widoczny aż do odmrożenia.

#### P5.3 — Polska narracja offline (teksty + MP3) i poprawka wymowy „źródło”
- **Model:** `Helium Medium` — jasna specyfikacja tekstów po polsku, aktualizacja rejestrów głosu i skryptu TTS + testy offline.
- **Zależności:** P4.1 | **Równolegle z:** P5.1, P5.2
- **Cel:** Zapewnić pełny polski odsłuch offline dla każdej nowej karty i każdej zasady „Magii Wyspy”, żeby pierwszoklasistka nie musiała niczego czytać sama.
- **Pliki:** `src/dreambound/card-lines.ts`, `src/dreambound/night-lines.ts`, `src/dreambound/narration.ts`, `tools/dreambound/night-voice.mjs`, `public/dreambound/pl/*.mp3`, `tests/dreambound-voice.test.ts`.
- **Prompt dla agenta:**
  > Uzupełnij polską narrację offline Dreambound:
  > 1. Dodaj krótkie, ciepłe, naturalne po polsku opisy głosowe dla wszystkich 18 nowych kart (koszt, moc/zaklęcie, 1 proste zdanie efektu), 3 tokenów oraz wszystkich 17 zasad „Magii Wyspy” (`twist-{id}`) w `card-lines.ts` / `night-lines.ts` i zarejestruj je w `narration.ts` (`lines`).
  > 2. Zaktualizuj skrypt generowania `tools/dreambound/night-voice.mjs` (64 kbps MP3, z uwzględnieniem poprawki wymowy słowa „źródło” zanotowanej w `docs/dreambound/d6.md`) i wygeneruj brakujące pliki `.mp3` w `public/dreambound/pl/` (lub przygotuj deterministyczny skrypt + wygenerowane pliki offline).
  > 3. Rozszerz `tests/dreambound-voice.test.ts`, aby weryfikował istnienie wpisu w `lines` i pliku `.mp3` dla każdej z 96 kart oraz każdej zasady `twist-*`.
- **Kryteria akceptacji i test:** `npm test` przechodzi; każde nowe ID ma opis tekstowy i plik `.mp3` w `public/dreambound/pl/`; wszystkie nagrania trafiają do `sw.js` po `npm run build`.

---

### Fala 6 — Niespodzianki, balans i końcowa weryfikacja na tablecie (P6.1, P6.2 — równoległe)

#### P6.1 — „Gwiazdki Przygody” (mini-cele bez kary) i Skrzynie Niespodzianek na mapie
- **Model:** `Helium Medium` — prosty tracker oparty na `RichEvent` + przyjazny komponent nagrody i skrzyni na mapie.
- **Zależności:** P5.1, P5.2 | **Równolegle z:** P6.2
- **Cel:** Dodać poczucie codziennego odkrywania, małych sukcesów nawet przy przegranej i dodatkowej niespodzianki na mapie Rozdziału II.
- **Pliki:** `src/dreambound/quests.ts` (nowy), `src/dreambound/reward-ui.ts`, `src/dreambound/reward-ui.css`, `src/dreambound/campaign.ts` (opcjonalny stan otwartych skrzyń w `parseCampaign`), `tests/dreambound-quests.test.ts` (nowy).
- **Prompt dla agenta:**
  > Zaimplementuj dwa lekkie, bezstresowe systemy motywacyjne:
  > 1. `src/dreambound/quests.ts`: pula 8 przyjaznych mini-zadań („Gwiazdki Przygody”), np. *„Rozbij Złotą Bańkę”*, *„Wykonaj 2 skoki”*, *„Zagraj 2 zaklęcia”*, *„Zapal 2 iskry”*, *„Zamroź stworzenie”*, *„Wyewoluuj kartę”*. Funkcja deterministycznie losuje 1 cel na pojedynek (z `state.rng` i z uwzględnieniem kart w talii Emi, aby cel był zawsze osiągalny!) i śledzi postęp z `RichEvent`. Po ukończeniu daje `+1` bonusowy fragment karty (nigdy nie karze za brak ukończenia).
  > 2. **Skrzynie Niespodzianek na mapie (`reward-ui.ts`, `reward-ui.css`)**: na mapie Rozdziału II co 2 pokonane wyspy pojawia się błyszcząca skrzynia (wykorzystująca `reward-chest.webp`), która po kliknięciu dodaje do kolejki prezentów ofertę z gwarantowanym nowym zaklęciem. Zadbaj o pełną kompatybilność zapisu w `parseCampaign` i testy w `tests/dreambound-quests.test.ts`.
- **Kryteria akceptacji i test:** `npm test` przechodzi; gwiazdka przygody jest zawsze wykonalna obecną talią Emi; skrzynia na mapie działa offline i daje się odebrać dokładnie raz.

#### P6.2 — Symulacja balansu (3000+ gier), audyt 60 fps i końcowy test tabletu offline
- **Model:** `Neon High` — analiza balansu całej gry (18 wysp × nowe talie × Magia Wyspy), pomiar wydajności animacji i weryfikacja obu buildów produkcyjnych offline.
- **Zależności:** P5.1, P5.2, P5.3 | **Równolegle z:** P6.1
- **Cel:** Potwierdzić, że gra po wszystkich ulepszeniach jest zbalansowana, działa płynnie w 60 fps na tablecie i w 100% offline w obu trybach publikacji (`dist` i `dist-pages`).
- **Pliki:** `tools/dreambound/sim.mjs`, `tests/dreambound-tablet-vfx.mjs` (nowy), `tests/dreambound-offline.mjs`, `docs/dreambound/balance.md`.
- **Prompt dla agenta:**
  > Przeprowadź końcową weryfikację jakości i wydajności po wdrożeniu Fal 1–5:
  > 1. **Symulacja balansu (`tools/dreambound/sim.mjs`)**: uruchom min. 3600 partii (18 wysp × 4 presety talii Emi × 50 ziaren) z włączoną „Magią Wyspy” i nowymi mechanikami. Zapisz zaktualizowane wyniki w `docs/dreambound/balance.md`; jeśli któryś rywal lub karta tworzy skrajną frustrację (`< 25%` lub `> 85%` wygranych Emi na poziomie `easy`/`medium`), zaproponuj i udokumentuj dokładne strojenie statystyk.
  > 2. **Audyt wydajności na tablecie (`tests/dreambound-tablet-vfx.mjs`)**: test Playwright w `1024×768` i `768×1024` (dotyk + 4× CPU throttling przez CDP `Emulation.setCPUThrottlingRate`), który odtwarza sekwencję: Złota Bańka → Śnieżka (pęknięcie bańki) → druga Śnieżka (mrożenie + zniknięcie) → skok + fala wzmocnienia + ewolucja, mierzy czas klatek (p95 `< 20 ms`, brak wycieków DOM po zakończeniu animacji, `0` aktywnych `rAF` w spoczynku) i sprawdza brak zapytań zewnętrznych.
  > 3. **Pełny test offline obu buildów**: uruchom `npm run build`, `npm run build:pages`, `node --experimental-strip-types tests/dreambound-offline.mjs` oraz sprawdź rozmiar paczki Service Workera i poprawność dekodowania wszystkich nowych kart i nagrań MP3.
- **Kryteria akceptacji i test:** `npm test`, `npm run build`, `npm run build:pages`, `node tests/dreambound-tablet-vfx.mjs`, `node --experimental-strip-types tests/dreambound-offline.mjs` przechodzą bez błędów i bez regresji na tablecie.

---

## 7. Checklist testowy na prawdziwym tablecie z Emi (po Fali 2 i po Fali 6)

Po wdrożeniu **Fali 2** (pierwszy duży kamień milowy!) i po **Fali 6** warto zrobić krótką, 10-minutową obserwację gry Emi na fizycznym tablecie (bez zegara i bez podpowiadania):

1. **Czytelność magii:** Czy Emi bez tłumaczenia widzi, która karta ma **Złotą Bańkę**? Czy śmieje się / reaguje, gdy **Śnieżka** leci, rozbija bańkę albo mrozi stworzenie?
2. **Poczucie nowości w Rozdziale II:** Czy po przejściu na kolejną wyspę Rozdziału II Emi od razu zauważa nową *Magię Wyspy*, nowe karty rywala i dymek jego reakcji?
3. **Korzystanie z nowych kart:** Czy Emi klika 1-klikowe *„Włóż moje nowe karty!”* lub *„Talia Magii”* i cieszy się z nowych zaklęć (np. *Gwiazdki Życzeń*, *Tęczowego Mostu*, *Złotej Bańki*)?
4. **Płynność i dotyk:** Czy animacje nie szarpią na Androidzie w orientacji pionowej i poziomej oraz czy wszystkie pola (w tym przyciski wyboru `choose` i medalion *Magii Wyspy*) da się wygodnie kliknąć małym palcem?
5. **Czas pojedynku:** Czy pełna partia nadal mieści się w komfortowych **8–12 minutach** (animacje dodają magii, ale nie wydłużają tur ponad 0,8 s)?
