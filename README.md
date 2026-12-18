# Turevel Teknik

Code ve Co-work işlerini tek yerden yöneten Windows masaüstü uygulaması. Claude, ChatGPT ve Gemini modelleri ile Turevel MCP gibi araçlar tek ekrandan bağlanır.

Proje planı: [Turevel Teknik — Proje planı](https://claude.ai/artifact/QoJMKUsL3tAFEvz3QdbFnx)

## Durum: Faz 0

- Electron + React + TypeScript iskeleti, Turevel panel teması
- Co-work ekranında Claude sohbeti (canlı akış, model seçimi, sohbet geçmişi)
- Bağlantılar ekranı: Anthropic API anahtarı ekleme, test etme, silme
- Veriler bilgisayarda yerel SQLite dosyasında (`%APPDATA%\turevel-teknik\turevel-teknik.db`)
- API anahtarı Windows DPAPI ile şifreli saklanır (Electron `safeStorage`)

## Kurulum dosyasını indirmek

Her `main` gönderiminde GitHub Actions Windows kurulum dosyasını üretir:
**Actions → Windows kurulum dosyası → son çalışma → Artifacts → Turevel-Teknik-Kurulum**.
Uygulama imzasız olduğu için Windows SmartScreen uyarı verebilir: "Ek bilgi → Yine de çalıştır".

## Geliştirme

Gereken: Node.js 22 veya üstü.

```bash
npm install
npm run dev        # geliştirme modunda açar
npm run typecheck  # tür denetimi
npm run dist:win   # Windows kurulum dosyası (dist/ klasörüne)
```

## Klasörler

| Klasör | İçerik |
| --- | --- |
| `src/main` | Ana süreç: pencere, yerel veritabanı, şifreli anahtarlar, Claude çağrıları |
| `src/preload` | Arayüze açılan güvenli köprü (`window.turevel`) |
| `src/renderer` | React arayüzü |
| `src/shared` | İki taraf için ortak türler ve model listesi |
