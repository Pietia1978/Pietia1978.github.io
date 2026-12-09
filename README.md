# Odkrywcy przyrody · PWA v35

Rozpakuj ZIP. Do uruchomienia na komputerze wejdź do katalogu z `index.html`, uruchom `python -m http.server 8000` i otwórz `http://localhost:8000/`. Na iPadzie udostępnij katalog przez HTTPS i otwórz stronę w Safari. Aplikację można dodać do ekranu początkowego z menu udostępniania. Pierwsze otwarcie i zapisanie zasobów wymagają połączenia. Przy aktualizacji opublikuj cały zestaw plików pod dotychczasowym adresem i ponownie otwórz stronę z połączeniem.

## Nauka

Najpierw wybierz przedmiot w lewej kolumnie. Dalej wybierz temat, cały dział lub cały pakiet. Trzecia kolumna pokazuje dostępne aktywności, a po prawej otwiera się ćwiczenie. Na wąskim ekranie menu mogą pojawić się nad ćwiczeniem. Fiszki, quiz i test również korzystają z wybranego zakresu. W klasyfikacji karty można przeciągać lub przypisywać przez dotknięcie kategorii. Przy każdej odpowiedzi w scenariuszu zmian pojawia się wyjaśnienie.

## Pakiet JSON

Przyroda korzysta z `pack.json`, a Historia z `history-pack.json`. Oba wbudowane pakiety są zapisywane do użytku offline. Każde zadanie interaktywne ma tablicę `topicIds` z identyfikatorami `lessons[].id`. W `source` wartość `textbook` wskazuje podstawę w podręczniku, a `extension` oznacza autorski przykład wykraczający poza pokazane w nim przykłady. Karty klasyfikacyjne mogą mieć własne oznaczenie źródła. Łańcuchy w v5 mają kolejność kart w `order` i opcjonalne karty dodatkowe w `distractors`.

Import przez **Pakiety treści** zastępuje pakiet wybranego przedmiotu. Zadania ze starszych pakietów, które nie mają przypisanego tematu, są dostępne po wybraniu całego pakietu. Przycisk **Przywróć pakiet wbudowany** przywraca wbudowane treści. Postęp jest zapisywany lokalnie dla identyfikatora pakietu. Pakiet zachowuje identyfikator poprzedniej wersji.

## Sieci pokarmowe

W aktywności „Sieci pokarmowe - wersja łatwa” ilustrowane karty są ułożone w kolumnach. Dotknij karty pokarmu, a potem karty organizmu, który go zjada. Nowa strzałka jest czarna. Po sprawdzeniu poprawne strzałki są zielone, a błędne czerwone. Po zmianie połączeń strzałki wracają do czerni do kolejnego sprawdzenia. Strzałka narysowana w przeciwnym kierunku zastępuje poprzednią. Aby usunąć połączenie na planszy, dotknij strzałki, a następnie przycisku „Usuń strzałkę”. Połączenie możesz też usunąć z listy pod planszą. Gdy plansza jest szersza od ekranu, przewiń ją w bok.

W wersji trudnej najpierw wybierz kartę i wskaż kolumnę. Numer kolumny odpowiada liczbie kart w najdłuższym łańcuchu, który kończy się na tej karcie. Sprawdź rozmieszczenie wszystkich kart, a potem zbuduj sieć strzałek. Importowane sieci z cyklem są dostępne w wersji łatwej.

## Pytania w trybach Ćwicz i Sprawdź się

Temat może zawierać własną tablicę `quiz`. Każde pytanie ma treść `prompt`, poprawną odpowiedź `answer` i listę odrębnych błędnych odpowiedzi `distractors`. Program losuje kolejność odpowiedzi. Jeśli starszy pakiet nie zawiera `quiz`, odpowiedzi pochodzą z fiszek danej lekcji. Przy braku odpowiedzi do wyboru aplikacja odsłania odpowiedź do samodzielnego sprawdzenia.

## Zdjęcia w klasyfikacji

Każda karta wbudowanego pakietu ma pole `photo` z adresem miniatury Wikimedia Commons, linkiem do strony pliku, informacją o autorze i licencji oraz opisem obrazu. Przy niektórych ilustracjach podpis wskazuje przykład lub kontekst. Podczas ćwiczenia aplikacja ładuje tylko obraz aktualnej karty. Przy braku połączenia albo błędzie ładowania dostępna jest lokalna karta. Zdjęcia są pobierane z Wikimedia Commons podczas nauki i nie wchodzą do pamięci podręcznej trybu offline.

## Historia — Z najdawniejszych dziejów

Pakiet opracowano po przejrzeniu 16 zrzutów z rozdziału III, s. 60–88 wraz ze stroną otwierającą rozdział. Podsumowanie i sprawdzian ze s. 84–88 posłużyły do ułożenia powtórek. Treści są napisane samodzielnie. W ćwiczeniach „Zbadaj źródło” materiał z podręcznika opisano własnymi słowami.

| Temat | Strony |
|---|---:|
| Jak żyli pierwsi ludzie? | 60–65 |
| Pierwsze cywilizacje | 66–69 |
| W starożytnym Egipcie | 70–73 |
| Osiągnięcia starożytnych Egipcjan | 74–77 |
| Tajemnice Doliny Królów | 78–79 |
| Od hieroglifów do alfabetu | 80–83 |

W każdym temacie dostępne są notatki, fiszki, quiz, test, klasyfikacja, porządkowanie i praca ze źródłem. Zadania historyczne oznaczono stronami podręcznika. `timelines` zawiera zarówno kolejność wydarzeń, jak i kolejne etapy procesów. `sources` zawiera opisy, pytania i omówienia. Postępy z wbudowanych pakietów Przyrody i Historii mają osobne identyfikatory. Ilustracje online przy wybranych kartach Historii mają podane źródło i licencję. Wszystkie zadania można wykonać z wbudowaną treścią po pierwszym pełnym załadowaniu aplikacji.

Lekcja o pierwszych ludziach obejmuje także klasyfikację „Kto co wymyślił?” i porządkowanie czterech grup pokazanych na s. 60–61 według czasu ich pojawienia się.

### Ilustracje historyczne

Przy zadaniach „Zbadaj źródło” biblioteka ilustracji zawiera od jednego do trzech obrazów. Przy wybranych kartach klasyfikacji pojawia się jeden obraz obok karty lub pod nią na wąskim ekranie. Podpis informuje, kiedy materiał jest współczesną rekonstrukcją, schematem albo kopią przedstawienia z prehistorii lub starożytności. Karty bez odpowiedniego dawnego przykładu działają z treścią wbudowaną. Przy karcie Howarda Cartera pokazujemy portret z 1924 r. z podpisem wiążącym archeologa z odkryciem grobowca Tutenchamona. Pakiet zapisuje adresy Wikimedia Commons, autorów i licencje. Ilustracje są opcjonalne i wczytują się po uzyskaniu połączenia. Ćwiczenia pozostają dostępne przy braku sieci.

### Układanie kolejności w Przyrodzie

Tryb „Ułóż w kolejności” działa w tematach Skały i gleba, Odżywianie i zależności pokarmowe, Właściwości wody, Życie w wodzie i Rzeki. Ćwiczenia dostępne są także w odpowiednich powtórkach całego działu i pakietu. Historia podaje w pytaniach o pierwszych ludzi, że chodzi o schemat przodków człowieka na s. 60–61, i opisuje wskazane cechy słowami.

Temat „Odżywianie i zależności pokarmowe” obejmuje dodatkowe pytania i fiszki o padlinożerności, symbiozie i saprobiontach (w tym saprofitach, zwanych też saprotrofami).

Notatka, fiszki i pytania z odżywiania obejmują też konsumentów I, II i III rzędu oraz porównanie roli tego samego organizmu w dwóch łańcuchach.

### Rozbudowana Przyroda

We wszystkich sześciu tematach tryb „Odkrywaj” zawiera opisy pogrupowane w sekcje, a quizy mają po osiem nowych pytań. W „Sprawdź się” pakiet Przyrody najpierw losuje pytania z oznaczonych zagadnień, a następnie zapewnia reprezentację pozostałych tematów wybranego zakresu. Gdy zakres obejmuje odżywianie, w teście pojawia się co najmniej po jednym pytaniu o padlinożerców, symbionty, saprobionty i rzędy konsumentów. Pozostałe pytania i ich kolejność są losowane. W JSON opcja `balancedTests` włącza ten dobór, `testGroup` oznacza gwarantowaną grupę w zakresie, a `discover` przechowuje sekcje do trybu „Odkrywaj”.

### Moje postępy

W Przyrodzie i Historii przycisk „Moje postępy” pokazuje wyniki dla wybranego zakresu. „Ćwicz”, „Sprawdź się” i „Klasyfikuj” mają osobne statystyki. „Powtórz to” otwiera krótką serię, w której pierwszeństwo mają zadania z błędem oraz dotąd pomijane. Szczegółowe dane gromadzą się od wersji 21 i są zapisywane lokalnie, także offline.

### Połącz w pary

Wybierz kartę z lewej kolumny, a potem dopasuj kartę z prawej. Poprawnie dopasowane karty otrzymują ten sam numer, a po pomyłce możesz spróbować ponownie. Zestawy filtrują się według przedmiotu i zakresu; wyniki widać w „Moich postępach”. W pakiecie `pairs` zawiera zadania z identyfikatorami tematów, nagłówkami kolumn w `labels` i parami tekstów w `pairs`.

Fiszki można odwrócić dotknięciem. Po samoocenie pojawia się odpowiedź, a na końcu można powtórzyć trudne karty. Wyniki samooceny są w Moich postępach obok statystyk pozostałych trybów.


Po zakończeniu ocenianych zadań podsumowanie pokazuje liczbę odpowiedzi poprawnych i błędnych oraz poprawne rozwiązania przy pomyłkach. W parach liczy się pierwsze dopasowanie każdej karty, a w układankach pierwsza pełna próba. Wejście do Moich postępów jest w kolumnie Aktywności.


Każde pojęcie w Odkrywaj ma od jednej do trzech ilustracji. Te same materiały widać po odsłonięciu odpowiedzi na fiszce. Ilustracje i mapy pochodzą z Wikimedia Commons, Don’s Maps i ArtsLookUp. Adresy, autorzy i dostępne informacje o licencjach są zapisane w polu conceptPhotos odpowiedniego tematu. Treść i samoocena działają również offline.

