# Forum API

API forum untuk submission **Menjadi Back-End Developer Expert dengan JavaScript**. Aplikasi memakai Node.js 22, Express, dan PostgreSQL, dengan empat lapisan Clean Architecture: Entities, Use Case, Interface Adapter, dan Frameworks.

## Menjalankan

1. Pasang Node.js LTS v22.
2. Buat database `forumapi` dan `forumapi_test`.
3. Salin `.env.example` menjadi `.env`, lalu isi nilainya. Nama variabel tidak diubah.
4. Pasang dependensi dan jalankan migrasi.

```bash
npm install
npm run migrate
npm run migrate:test
npm test
npm run lint
npm start
```

Server pengembangan memakai `PORT` dari environment. Pengujian memakai variabel `PGHOST_TEST`, `PGPORT_TEST`, `PGUSER_TEST`, `PGPASSWORD_TEST`, dan `PGDATABASE_TEST`.

## Variabel environment

`HOST`, `PORT`, `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGHOST_TEST`, `PGPORT_TEST`, `PGUSER_TEST`, `PGPASSWORD_TEST`, `PGDATABASE_TEST`, `ACCESS_TOKEN_KEY`, `REFRESH_TOKEN_KEY`.
