# Nomadstay — Тансаг Монгол Зочид Буудал

Индра Кибер Институтийн дипломын ажил — JWT баталгаажуулалт, дүрд суурилсан эрх (Admin/User), CRUD, AI туслагч бүхий тансаг Монгол зочид буудлын вэб систем.

## Технологийн стек
- **Frontend**: React 18, Vite, TailwindCSS, shadcn/ui
- **Backend**: Express 5, Drizzle ORM, MySQL 8
- **Auth**: JWT, bcryptjs
- **AI**: OpenAI GPT-4o-mini (Function Calling)

---

## Шаардлага

| Хэрэгсэл | Хувилбар |
|----------|----------|
| Node.js  | 22+      |
| pnpm     | 10+      |
| MySQL    | 8.0+     |

---

## 1. MySQL Database үүсгэх

MySQL Workbench эсвэл MySQL Shell-д:
```sql
CREATE DATABASE nomadstay CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'nomadstay'@'localhost' IDENTIFIED BY 'nomadstay123';
GRANT ALL PRIVILEGES ON nomadstay.* TO 'nomadstay'@'localhost';
FLUSH PRIVILEGES;
```

---

## 2. Орчны тохиргоо (.env файл)

Төслийн үндсэн хавтаст `.env` файл үүсгэж дараах утгуудыг бичнэ:
```
DATABASE_URL=mysql://nomadstay:nomadstay123@localhost:3306/nomadstay
SESSION_SECRET=nomadstay-super-secret-2026
OPENAI_API_KEY=sk-proj-...
PORT=8080
```

> ⚠️ `OPENAI_API_KEY`-г [platform.openai.com](https://platform.openai.com/api-keys)-с авна. AI туслагч ашиглахгүй бол энэ мөрийг хоосон үлдээж болно.

---

## 3. Суулгах

```powershell
pnpm install
```

---

## 4. Schema үүсгэх (Drizzle push)

```powershell
pnpm --filter @workspace/db run push
```

Энэ команд MySQL-д бүх хүснэгтийг автоматаар үүсгэнэ.

---

## 5. Seed өгөгдөл оруулах

```powershell
pnpm --filter @workspace/db run seed
```

> Энэ нь өрөөнүүд, хоолны цэс болон admin хэрэглэгч үүсгэнэ.

---

## 6. Ажиллуулах

**Terminal 1 — API сервер:**
```powershell
pnpm --filter @workspace/api-server run dev
```

**Terminal 2 — Frontend:**
```powershell
pnpm --filter @workspace/nomadstay run dev
```

---

## Нэвтрэх

| Дүр  | И-мэйл | Нууц үг |
|------|--------|---------|
| Admin | admin@nomadstay.mn | admin123 |
| Хэрэглэгч | (бүртгүүлж нэвтрэх) | — |

- **Сайт**: http://localhost:5173
- **API эрүүл шалгалт**: http://localhost:8080/api/healthz
- **Admin dashboard**: http://localhost:5173/admin

---

## API Endpoints

| Арга | Зам | Тайлбар |
|------|-----|---------|
| POST | /api/auth/register | Бүртгэл |
| POST | /api/auth/login | Нэвтрэх |
| GET  | /api/rooms | Өрөөний жагсаалт |
| POST | /api/bookings | Захиалга үүсгэх |
| GET  | /api/food/menu | Хоолны цэс |
| POST | /api/food/orders | Хоол захиалах |
| POST | /api/openai/conversations/:id/chat | AI туслагчтай ярих |
| GET  | /api/admin/stats | Admin статистик |

---

## Лиценз

MIT — Индра Кибер Институт, 2026
