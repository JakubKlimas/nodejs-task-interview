# Image API — Dokumentacja i Szybki Start

REST API do uploadu, pobierania i zarządzania obrazami. Przetwarza pliki (resize), zapisuje metadane w PostgreSQL, pliki w MinIO (S3).

## Jak uruchomić projekt lokalnie

### 1. Wymagania

- Node.js 18+
- Docker + docker-compose

### 2. Klonowanie repo

```bash
git clone <adres-repo>
cd nodejs-task-interview
```

### 3. Instalacja zależności

```bash
npm install
```

### 4. Uruchomienie baz (Postgres + MinIO)

```bash
docker-compose up -d
```

- Postgres: port 5666 <-- czasami winda potrafi zajac defaultowy port 5432 dlatego bezpiecznie 5666
- MinIO: port 9000 (API), 9001 (konsola web)

### 5. Start aplikacji

```bash
npm start
```

- Domyślnie na porcie 3000

### 6. Dokumentacja Swaggera

- Otwórz: [http://localhost:3000/docs](http://localhost:3000/docs)
- Interaktywne testowanie endpointów

---

## Endpointy API

### POST /images

- Wgrywanie obrazu (multipart/form-data)
- Pola: `file` (plik), `title` (string), `width` (opcjonalnie), `height` (opcjonalnie)
- Przetwarza obraz (resize przez Sharp), zapisuje w MinIO, metadane w DB

### GET /images

- Lista obrazów z paginacją i filtrem po tytule
- Query params: `title`, `page`, `limit`

### GET /images/:id

- Szczegóły pojedynczego obrazu

---

## Dostęp do plików

- Po uploadzie obraz dostępny pod URL z odpowiedzi (np. `http://localhost:9000/images/images/uuid-nazwa.jpg`)
- MinIO web: [http://localhost:9001](http://localhost:9001) (login: minioadmin/minioadmin)

---

## Baza danych

- Postgres: host `localhost`, port `5666`, user `postgres`, hasło `postgres`, db `image_api`
- Tabela: `image` (id, title, key, url, width, height, createdAt)

---

## Testy

- Unit: Vitest (`npm run test:unit`)
- Testy w `src/images/images.service.spec.ts` i `src/images/images.service.find.spec.ts`
- Mockowane repo/storage, szybkie testy logiki

---

## Konfiguracja przez .env

Przykład pliku `.env`:

```
PORT=3000
POSTGRES_HOST=localhost
POSTGRES_PORT=5666
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=image_api
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_REGION=us-east-1
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin
MINIO_BUCKET=images
```

---

## Bezpieczeństwo

- Brak auth/HTTPS — demo/prototype!
- Na produkcji dodaj JWT, rate limiting, file validation

---

## Architektura

- NestJS (kontrolery, serwisy, DI)
- TypeORM (Postgres)
- MinIO (S3 API)
- Sharp (resize)
- Multer (upload plików)
- Swagger (dokumentacja)
