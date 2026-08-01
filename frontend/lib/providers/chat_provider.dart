import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import '../models/chat_message.dart';

class ChatProvider with ChangeNotifier {
  final List<ChatMessage> _messages = [];
  bool _isLoading = false;
  
  // Session ID unik untuk membedakan riwayat chat di Supabase
  final String _sessionId = "session_${DateTime.now().millisecondsSinceEpoch}";

  List<ChatMessage> get messages => _messages;
  bool get isLoading => _isLoading;

  // BASE URL Backend Node.js
  // Untuk iOS Emulator: http://127.0.0.1:3000
  // Untuk HP Samsung (Android fisik): Gunakan IP Laptop (contoh: http://192.168.x.x:3000)
  String _baseUrl = "http://192.168.1.153:3000";

  void setBaseUrl(String url) {
    _baseUrl = url;
    notifyListeners();
  }

  Future<void> sendMessage(String text) async {
    if (text.trim().isEmpty) return;

    // 1. Tambah pesan user ke list & pemicu render UI
    _messages.add(ChatMessage(text: text, isUser: true));
    _isLoading = true;
    notifyListeners();

    try {
      // 2. Kirim request ke Backend Express.js
      final response = await http.post(
        Uri.parse("$_baseUrl/api/chat"),
        headers: {"Content-Type": "application/json"},
        body: jsonEncode({
          "sessionId": _sessionId,
          "message": text,
        }),
      );

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final reply = data['reply'] ?? "Maaf Kak, tidak ada respon.";
        
        // 3. Tambah balasan bot ke list
        _messages.add(ChatMessage(text: reply, isUser: false));
      } else {
        _messages.add(ChatMessage(
          text: "Terjadi kesalahan pada server (${response.statusCode}).",
          isUser: false,
        ));
      }
    } catch (e) {
      _messages.add(ChatMessage(
        text: "Gagal terhubung ke server backend. Pastikan server Node.js berjalan dan IP sesuai.",
        isUser: false,
      ));
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}