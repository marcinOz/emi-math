# Restauracja Emi — kontrakt implementacji

## Warstwy

`src/restaurant/model.ts`, `orders.ts` i `reducer.ts` opisują deterministyczne reguły bez DOM, Three.js, zegara, losowości i I/O. Obejmuje je `tsconfig.logic.json` wraz z modułem `guidance.ts`, który wylicza cel, gest i klucz nagrania. Poziom pomocy zapisujemy w polu `restaurant.experience` opisanym w [zasadach prowadzenia](restaurant-guidance.md). Widok i interfejs odczytują stan oraz wysyłają akcje. `play.ts` łączy je z wyspą, dźwiękiem i zapisem. Animacja ruchu, pary czy reakcji gościa nie rozstrzyga wyników matematycznych. Dotknięcie celu wybiera z góry określoną trasę między stanowiskami. Anulowany gest nie wykonuje akcji.

## Typy i stan pierwszej wersji

Poniższy kontrakt jest punktem styku pracy nad logiką i widokiem. `Readonly` obejmuje także tablice w implementacji.

```ts
type Flavor = "mango" | "blueberry" | "matcha";
type Station = Flavor | "counter" | "steamer" | "packing";
type Bao = { id: string; flavor: Flavor; cooked: boolean };
type Order = {
  id: string;
  customer: "panda" | "kitten";
  wanted: Record<Flavor, number>;
  status: "register" | "preparing" | "served";
  coins: readonly number[];
  box: readonly Bao[];
};
type Feedback =
  | null
  | "price-low"
  | "price-high"
  | "tray-full"
  | "steamer-full"
  | "box-mismatch"
  | "served";
type RestaurantState = {
  station: Station;
  orders: readonly Order[];
  selectedOrderId: string;
  tray: readonly Bao[];
  steamer: readonly Bao[];
  nextBaoId: number;
  balance: number;
  feedback: Feedback;
  mismatch: { flavor: Flavor; direction: "too-few" | "too-many" } | null;
  hintLevel: 0 | 1 | 2 | 3;
  history: readonly PreparationSnapshot[];
};
```

`PreparationSnapshot` zawiera zawartość tacki, parowaru i pudełek. Cofnięcie nie zmienia stanowiska, licznika identyfikatorów, pieniędzy ani statusu `served`. Po dostawie historia jest czyszczona, aby nie odtworzyć wydanych bao. Identyfikator `bao-${nextBaoId}` powstaje w reducerze przy pobraniu ze stoiska. Licznik rośnie także po cofnięciu, więc nowe bao nie dostaje identyfikatora wcześniej wycofanego przedmiotu. W aktywnym stanie identyfikator występuje w dokładnie jednym miejscu. Wycofanie ze stoiska usuwa obiekt tylko po jawnej akcji zwrotu. Dostawa usuwa zawartość wydanego pudełka. Nie należy utrzymywać osobnych liczników zawartości jako źródła prawdy.

## Akcje i reguły

```ts
type Action =
  | { type: "visit"; station: Station }
  | { type: "select-order"; orderId: string }
  | { type: "set-price"; orderId: string; coins: readonly number[] }
  | { type: "check-price"; orderId: string }
  | { type: "collect"; flavor: Flavor }
  | { type: "return-to-stand"; baoId: string }
  | { type: "load-steamer"; baoId: string }
  | { type: "unload-steamer"; baoId: string }
  | { type: "cook" }
  | { type: "pack"; baoId: string; orderId: string }
  | { type: "unpack"; baoId: string; orderId: string }
  | { type: "check-order"; orderId: string }
  | { type: "undo" }
  | { type: "hint" }
  | { type: "demo" };
```

`initialRestaurant(scenario, balance)` tworzy stan dla `solo` lub `duo`. `reduceRestaurant(state, action)` zwraca nowy stan. `orderPrice` oblicza cenę, a `prices` i `flavors` opisują menu. Nieprawidłowa lub spóźniona akcja nie zmienia przedmiotów ani salda. Cena jest sumą cen z menu dla zamówionych przedmiotów. Każda karteczka ma własną listę monet o nominałach 1, 2, 5 i 10. Funkcja `enteredPrice` sumuje te monety. Cofnięcie na kasie zabiera ostatnią monetę. `check-price` przełącza tylko poprawne zamówienie z `register` na `preparing`. Przy błędzie ustawia odpowiednią reakcję bez ujawniania ceny. Przy zbieraniu i przenoszeniu obowiązują pojemności 6 i 10. Jedynie ugotowane bao z parowaru trafia do pudełka. Rozpakowanie odkłada bao do parowaru, a gdy jest pełny, na tackę. Gdy oba miejsca są pełne, można najpierw zwrócić przedmiot z tacki do stoiska. Gotowanie oznacza wszystkie surowe bao w parowarze jako ugotowane. Powtórne gotowanie jest nieszkodliwe. Gotowe bao można przenieść z parowaru na tackę i zwrócić do stoiska o tym samym smaku. Przepływ nigdy nie usuwa nadmiaru automatycznie.

`check-order` przy ladzie porównuje liczby smaków w pudełku z karteczką. Dopiero zgodność zmienia status na `served`, opróżnia pudełko i raz dodaje cenę do salda. Ponowne zatwierdzenie wydanego zamówienia nic nie robi. Zamówienia mają oddzielne pudełka i są jednocześnie aktywne. Surowe i ugotowane przedmioty w parowarze są wspólne. Cofanie obejmuje zatwierdzone ruchy przygotowania, ale nie zmianę wskazówki, wybór ani nawigację. Przed przeniesieniem trzeba sprawdzić stanowisko oraz aktualne istnienie identyfikatora. Pomoc zwiększa poziom do trzech. `demo` wykonuje jeden legalny ruch przygotowania na bieżącym stanowisku, bez pobierania należności ani wydawania zamówienia.

## Zapis i granica integracji

Typ `Save` w `festival.ts` zawiera `restaurant: { balance: number; purchases: string[]; progression: string[] }`. `emptySave`, `parseSave` i `serializeSave` obsługują tę strukturę. Brak lub niepoprawne pole w starym zapisie daje wartości `0`, `[]`, `[]` bez usuwania postaci, wcześniejszych ukończeń ani pamiątek. `saves.ts` serializuje i odczytuje tę strukturę w każdym z trzech slotów oraz przy migracji starego pojedynczego zapisu. Nie zmieniać zajętości i wyboru istniejących slotów. Aktywnych zamówień i historii nie zapisujemy. Odświeżenie wraca do tytułu.

Po skutecznej dostawie adapter wywołuje `recordSale(save, orderId, balance)` dokładnie dla przejścia z `preparing` na `served`, a potem zapisuje aktywny slot. Do zapisu trafia bezwzględne saldo ze stanu reducera. Aktualizacja salda i statusu w pamięci jest jednym przejściem reducera. Trzy stabilne identyfikatory zamówień to `restaurant-solo-panda`, `restaurant-duo-panda` i `restaurant-duo-kitten`. Są zaliczane razem ze starszymi ukończeniami do rozwoju wyspy i pamiątek. Powtórka nadal daje zapłatę. `lastWriteSucceeded()` udostępnia wynik zapisu do pokazania ostrzeżenia o możliwej utracie postępu. Testy obejmują powtórną dostawę, ponowne wejście, niezależne sloty, stare zapisy oraz niepoprawne dane restauracji. Zapisu nie należy czyścić podczas migracji.

`play.ts` udostępnia kontroler `createRestaurantPlay` z argumentami `root`, `character`, `balance` i `callbacks`. Wygląd i założone pamiątki trafiają do sceny przy wejściu. Przy wyjściu metoda `dispose` zwalnia zasoby i nasłuchy. Widok otrzymuje stan i wywołanie `dispatch`, bez manipulowania inwentarzem. Każdy punkt interakcji ma przycisk HTML z opisem dla technologii wspomagających. Kamera ortograficzna i widok dostosowują się do orientacji. Głos i efekty korzystają z lokalnych zasobów oraz istniejącego wyciszenia.
