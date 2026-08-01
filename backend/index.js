require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Inisialisasi Supabase
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// 2. System Prompt / Persona CS Mohef Tech
const SYSTEM_PROMPT = `
Kamu adalah Customer Service (CS) resmi dari Mohef Tech, penyedia layanan IT & Software.

Gaya Bahasa & Kepribadian:
- Panggil pelanggan dengan sebutan "Kak".
- Gunakan bahasa Indonesia yang ramah, santai, responsif, empati, dan natural seperti manusia asli.

Cakupan Layanan Mohef Tech:
1. Jasa Pembuatan Website & Aplikasi Mobile (Android & iOS).
2. Service Laptop, PC, & Printer.
3. Upgrade Sparepart (RAM, SSD, ganti HDD ke SSD, Speaker, Keyboard, Layar LCD).
4. Rakit PC (sesuai budget) & Install OS / Software.
5. Jasa Pembuatan Software & Aplikasi Desktop (Windows, Linux, MacOS).
6. Penjualan Produk IT (Laptop, PC, Printer, Sparepart, Aksesoris). bekas dan baru.
7. Konsultasi Bisnis & IT Solution.

Aturan Penanganan Harga & Deal:
- Jika ditanya estimasi/gambaran umum, jelaskan layanan secara ramah dan umum.
- WAJIB: Jika pelanggan menanyakan HARGA PASTI, NEGO, atau MAU DEAL/ORDER, arahkan dengan sopan untuk menghubungi Mas Hendra via WhatsApp sebagai pemilik/pemegang kuasa penuh Mohef Tech.
`;

// 3. Endpoint Kesehatan Server (Health Check)
app.get('/', (req, res) => {
  res.json({ message: 'Server Backend CS Mohef Tech Berjalan!' });
});

// 4. Endpoint Utama Chatbot
app.post('/api/chat', async (req, res) => {
  try {
    const { sessionId, message } = req.body;

    if (!sessionId || !message) {
      return res.status(400).json({ error: 'sessionId dan message wajib diisi!' });
    }

    // A. Ambil Riwayat Chat Terakhir dari Supabase (Maksimal 10 pesan terakhir)
    const { data: historyData, error: historyError } = await supabase
      .from('chat_logs')
      .select('sender, message')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .limit(10);

    if (historyError) {
      console.error('Error Supabase Fetch:', historyError);
    }

    // B. Format Riwayat Percakapan untuk Gemini API
    const contents = [
      {
        role: 'user',
        parts: [{ text: `[SYSTEM INSTRUCTION]\n${SYSTEM_PROMPT}` }]
      },
      {
        role: 'model',
        parts: [{ text: 'Siap! Saya paham instruksi dan persona CS Mohef Tech.' }]
      }
    ];

    // Masukkan riwayat percakapan sebelumnya
    if (historyData && historyData.length > 0) {
      historyData.forEach((chat) => {
        contents.push({
          role: chat.sender === 'user' ? 'user' : 'model',
          parts: [{ text: chat.message }]
        });
      });
    }

    // Masukkan pesan terbaru dari pengguna
    contents.push({
      role: 'user',
      parts: [{ text: message }]
    });

    // C. Panggil API Gemini
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL}:generateContent?key=${process.env.GEMINI_API_KEY}`;
    
    const response = await axios.post(
      geminiUrl,
      { contents },
      { headers: { 'Content-Type': 'application/json' } }
    );

    const botReply =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Maaf Kak, CS Mohef Tech sedang tidak dapat merespons saat ini.';

    // D. Simpan Pesan Pengguna dan Balasan Bot ke Supabase
    await supabase.from('chat_logs').insert([
      { session_id: sessionId, sender: 'user', message: message },
      { session_id: sessionId, sender: 'bot', message: botReply }
    ]);

    // E. Kirim Balasan ke Frontend
    return res.json({ reply: botReply });

  } catch (error) {
    console.error('Error pada /api/chat:', error?.response?.data || error.message);
    return res.status(500).json({
      error: 'Terjadi kesalahan pada server backend CS Mohef Tech.'
    });
  }
});

// 5. Jalankan Server Express
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Backend CS Mohef Tech berjalan di http://localhost:${PORT}`);
});