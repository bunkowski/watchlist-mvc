# WatchList MVC

Aplikacja internetowa do zarzadzania prywatna kolekcja filmow
i seriali, wykonana w ramach przedmiotu Programowanie aplikacji
internetowych MVC.

## Funkcjonalnosci

- Wyswietlanie kolekcji filmow i seriali.
- Szczegoly poszczegolnych produkcji.
- Dodawanie, edycja i usuwanie produkcji.
- Walidacja danych po stronie serwera.
- Wyszukiwanie i filtrowanie kolekcji.
- Oceny oraz statusy ogladania.
- Automatycznie obliczane statystyki.
- Okladki filmow i seriali.
- REST API.
- Obsluga SQLite i PostgreSQL.
- Testy automatyczne oraz kolekcja Postman.

## Technologie

- Node.js
- TypeScript
- NestJS
- EJS
- HTML5 i CSS3
- TypeORM
- SQLite (better-sqlite3)
- PostgreSQL
- Vitest
- Postman
- Git i GitHub

## Architektura MVC

Model:
Encje Title i TitlePoster, serwisy odpowiedzialne za dane,
walidacje, operacje biznesowe oraz statystyki.

View:
Szablony EJS oraz arkusz stylow CSS.

Controller:
Kontrolery obslugujace widoki HTML, formularze i REST API.

Formularze wykorzystuja wzorzec Post/Redirect/Get.
Widoki HTML i REST API korzystaja ze wspolnych serwisow.

## Uruchomienie

Wymagany jest Node.js oraz npm.
Projekt testowano z Node.js 26.15.0.

```bash
npm ci
npm run build
npm run start:dev
```

Adres aplikacji:

http://127.0.0.1:3000

Domyslnie aplikacja korzysta z SQLite.
Baza i dane przykladowe tworzone sa automatycznie.
Przy pustej bazie podczas startu dodawane sa dane przykladowe.

## Konfiguracja bazy danych

Skopiuj plik .env.example jako .env.

SQLite:

```env
DB_TYPE=sqlite
```

PostgreSQL:

```env
DB_TYPE=postgres
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USERNAME=watchlist_user
DB_PASSWORD=
DB_DATABASE=watchlist
PORT=3000
```

W PostgreSQL nalezy utworzyc osobnego uzytkownika
watchlist_user oraz baze watchlist nalezaca do tego uzytkownika.
Haslo nalezy uzupelnic lokalnie w pliku .env.

Zmiana DB_TYPE i ponowne uruchomienie aplikacji pozwalaja
przelaczac bazy bez modyfikacji kodu zrodlowego.
Bazy przechowuja niezalezne dane.

Automatyczna synchronizacja schematu jest przeznaczona
na potrzeby projektu edukacyjnego.

## Model danych

Glowna encja Title:

| Pole | Opis |
| --- | --- |
| id | Identyfikator produkcji |
| title | Tytul |
| category | Film lub serial |
| genre | Gatunek |
| rating | Ocena od 1 do 10 lub brak oceny |
| status | Status ogladania |

Encja TitlePoster przechowuje opcjonalny adres okladki.

## REST API

| Metoda | Endpoint | Opis | HTTP |
| --- | --- | --- | --- |
| GET | /api/titles | Lista produkcji | 200 |
| GET | /api/titles/stats | Statystyki | 200 |
| GET | /api/titles/:id | Szczegoly | 200 |
| POST | /api/titles | Dodawanie | 201 |
| PUT | /api/titles/:id | Edycja | 200 |
| DELETE | /api/titles/:id | Usuwanie | 204 |

Niepoprawne dane zwracaja HTTP 400.
Nieistniejace produkcje zwracaja HTTP 404.

Przykladowe dane JSON:

```json
{
  "title": "Inception",
  "category": "movie",
  "genre": "Sci-Fi",
  "rating": 9.5,
  "status": "watched",
  "posterUrl": null
}
```

## Testy

Uruchomienie testow automatycznych:

```bash
npm test
```

Testy Vitest wykorzystuja baze SQLite w pamieci RAM.

Zakres testow:

- Dodawanie i odczyt danych.
- Walidacja niepoprawnej oceny.
- Obsluga braku oceny.
- Edycja i usuwanie.
- Statystyki pustej kolekcji.
- Obliczanie statystyk.
- Wyszukiwanie i filtrowanie.

Wynik: 7/7 testow zakonczonych powodzeniem.

Kolekcja WatchList.postman_collection.json zawiera
zapytania REST API i testy odpowiedzi HTTP.

Wynik przeprowadzonego testu Postman: 17/17.

## Bezpieczenstwo

Plik .env, lokalna baza SQLite oraz node_modules
nie sa przechowywane w repozytorium.

Kontrola npm audit --omit=dev wykazala 0 podatnosci
w zaleznosciach produkcyjnych w dniu weryfikacji projektu.

## Okladki

Zrodlo adresow okladek: The Movie Database (TMDB).

https://www.themoviedb.org/

Projekt nie korzysta z API TMDB i nie wymaga klucza API.
Okladki sa wyswietlane z zewnetrznych adresow HTTPS.
W przypadku braku obrazka aplikacja wyswietla
domyslna okladke graficzna.

## Repozytorium

https://github.com/bunkowski/watchlist-mvc

## Adresy widokow HTML

| Metoda | URL | Dzialanie | Odpowiedz |
| --- | --- | --- | --- |
| GET | / | Przekierowanie | 302 |
| GET | /titles | Kolekcja i statystyki | 200 |
| GET | /titles/:id | Szczegoly produkcji | 200 / 404 |
| GET | /titles/new | Formularz dodawania | 200 |
| POST | /titles | Dodawanie | 303 / 400 |
| GET | /titles/:id/edit | Formularz edycji | 200 / 404 |
| POST | /titles/:id/edit | Edycja | 303 / 400 / 404 |
| POST | /titles/:id/delete | Usuwanie | 303 / 404 |

## Przygotowanie PostgreSQL

Ponizsze polecenia nalezy wykonac osobno jako administrator PostgreSQL:

```sql
CREATE USER watchlist_user WITH PASSWORD 'TWOJE_HASLO';
CREATE DATABASE watchlist OWNER watchlist_user;
```

Na Windows skopiuj plik konfiguracyjny:

```powershell
Copy-Item .env.example .env
```

Ustaw DB_TYPE=postgres oraz wlasne haslo w DB_PASSWORD.

