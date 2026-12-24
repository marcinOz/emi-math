> Wyniki poniżej pochodzą ze starszego modelu ze zmienną inicjatywą; nie opisują obecnej kolejności Emi, potem Mimi.

# D0: symulacja balansu

Uruchom `node tools/dreambound/sim.mjs`. Ziarna 1–2000, ta sama zachłanna polityka dla obu stron; liczby opisują tę politykę, a nie skuteczność dzieci. Każdy wykonuje wszystkie legalne zagrania; punktowanie po rundach 3/6/9 daje odpowiednio 1/1/2 punktów za każde źródło. Kurczak rośnie po punktowaniu aktu. Model nie wykonuje ruchu żaby ani wycofania, nie optymalizuje podziału tortu; dogrywka jest założeniem opisanym w kontrakcie. Nie dowodzi balansu pełnej gry.

| Wariant (2000 gier)                   | Wygrane pierwszego | Wygrane drugiego | Remisy po 9 rundach | Remisy końcowe | Martwe tury | z braku energii |
| ------------------------------------- | -----------------: | ---------------: | ------------------: | -------------: | ----------: | --------------: |
| Energia 2…10                          |                986 |              916 |                 233 |             98 |  76 / 36000 |       5 / 36000 |
| Stała energia 5                       |                963 |              922 |                 270 |            115 |  46 / 36000 |       0 / 36000 |
| Energia 2…10, dobieranie 2 od rundy 6 |               1000 |              890 |                 262 |            110 | 731 / 36000 |       5 / 36000 |

„Martwa” to tura bez zagrania; „z braku energii” to jej podzbiór z przynajmniej jedną kartą droższą od dostępnej energii, która nie musi mieć legalnego celu. W wariancie bazowym 51 929 zagrań i 112 505 niewykorzystanej energii; w dobieraniu 2: 62 834 zagrań i 90 306 niewykorzystanej energii. Limit ręki nie zablokował dobierania. Dodatkowe dobieranie wyczerpuje 16-kartową talię wcześniej i zwiększa liczbę martwych tur; nie należy traktować go jako gotowej poprawki.

Liczba opcji to liczba różnych indeksów kart w ręce mających co najmniej jedno legalne zagranie na początku tury po dobieraniu; kopie liczą się osobno. Każdy wiersz obejmuje 4000 tur.

| Runda | Bazowy: średnia opcji | Bazowy: tur z ≤1 opcją | Dobieranie 2 od 6: średnia | Dobieranie 2 od 6: tur z ≤1 opcją |
| ----- | --------------------: | ---------------------: | -------------------------: | --------------------------------: |
| 1     |                  2,70 |                   8,1% |                       2,70 |                              8,1% |
| 2     |                  4,28 |                   0,4% |                       4,28 |                              0,4% |
| 3     |                  3,90 |                   0,0% |                       3,90 |                              0,0% |
| 4     |                  3,23 |                   0,3% |                       3,23 |                              0,3% |
| 5     |                  2,22 |                  19,1% |                       2,22 |                             19,1% |
| 6     |                  1,22 |                  80,1% |                       2,22 |                              0,0% |
| 7     |                  1,00 |                  99,9% |                       2,01 |                              0,7% |
| 8     |                  1,00 |                 100,0% |                       1,94 |                              6,3% |
| 9     |                  0,99 |                 100,0% |                       0,84 |                             97,9% |

Propozycje: parować te same talie z zamianą miejsc i inicjatywy, testować polityki o różnej sile oraz ruch żaby; zbadać dobieranie wraz z rozmiarem talii i liczbą zagrań na turę. Przetestować uczciwość kolejności i rozstrzyganie dogrywki. Decyzje dopiero po playteście.

## Eksperyment: 18 kart i dwie karty od rundy 5

Druga kopia tortu i lustra zwiększa talię z 16 do 18 kart; od rundy 5 gracz dobiera po dwie karty, pozostałe zasady jak w wariancie bazowym. To hipoteza do decyzji, nie zatwierdzona zmiana. Przy 2000 grach: pierwszy wygrał 1021, drugi 865, 238 remisów po dziewięciu rundach i 114 końcowych; 45 martwych tur, w tym 42 z potencjalnym brakiem energii. Wykonano 70 556 zagrań, niewykorzystana energia 70 788, bez zablokowanego dobierania.

| Runda | Bazowy: średnia opcji / ≤1 | 18 kart: średnia opcji / ≤1 |
| ----- | -------------------------: | --------------------------: |
| 1     |                2,70 / 8,1% |                2,46 / 15,1% |
| 2     |                4,28 / 0,4% |                 4,28 / 1,4% |
| 3     |                3,90 / 0,0% |                 3,97 / 0,2% |
| 4     |                3,23 / 0,3% |                 3,29 / 0,2% |
| 5     |               2,22 / 19,1% |                 3,36 / 0,0% |
| 6     |               1,22 / 80,1% |                 2,94 / 0,0% |
| 7     |               1,00 / 99,9% |                 2,31 / 0,2% |
| 8     |              1,00 / 100,0% |                 1,98 / 3,5% |
| 9     |              0,99 / 100,0% |                1,82 / 18,9% |

W tym modelu późny wybór jest wyraźnie większy, ale rośnie przewaga zaczynającego i liczba zagrań, a nowa talia zmienia także początkowe ręce. Porównanie nie izoluje wpływu obu zmian ani nie mierzy czasu gry; potrzebne są parowane talie, odrębne eksperymenty i playtest przed wyborem zasad.

## Porównanie 2 × 2

Osobne uruchomienia `batch(2000, {deck18, draw2From5})`, ziarna 1–2000, pozwalają porównać obie zmiany osobno i razem. To ten sam uproszczony model, a nie symulacja silnika D1. Opcje w rundzie 9 to średnia liczba kart z legalnym zagraniem na początku tury.

| Talia | Dobieranie   | Pierwszy / drugi / remis końcowy | Martwe tury / 36 000 | Zagrania | Opcje w rundzie 9 |
| ----- | ------------ | -------------------------------: | -------------------: | -------: | ----------------: |
| 16    | 1 na turę    |                   986 / 916 / 98 |                   76 |   51 929 |              0,99 |
| 16    | 2 od rundy 5 |                 1003 / 885 / 112 |                 3850 |   62 844 |              0,04 |
| 18    | 1 na turę    |                   944 / 979 / 77 |                   52 |   51 993 |              1,00 |
| 18    | 2 od rundy 5 |                 1021 / 865 / 114 |                   45 |   70 556 |              1,82 |

Samo wcześniejsze dobieranie niemal wyczerpuje 16-kartową talię przed ostatnią rundą. Większa talia wraz z wcześniejszym dobieraniem zwiększa późny wybór, lecz także liczbę zagrań i różnicę wyników pozycji. Wyniki nie rozstrzygają jakości ani długości gry. Do playtestu pozostaje zatwierdzona baza 16 kart i jedno dobieranie na turę.
