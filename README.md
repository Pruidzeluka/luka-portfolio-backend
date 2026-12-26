# Luka Pruidze — Portfolio Backend

TBC Full-Stack კურსის ფინალური პროექტის **Backend** API (Node.js + Express + Mongoose + bcrypt + JWT + Google Gemini AI).

- **ავტორი:** ლუკა ფრუიძე
- **რეპოზიტორი:** https://github.com/Pruidzeluka/luka-portfolio-backend
- **ფრონტენდის რეპოზიტორი:** https://github.com/Pruidzeluka/luka-portfolio-frontend

## API მარშრუტები

| მეთოდი | მარშრუტი | აღწერა |
| --- | --- | --- |
| `GET` | `/api/health` | სერვერის სტატუსი |
| `POST` | `/api/auth/register` | რეგისტრაცია (`bcrypt` + JWT) |
| `POST` | `/api/auth/login` | შესვლა და JWT ტოკენის მიღება |
| `GET` | `/api/auth/me` | მიმდინარე მომხმარებელი (**JWT დაცული**) |
| `GET/POST/PUT/PATCH/DELETE` | `/api/users` | მომხმარებლების სრული CRUD |
| `GET/POST/PUT/PATCH/DELETE` | `/api/projects` | პროექტების სრული CRUD (**JWT დაცული**) |
| `GET/POST/PUT/PATCH/DELETE` | `/api/posts` | პოსტების სრული CRUD |
| `POST` | `/api/ai/chat` | Gemini AI ჩატი (`gemini-2.5-flash`) |

## ლოკალური გაშვება

```powershell
npm install
Copy-Item .env.example .env
# შეავსეთ MONGO_URI, JWT_SECRET, GEMINI_API_KEY და CLIENT_URL
npm start
```

საჭირო გარემოს ცვლადები (`.env.example`):

```env
PORT=5000
MONGO_URI=
JWT_SECRET=
GEMINI_API_KEY=
CLIENT_URL=http://localhost:5173
```

სერვერი იმუშავებს მისამართზე: `http://localhost:5000`

> **უსაფრთხოება:** არასდროს ატვირთოთ `.env` ფაილი GitHub-ზე — ის დაიგნორებულია `.gitignore`-ით.

## დეპლოი Render.com-ზე (Web Service)

1. Render-ში აირჩიეთ **New → Web Service** და დაუკავშირეთ `Pruidzeluka/luka-portfolio-backend`.
2. მიუთითეთ პარამეტრები:
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. **Environment Variables** განყოფილებაში დაამატეთ:
   - `PORT` = `5000` (ან Render-ის default)
   - `MONGO_URI` = თქვენი MongoDB Atlas connection string
   - `JWT_SECRET` = ძლიერი საიდუმლო გასაღები
   - `GEMINI_API_KEY` = Google AI Studio-ს API გასაღები
   - `CLIENT_URL` = ფრონტენდის Render URL (მაგ. `https://<your-frontend-site>.onrender.com`)
4. დააჭირეთ **Create Web Service** და მიღებული API URL გამოიყენეთ ფრონტენდის `VITE_API_URL` ცვლადში (`/api` ბოლოსართით).
