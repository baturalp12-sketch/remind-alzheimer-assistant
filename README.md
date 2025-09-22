# ReMIND - AI-Powered Alzheimer's Assistant

ReMIND, Alzheimer hastaları ve bakım verenler için geliştirilmiş yapay zeka destekli kişiselleştirilmiş asistan uygulamasıdır.

## 🧠 Özellikler

### Hastalar İçin
- **Sesli Etkileşim**: Doğal konuşma ile AI asistan
- **Gerçek Zamanlı Bağlam**: Tarih, saat, konum bilgisi
- **Kişiselleştirilmiş Yanıtlar**: Hasta adıyla hitap eden empati dolu cevaplar
- **Sabah Mesajları**: Özelleştirilmiş günlük hatırlatmalar
- **Acil İletişim**: Tek dokunuşla acil kişi arama

### Bakım Verenler İçin
- **Kapsamlı Kurulum**: Hasta bilgileri, acil kişiler, SSS yönetimi
- **Güvenli Kimlik Doğrulama**: Emergent OAuth entegrasyonu
- **Çok Dilli Destek**: Türkçe ve İngilizce tam lokalizasyon
- **Ayarlar Yönetimi**: Hasta bilgilerini güncelleme
- **7 Gün Oturum**: Sürekli erişim

## 🚀 Teknoloji Yığını

### Frontend
- **React 19**: Modern web framework
- **Tailwind CSS**: Responsive tasarım
- **Web Speech API**: Ses tanıma ve sentezi
- **PWA**: Service worker ve manifest

### Backend
- **FastAPI**: Python web API framework
- **OpenAI GPT-4**: Konuşma AI'sı
- **MongoDB**: Veri depolama
- **Emergent Auth**: Güvenli kimlik doğrulama

## 📱 Kurulum

### Geliştirme Ortamı
```bash
# Frontend
cd frontend
yarn install
yarn start

# Backend
cd backend
pip install -r requirements.txt
python server.py
```

### Vercel Deployment
```bash
# Build için
cd frontend
yarn build

# Vercel CLI ile deploy
vercel --prod
```

## 🏥 Sağlık Uygulaması Özellikleri

- **Alzheimer Odaklı Tasarım**: Büyük butonlar, basit navigasyon
- **Güvenlik ve Gizlilik**: HIPAA bilinçli, GDPR uyumlu
- **Çok Dilli Destek**: Türkçe/İngilizce tam lokalizasyon
- **Acil Durum Sistemi**: Tek dokunuş arama sistemi

---

**ReMIND ile Alzheimer hastalarının yaşam kalitesini artırıyoruz. 💙**