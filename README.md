# 🔐 Auth Service

Microservice untuk menangani autentikasi dan otorisasi pengguna menggunakan JWT (JSON Web Token).

## 📋 Daftar Isi

- [Deskripsi](#deskripsi)
- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Struktur Folder](#struktur-folder)
- [Setup dan Instalasi](#setup-dan-instalasi)
- [Konfigurasi](#konfigurasi)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

## 📖 Deskripsi

Auth Service adalah microservice yang bertanggung jawab untuk:
- Autentikasi pengguna (login)
- Generate dan validasi JWT token
- Manajemen session pengguna
- User profile management

Service ini menggunakan Prisma ORM dengan MySQL database dan JWT untuk token-based authentication.

## ✨ Fitur

- ✅ User authentication dengan username/password
- ✅ JWT token generation dan validation
- ✅ Password hashing dengan bcrypt
- ✅ User role management (admin)
- ✅ Token verification endpoint
- ✅ User profile endpoint
- ✅ Health check endpoint
- ✅ Graceful shutdown
- ✅ CORS support

## 🛠️ Teknologi

### Core Dependencies
- **Express 4.18.2** - Web framework
- **Prisma 6.0.0** - ORM untuk database
- **MySQL** - Database (via Prisma)
- **bcryptjs 2.4.3** - Password hashing
- **jsonwebtoken 9.0.2** - JWT token handling
- **CORS 2.8.5** - Cross-Origin Resource Sharing
- **dotenv 16.3.1** - Environment variables

### Development Dependencies
- **nodemon 3.0.1** - Auto-restart pada development
- **Prisma CLI** - Database migration dan management

## 📁 Struktur Folder

```
.
├── config/
│   └── database.js          # Prisma client & database initialization
├── routes/
│   └── authRoutes.js        # Authentication routes
├── prisma/
│   └── schema.prisma        # Prisma schema definition
├── .env                     # Environment variables (gitignored)
├── env-example              # Environment variables template
├── .gitignore               # Git ignore rules
├── package.json             # Dependencies & scripts
├── package-lock.json        # Lock file
├── index.js                 # Entry point
└── README.md                # This file
```

## 🚀 Setup dan Instalasi

### Prerequisites

- Node.js >= 18.x
- npm atau yarn
- MySQL database server
- Akses ke database MySQL

### Langkah Instalasi

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd <repository-name>
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp env-example .env
   ```
   
   Edit file `.env` dengan konfigurasi database Anda:
   ```env
   PORT=3003
   DATABASE_URL="mysql://user:password@host:port/database_name"
   JWT_SECRET="your-secret-key-here"
   ```

4. **Generate Prisma Client**
   ```bash
   npm run prisma:generate
   ```

5. **Run database migrations**
   ```bash
   npm run prisma:migrate
   ```
   
   Atau jika database sudah ada, sync schema:
   ```bash
   npx prisma db push
   ```

6. **Jalankan service**
   ```bash
   # Development mode (dengan auto-reload)
   npm run dev
   
   # Production mode
   npm start
   ```

Service akan berjalan di `http://localhost:3003` (atau port yang di-set di `.env`)

## ⚙️ Konfigurasi

### Environment Variables

File `.env` harus berisi:

```env
# Server Port
PORT=3003

# Database Connection String (Prisma format)
DATABASE_URL="mysql://username:password@host:port/database_name"

# JWT Secret Key (gunakan string yang kuat dan random)
JWT_SECRET="your-very-secret-key-change-this-in-production"
```

### Database Connection String Format

```
mysql://[username]:[password]@[host]:[port]/[database_name]
```

Contoh:
```
DATABASE_URL="mysql://root:password123@localhost:3306/auth_db"
```

### JWT Secret

**PENTING**: Gunakan secret key yang kuat dan random untuk production. Jangan gunakan default secret key.

Generate secret key:
```bash
# Menggunakan Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## 🔌 API Endpoints

Base URL: `http://localhost:3003` (atau sesuai konfigurasi)

### Authentication Endpoints

#### POST `/api/auth/login`
Login user dan mendapatkan JWT token.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response Success (200):**
```json
{
  "success": true,
  "message": "Login berhasil",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "admin",
      "name": "Administrator",
      "role": "admin"
    }
  }
}
```

**Response Error (401):**
```json
{
  "success": false,
  "message": "Username atau password salah"
}
```

#### POST `/api/auth/logout`
Logout user (stateless, hanya untuk logging).

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logout berhasil",
  "data": {
    "user_id": 1,
    "username": "admin"
  }
}
```

#### GET `/api/auth/verify`
Verify JWT token dan mendapatkan user data.

**Headers:**
```
Authorization: Bearer <token>
```

**Response Success (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "admin",
    "name": "Administrator",
    "role": "admin"
  }
}
```

**Response Error (401):**
```json
{
  "success": false,
  "message": "Token tidak valid"
}
```

#### GET `/api/auth/profile`
Get current user profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response Success (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "username": "admin",
    "name": "Administrator",
    "role": "admin",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Health Check

#### GET `/health`
Check service health status.

**Response (200):**
```json
{
  "status": "OK",
  "service": "auth-service"
}
```

## 🗄️ Database Schema

### User Model

```prisma
model User {
  id        Int      @id @default(autoincrement())
  username  String   @unique @db.VarChar(50)
  password  String   @db.VarChar(255)
  name      String   @db.VarChar(100)
  role      UserRole @default(user)
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("users")
}

enum UserRole {
  admin
  user
}
```

### Default Admin User

Saat pertama kali inisialisasi database, akan dibuat default admin user:
- **Username**: `admin`
- **Password**: `admin123`
- **Role**: `admin`

**PENTING**: Ganti password default setelah pertama kali login!

## 🚢 Deployment

### Prerequisites untuk Production

1. **Database**: Setup MySQL database di production
2. **Environment Variables**: Set semua environment variables
3. **JWT Secret**: Gunakan secret key yang kuat
4. **CORS**: Konfigurasi CORS untuk mengizinkan origin frontend

### Environment Variables untuk Production

```env
PORT=3003
DATABASE_URL="mysql://user:password@production-host:3306/auth_db"
JWT_SECRET="production-secret-key-change-this"
```

### Build dan Run

```bash
# Install dependencies
npm install

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start service
npm start
```

## 🔒 Security

### Implemented Security Features

- ✅ Password hashing dengan bcrypt (10 rounds)
- ✅ JWT token dengan expiration (24 hours)
- ✅ CORS protection
- ✅ Input validation
- ✅ SQL injection protection (Prisma ORM)
- ✅ Environment variables untuk sensitive data

### Security Best Practices

1. **JWT Secret**: Gunakan secret key yang kuat dan random
2. **HTTPS**: Selalu gunakan HTTPS di production
3. **CORS**: Konfigurasi CORS untuk mengizinkan hanya origin yang diperlukan
4. **Password Policy**: Implement password policy di frontend
5. **Rate Limiting**: Pertimbangkan rate limiting untuk login endpoint
6. **Token Expiration**: Token expired setelah 24 jam (dapat disesuaikan)

## 🐛 Troubleshooting

### Issue: Cannot connect to database

**Solution:**
- Check database connection string di `.env`
- Verify database server berjalan
- Check network connectivity
- Verify username, password, dan database name benar

### Issue: Prisma Client not generated

**Solution:**
```bash
npm run prisma:generate
```

### Issue: Migration fails

**Solution:**
- Check database connection
- Verify schema.prisma syntax
- Jika database sudah ada, gunakan `npx prisma db push` instead

### Issue: JWT token invalid

**Solution:**
- Check JWT_SECRET di `.env` sama dengan saat generate token
- Verify token format: `Bearer <token>`
- Check token expiration

### Issue: CORS error

**Solution:**
- Check CORS configuration di `index.js`
- Verify frontend origin diizinkan
- Check preflight requests

### Issue: Port already in use

**Solution:**
- Change PORT di `.env`
- Atau stop service yang menggunakan port tersebut
- Check: `lsof -i :3003` (Linux/Mac) atau `netstat -ano | findstr :3003` (Windows)

## 📝 Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start development server dengan nodemon |
| `npm run prisma:generate` | Generate Prisma Client |
| `npm run prisma:migrate` | Run database migrations |
| `npm run prisma:studio` | Open Prisma Studio (database GUI) |

## 🧪 Testing

### Manual Testing dengan cURL

**Login:**
```bash
curl -X POST http://localhost:3003/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

**Verify Token:**
```bash
curl -X GET http://localhost:3003/api/auth/verify \
  -H "Authorization: Bearer <token>"
```

**Get Profile:**
```bash
curl -X GET http://localhost:3003/api/auth/profile \
  -H "Authorization: Bearer <token>"
```

## 📚 Related Documentation

- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Documentation](https://expressjs.com/)
- [JWT Documentation](https://jwt.io/)

