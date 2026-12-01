# Kampüs Etkinlikleri · Backend (Sprint 9)

Etkinlikleri JSON olarak veren Express REST API. Veri MongoDB'de (Mongoose); sunucu kapanıp açılınca kayıtlar duruyor. Sprint 9'da tam CRUD eklendi: güncelleme, silme, arama ve yaklaşan etkinlikler.

Ceyda Nur Aksoy · 2221032047

## Çalıştırma

```bash
cd backend
npm install
cp .env.example .env   # MONGODB_URI'ye kendi bağlantı adresini yaz
npm run seed           # 6 örnek etkinliği ekler (2'si geçmiş tarihli)
npm run dev
```

Sunucu `http://localhost:3000` adresinde çalışır.

## Ortam değişkeni

| Değişken | Açıklama | Örnek |
| --- | --- | --- |
| `PORT` | Sunucunun dinlediği port | `3000` |
| `MONGODB_URI` | MongoDB bağlantı adresi (veritabanı adı `kampus`) | `mongodb://127.0.0.1:27017/kampus` |

## REST sözleşmesi

| Method | Endpoint | Amaç | Başarılı | Hata | Durum |
| --- | --- | --- | --- | --- | --- |
| GET | `/health` | Sunucu ayakta mı | 200 | — | çalışıyor |
| GET | `/events` | Liste (`?search=git`, `?category=Atölye`, ikisi birlikte de olur) | 200 | — | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası, tarihe göre sıralı | 200 | — | çalışıyor |
| GET | `/events/:id` | Tek etkinlik (MongoDB `_id`) | 200 | 404 | çalışıyor |
| POST | `/events` | Yeni etkinlik | 201 | 400 | çalışıyor |
| PATCH | `/events/:id` | Sadece gönderilen alanları güncelle, güncel kaydı döndür | 200 | 400, 404 | çalışıyor |
| DELETE | `/events/:id` | Sil, gövde yok | 204 | 404 | çalışıyor |

Tarih her yerde `GG-AA-YYYY` biçiminde gönderilir ve döner (örnek `15-10-2026`). Veritabanında gerçek `Date` olarak saklanır; böylece sıralama ve `/upcoming` doğru çalışır. Yanlış biçim (`2026-10-15`) ya da olmayan tarih (`31-02-2026`) 400 döner.

PATCH ile `_id`, `createdAt`, `updatedAt`, `__v` değiştirilemez (400). Boş gövde 400 döner. Geçersiz ya da olmayan id her yerde 404 döner.

Status code'lar: 200 tamam · 201 oluşturuldu · 204 içerik yok · 400 eksik/yanlış veri · 404 bulunamadı

Bütün hatalar aynı biçimde döner:

```json
{ "error": { "message": "Event not found" } }
```

## Postman

18 istek `requests/kampus-api.json` dosyasında (Postman Collection v2.1). Postman'de **Import** ile açılıp **Run collection** ile tek seferde çalıştırılabilir. 02 listedeki ilk `_id`'yi `eventId`'ye, 05 yeni kaydın `_id`'sini `newId`'ye kaydeder. PATCH ve DELETE yeni kayıtla çalıştığı için seed verisi bozulmaz.

Ders test collection'ının Runner sonucu `requests/run-results.json` dosyasında.
