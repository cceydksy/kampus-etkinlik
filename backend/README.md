# Kampüs Etkinlikleri · Backend (Sprint 10)

Etkinlikleri JSON olarak veren Express REST API. Veri MongoDB'de (Mongoose); sunucu kapanıp açılınca kayıtlar duruyor. Sprint 9'da tam CRUD eklendi: güncelleme, silme, arama ve yaklaşan etkinlikler. Sprint 10'da kayıt, giriş ve JWT eklendi: etkinlik eklemek, değiştirmek ve silmek için giriş yapmak gerekiyor; bir etkinliği yalnızca sahibi değiştirebiliyor.

Ceyda Nur Aksoy · 2221032047

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI ve JWT_SECRET'ı doldur
npm run seed           # 1 seed kullanıcısı ve 6 örnek etkinlik (2'si geçmiş tarihli)
npm run dev
```

Sunucu `http://localhost:3000` adresinde çalışır.

## Ortam değişkeni

| Değişken | Açıklama | Örnek |
| --- | --- | --- |
| `PORT` | Sunucunun dinlediği port | `3000` |
| `MONGODB_URI` | MongoDB bağlantı adresi (veritabanı adı `kampus`) | `mongodb://127.0.0.1:27017/kampus` |
| `JWT_SECRET` | Token'ları imzalayan gizli anahtar. Yoksa sunucu açılmaz | uzun rastgele değer |
| `JWT_EXPIRES_IN` | Token'ın geçerlilik süresi | `1h` |

Rastgele bir `JWT_SECRET` üretmek için:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`.env` repoya girmez; gerçek secret ve bağlantı adresi sadece orada durur.

## REST sözleşmesi

| Method | Endpoint | Amaç | Token | Başarılı | Hata |
| --- | --- | --- | --- | --- | --- |
| GET | `/health` | Sunucu ayakta mı | — | 200 | — |
| POST | `/auth/register` | Kayıt `{ name, email, password }` | — | 201 | 400, 409 |
| POST | `/auth/login` | Giriş `{ email, password }` → `{ token, user }` | — | 200 | 400, 401 |
| GET | `/auth/me` | Token sahibi kullanıcı | gerekli | 200 | 401 |
| GET | `/events` | Liste (`?search=git`, `?category=Atölye`, ikisi birlikte de olur) | — | 200 | — |
| GET | `/events/upcoming` | Bugün ve sonrası, tarihe göre sıralı | — | 200 | — |
| GET | `/events/:id` | Tek etkinlik (MongoDB `_id`) | — | 200 | 404 |
| POST | `/events` | Yeni etkinlik, `owner` token'dan gelir | gerekli | 201 | 400, 401 |
| PATCH | `/events/:id` | Sadece sahibi, sadece gönderilen alanlar | gerekli | 200 | 400, 401, 403, 404 |
| DELETE | `/events/:id` | Sadece sahibi, gövde yok | gerekli | 204 | 401, 403, 404 |

Token, istek başlığında gönderilir: `Authorization: Bearer <token>`. Token yoksa, bozuksa, başka bir secret'la imzalanmışsa ya da süresi dolmuşsa 401 döner. Başkasının etkinliğini değiştirmeye çalışan 403 alır.

Parolalar veritabanında bcrypt hash'i olarak saklanır (`passwordHash`); hiçbir yanıtta `passwordHash` yoktur. Aynı e-postayla ikinci kayıt 409, 6 karakterden kısa parola 400 döner. Yanlış parola ve kayıtlı olmayan e-posta aynı 401 mesajını verir.

Tarih her yerde `GG-AA-YYYY` biçiminde gönderilir ve döner (örnek `15-10-2026`). Veritabanında gerçek `Date` olarak saklanır; böylece sıralama ve `/upcoming` doğru çalışır. Yanlış biçim (`2026-10-15`) ya da olmayan tarih (`31-02-2026`) 400 döner.

PATCH ile `_id`, `owner`, `createdAt`, `updatedAt`, `__v` değiştirilemez (400). Boş gövde 400 döner. Geçersiz ya da olmayan id her yerde 404 döner.

Status code'lar: 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 401 giriş gerekli · 403 yetki yok · 404 bulunamadı · 409 çakışma

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

## Postman

18 istek `requests/kampus-api.json` dosyasında (Postman Collection v2.1). **Import** ile açılıp **Run collection** ile tek seferde çalıştırılabilir. Kayıt istekleri her çalıştırmada yeni bir e-posta kullanır. Giriş istekleri token'ları `tokenA` ve `tokenB` değişkenlerine kaydeder; korumalı istekler bunları **Bearer Token** olarak gönderir. Senaryo: A ve B kaydolur, giriş yapar; A etkinlik oluşturur; B güncelleyip silmeye çalışınca 403 alır; A güncelleyince 200, silince 204 alır.

`requests/run-results.json`, Sprint 9 test collection'ının sonucudur.
