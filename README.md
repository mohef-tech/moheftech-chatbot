# Mohef Tech - AI Customer Service Chatbot

Aplikasi Chatbot Customer Service (CS) pintar berbasis AI untuk **Mohef Tech**. Aplikasi ini dirancang sebagai garda terdepan layanan informasi pelanggan $24/7$, memberikan jawaban cepat, ramah, serta otomatis menyimpan riwayat percakapan.

---

## 📱 Tampilan Aplikasi (Preview)

| iOS Emulator | Android Physical Device (Samsung) |
| :---: | :---: |
| ![iOS Preview](docs/images/ios-preview.png) | ![Android Preview](docs/images/android-preview.png) |

---

## 🛠️ Arsitektur & Tech Stack

Proyek ini dibangun menggunakan struktur **Monorepo** yang memisahkan antara *Backend* dan *Frontend*.

### **1. Frontend (Mobile App)**
* **Framework:** Flutter (Dart)
* **State Management:** Provider
* **Networking:** `http` package
* **Target Platforms:** iOS & Android

### **2. Backend (REST API)**
* **Runtime:** Node.js & Express.js
* **AI Engine:** Google Gemini API (`gemini-flash-latest`)
* **Database Client:** `@supabase/supabase-js`
* **Utilities:** `dotenv`, `cors`, `axios`

### **3. Database (Cloud)**
* **Platform:** Supabase (PostgreSQL)
* **Table:** `chat_logs` (Penyimpanan *session-based chat memory*)

---

## 🌟 Fitur Utama

- **Human-like AI Persona:** Berkomunikasi dengan gaya bahasa ramah (sapaan "Kak"), santai, dan empatik.
- **Auto Price/Deal Escalation:** Secara otomatis mengarahkan transaksi/deal ke pemilik (*Mas Hendra*) saat calon pelanggan menanyakan harga pasti.
- **Multi-Session Support:** Mengisolasi riwayat chat per perangkat secara independen menggunakan `sessionId`.
- **Auto-Scroll & Responsive UI:** Menggunakan `ScrollController` dan `SafeArea` untuk kenyamanan pengguna di berbagai ukuran layar.

---

Prasyarat:
Node.js (v18+)
Flutter SDK (v3.0+)
Akun Supabase & Google Gemini API Key