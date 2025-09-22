import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8001';

// Language translations - Complete Turkish localization
const translations = {
  en: {
    // Auth & Setup
    loginTitle: "Welcome to ReMIND",
    loginSubtitle: "AI-powered assistant for Alzheimer patients and caregivers",
    loginButton: "Login with Emergent",
    logout: "Logout",
    languageSelection: "Choose Your Language",
    english: "English",
    turkish: "Turkish",
    continue: "Continue",
    caregiverSetup: "Caregiver Setup",
    setupComplete: "Setup Complete",
    startAssistant: "Start Assistant",
    
    // Form Fields
    caregiverName: "Caregiver Name",
    caregiverPhone: "Caregiver Phone",
    caregiverEmail: "Caregiver Email",
    patientName: "Patient Name",
    patientAge: "Patient Age",
    patientTraits: "Patient Traits (personality, preferences)",
    wakeTime: "Wake Time (HH:MM)",
    homeLocation: "Home Location",
    morningMessage: "Personalized Morning Message",
    morningReminders: "Morning Reminders",
    emergencyContacts: "Emergency Contacts",
    faqs: "Frequently Asked Questions",
    
    // Actions
    addContact: "Add Emergency Contact",
    addReminder: "Add Reminder",
    addFAQ: "Add FAQ",
    contactName: "Contact Name",
    contactPhone: "Contact Phone",
    contactRelationship: "Relationship",
    question: "Question",
    answer: "Answer",
    reminderText: "Reminder",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    cancel: "Cancel",
    call: "Call",
    
    // Interface
    goodMorning: "Good Morning",
    tapToStart: "Tap to start conversation",
    listening: "Listening...",
    speaking: "Speaking...",
    tapToSpeak: "Tap to speak",
    emergencyCall: "Emergency Call",
    settings: "Settings",
    reminders: "Reminders",
    backToMain: "Back to Main",
    loading: "Loading...",
    error: "Error occurred",
    retry: "Retry",
    
    // Permissions
    microphoneAccess: "Microphone access required for voice interaction",
    allowMicrophone: "Allow Microphone",
    locationAccess: "Location access needed for better assistance",
    allowLocation: "Allow Location",
    
    // Messages
    wakeUpMessage: "Wake Up Message",
    morningMessageFor: "Morning message for",
    currentLocation: "Current Location",
    currentTime: "Current Time",
    today: "Today",
    
    // Emergency
    emergencyContacted: "Emergency contact has been contacted",
    selectContact: "Select Emergency Contact",
    calling: "Calling...",
    
    // PWA Messages
    installApp: "Install ReMIND App",
    updateAvailable: "App update available",
    offline: "You are offline",
    online: "You are back online"
  },
  tr: {
    // Auth & Setup
    loginTitle: "ReMIND'e Hoş Geldiniz",
    loginSubtitle: "Alzheimer hastaları ve bakım verenleri için AI destekli asistan",
    loginButton: "Emergent ile Giriş Yap",
    logout: "Çıkış Yap",
    languageSelection: "Dilinizi Seçin",
    english: "İngilizce",
    turkish: "Türkçe",
    continue: "Devam Et",
    caregiverSetup: "Bakım Veren Kurulumu",
    setupComplete: "Kurulum Tamamlandı",
    startAssistant: "Asistanı Başlat",
    
    // Form Fields
    caregiverName: "Bakım Veren Adı",
    caregiverPhone: "Bakım Veren Telefonu",
    caregiverEmail: "Bakım Veren E-posta",
    patientName: "Hasta Adı",
    patientAge: "Hasta Yaşı",
    patientTraits: "Hasta Özellikleri (kişilik, tercihler)",
    wakeTime: "Uyanma Saati (SS:DD)",
    homeLocation: "Ev Adresi",
    morningMessage: "Kişiselleştirilmiş Sabah Mesajı",
    morningReminders: "Sabah Hatırlatmaları",
    emergencyContacts: "Acil Durum Kişileri",
    faqs: "Sık Sorulan Sorular",
    
    // Actions
    addContact: "Acil Kişi Ekle",
    addReminder: "Hatırlatma Ekle",
    addFAQ: "SSS Ekle",
    contactName: "Kişi Adı",
    contactPhone: "Kişi Telefonu",
    contactRelationship: "İlişki",
    question: "Soru",
    answer: "Cevap",
    reminderText: "Hatırlatma",
    save: "Kaydet",
    delete: "Sil",
    edit: "Düzenle",
    cancel: "İptal",
    call: "Ara",
    
    // Interface
    goodMorning: "Günaydın",
    tapToStart: "Konuşmaya başlamak için dokunun",
    listening: "Dinleniyor...",
    speaking: "Konuşuyor...",
    tapToSpeak: "Konuşmak için dokunun",
    emergencyCall: "Acil Arama",
    settings: "Ayarlar",
    reminders: "Hatırlatmalar",
    backToMain: "Ana Ekrana Dön",
    loading: "Yükleniyor...",
    error: "Hata oluştu",
    retry: "Tekrar Dene",
    
    // Permissions
    microphoneAccess: "Sesli etkileşim için mikrofon erişimi gerekli",
    allowMicrophone: "Mikrofonu Aç",
    locationAccess: "Daha iyi yardım için konum erişimi gerekli",
    allowLocation: "Konumu Aç",
    
    // Messages
    wakeUpMessage: "Uyanma Mesajı",
    morningMessageFor: "Sabah mesajı için",
    currentLocation: "Mevcut Konum",
    currentTime: "Şu Anki Saat",
    today: "Bugün",
    
    // Emergency
    emergencyContacted: "Acil durum kişisi ile iletişime geçildi",
    selectContact: "Acil Durum Kişisini Seçin",
    calling: "Aranıyor...",
    
    // PWA Messages
    installApp: "ReMIND Uygulamasını Yükle",
    updateAvailable: "Uygulama güncellemesi mevcut",
    offline: "Çevrimdışısınız",
    online: "Tekrar çevrimiçisiniz"
  }
};

function App() {
  // State management
  const [currentScreen, setCurrentScreen] = useState('login');
  const [language, setLanguage] = useState('en');
  const [user, setUser] = useState(null);
  const [sessionToken, setSessionToken] = useState(null);
  const [patientId, setPatientId] = useState(null);
  const [patients, setPatients] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [wakeMessage, setWakeMessage] = useState('');
  const [morningMessage, setMorningMessage] = useState('');
  const [reminders, setReminders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [microphonePermission, setMicrophonePermission] = useState(false);
  const [patientData, setPatientData] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showEmergencyContacts, setShowEmergencyContacts] = useState(false);
  
  // Date/Time/Location State
  const [currentDateTime, setCurrentDateTime] = useState({
    date: '',
    time: '',
    dayOfWeek: '',
    timezone: ''
  });
  const [userLocation, setUserLocation] = useState({
    latitude: null,
    longitude: null,
    address: '',
    city: '',
    country: ''
  });
  const [locationPermission, setLocationPermission] = useState(false);
  
  // Setup form state
  const [setupData, setSetupData] = useState({
    caregiver_name: '',
    caregiver_phone: '',
    caregiver_email: '',
    patient_name: '',
    patient_age: '',
    patient_traits: '',
    wake_time: '08:00',
    home_location: '',
    morning_message: '',
    morning_reminders: [],
    emergency_contacts: [],
    faqs: []
  });

  const recognitionRef = useRef(null);
  const synthRef = useRef(null);

  const t = (key) => translations[language][key] || key;

  // Check authentication on app load
  useEffect(() => {
    const storedToken = localStorage.getItem('remind_session_token');
    const storedUser = localStorage.getItem('remind_user');
    const storedLanguage = localStorage.getItem('remind_language');
    
    if (storedLanguage) {
      setLanguage(storedLanguage);
    }
    
    if (storedToken && storedUser) {
      setSessionToken(storedToken);
      setUser(JSON.parse(storedUser));
      loadUserPatients(storedToken);
      
      const storedPatientId = localStorage.getItem('remind_patient_id');
      if (storedPatientId) {
        setPatientId(storedPatientId);
        setCurrentScreen('assistant');
        loadPatientData(storedPatientId, storedToken);
      } else {
        setCurrentScreen('language');
      }
    }
  }, []);

  // PWA Registration
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
          .then((registration) => {
            console.log('SW registered: ', registration);
          })
          .catch((registrationError) => {
            console.log('SW registration failed: ', registrationError);
          });
      });
    }
  }, []);

  // Online/Offline detection
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showNotification(t('online'));
    };
    
    const handleOffline = () => {
      setIsOnline(false);
      showNotification(t('offline'));
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [language]);

  // Show notification
  const showNotification = (message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('ReMIND', {
        body: message,
        icon: '/icon-192x192.png'
      });
    }
  };

  // Initialize speech recognition and synthesis
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      recognitionRef.current = new window.webkitSpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = language === 'tr' ? 'tr-TR' : 'en-US';
      
      recognitionRef.current.onresult = (event) => {
        const result = event.results[event.results.length - 1];
        if (result.isFinal) {
          setTranscript(result[0].transcript);
          handleConversation(result[0].transcript);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }

    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }
  }, [language]);

  // Update current date and time
  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();
      const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      };
      
      setCurrentDateTime({
        date: now.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', options),
        time: now.toLocaleTimeString(language === 'tr' ? 'tr-TR' : 'en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: language === 'en'
        }),
        dayOfWeek: now.toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long' }),
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
      });
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 60000);
    return () => clearInterval(interval);
  }, [language]);

  // Request location permission and get current location
  const requestLocationPermission = async () => {
    try {
      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000
        });
      });

      setUserLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        address: '',
        city: '',
        country: ''
      });
      setLocationPermission(true);

      // Get address from coordinates (simplified)
      try {
        const response = await fetch(
          `https://api.opencagedata.com/geocode/v1/json?q=${position.coords.latitude}+${position.coords.longitude}&key=demo&limit=1`
        );
        if (response.ok) {
          const data = await response.json();
          if (data.results && data.results.length > 0) {
            const result = data.results[0];
            setUserLocation(prev => ({
              ...prev,
              city: result.components.city || result.components.town || '',
              country: result.components.country || '',
              address: result.formatted || ''
            }));
          }
        }
      } catch (geocodeError) {
        console.log('Geocoding failed, using coordinates only');
      }

    } catch (error) {
      console.error('Location permission denied:', error);
      setError(t('locationAccess'));
    }
  };

  // Initialize location on app start
  useEffect(() => {
    if (currentScreen === 'assistant' || currentScreen === 'wake-up') {
      requestLocationPermission();
    }
  }, [currentScreen]);

  // Request microphone permission
  const requestMicrophonePermission = async () => {
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true });
      setMicrophonePermission(true);
    } catch (error) {
      console.error('Microphone permission denied:', error);
      setError(t('microphoneAccess'));
    }
  };

  // Authentication functions
  const handleLogin = () => {
    const redirectUrl = encodeURIComponent(window.location.origin + '/profile');
    window.location.href = `https://auth.emergentagent.com/?redirect=${redirectUrl}`;
  };

  // Handle OAuth callback
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.hash.substring(1));
    const sessionId = urlParams.get('session_id');
    
    if (sessionId && !sessionToken) {
      authenticateUser(sessionId);
    }
  }, [sessionToken]);

  const authenticateUser = async (sessionId) => {
    try {
      setIsLoading(true);
      const response = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ session_id: sessionId }),
      });

      if (response.ok) {
        const data = await response.json();
        setSessionToken(data.session_token);
        setUser(data.user);
        
        // Store in localStorage
        localStorage.setItem('remind_session_token', data.session_token);
        localStorage.setItem('remind_user', JSON.stringify(data.user));
        
        // Load user's patients
        await loadUserPatients(data.session_token);
        
        // Clear URL hash
        window.history.replaceState({}, document.title, window.location.pathname);
      } else {
        setError(t('error'));
      }
    } catch (error) {
      setError(t('error'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (sessionToken) {
        await fetch(`${BACKEND_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${sessionToken}`,
          },
        });
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
    
    // Clear localStorage
    localStorage.removeItem('remind_session_token');
    localStorage.removeItem('remind_user');
    localStorage.removeItem('remind_patient_id');
    
    // Reset state
    setSessionToken(null);
    setUser(null);
    setPatientId(null);
    setPatients([]);
    setCurrentScreen('login');
  };

  // Load user's patients
  const loadUserPatients = async (token) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/patients`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setPatients(data.patients);
        
        if (data.patients.length > 0) {
          // If user has patients, go to language selection
          setCurrentScreen('language');
        } else {
          // If no patients, go to setup
          setCurrentScreen('language');
        }
      }
    } catch (error) {
      console.error('Error loading patients:', error);
    }
  };

  // Load patient data
  const loadPatientData = async (patientId, token = sessionToken) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/patient/${patientId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setPatientData(data);
        setLanguage(data.language);
        localStorage.setItem('remind_language', data.language);
        loadWakeMessage(patientId, token);
      }
    } catch (error) {
      console.error('Error loading patient data:', error);
    }
  };

  // Load wake message
  const loadWakeMessage = async (patientId, token = sessionToken) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/wake-message/${patientId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setWakeMessage(data.wake_message);
        setMorningMessage(data.morning_message);
        setReminders(data.morning_reminders);
      }
    } catch (error) {
      console.error('Error loading wake message:', error);
    }
  };

  // Handle caregiver setup
  const handleSetup = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch(`${BACKEND_URL}/api/setup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          ...setupData,
          language: language
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPatientId(data.patient_id);
        localStorage.setItem('remind_patient_id', data.patient_id);
        setCurrentScreen('setup-complete');
        loadWakeMessage(data.patient_id);
        loadUserPatients(sessionToken); // Refresh patient list
      } else {
        setError(t('error'));
      }
    } catch (error) {
      setError(t('error'));
    } finally {
      setIsLoading(false);
    }
  };

  // Handle conversation with AI - Enhanced for iOS speech
  const handleConversation = async (message) => {
    if (!patientId || !sessionToken) return;
    
    setIsLoading(true);
    
    try {
      const contextualMessage = {
        message: message,
        language: language,
        patient_id: patientId,
        current_context: {
          date: currentDateTime.date,
          time: currentDateTime.time,
          day_of_week: currentDateTime.dayOfWeek,
          timezone: currentDateTime.timezone,
          location: userLocation.address || (userLocation.city ? `${userLocation.city}, ${userLocation.country}` : ''),
          coordinates: userLocation.latitude ? `${userLocation.latitude}, ${userLocation.longitude}` : null
        }
      };

      const response = await fetch(`${BACKEND_URL}/api/conversation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`,
        },
        body: JSON.stringify(contextualMessage),
      });

      if (response.ok) {
        const data = await response.json();
        setAiResponse(data.response);
        
        // Automatically speak after processing (iOS-compatible)
        setTimeout(() => {
          speak(data.response);
        }, 500); // Small delay for better UX
        
      } else {
        if (response.status === 401) {
          handleLogout();
        } else {
          setError(t('error'));
        }
      }
    } catch (error) {
      setError(t('error'));
    } finally {
      setIsLoading(false);
    }
  };

  // Smart conversation button - handles complete flow
  const handleSmartConversation = () => {
    if (!microphonePermission) {
      requestMicrophonePermission();
      return;
    }
    
    if (isListening) {
      // Stop listening and process
      stopListening();
    } else if (isSpeaking) {
      // Stop speaking if currently speaking
      if (synthRef.current) {
        synthRef.current.cancel();
        setIsSpeaking(false);
      }
    } else {
      // Start the conversation cycle
      startListening();
    }
  };

  // Enhanced start listening for smooth flow
  const startListening = () => {
    if (recognitionRef.current) {
      setIsListening(true);
      setTranscript('');
      setAiResponse(''); // Clear previous response
      recognitionRef.current.lang = language === 'tr' ? 'tr-TR' : 'en-US';
      recognitionRef.current.start();
    }
  };

  // Stop listening
  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  // Speak text
  const speak = (text) => {
    if (synthRef.current) {
      synthRef.current.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'tr' ? 'tr-TR' : 'en-US';
      utterance.rate = 0.8;
      utterance.pitch = 1;
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      
      synthRef.current.speak(utterance);
    }
  };

  // Handle voice command for settings
  useEffect(() => {
    if (transcript.toLowerCase().includes('remind open the settings menu now') || 
        transcript.toLowerCase().includes('remind ayarlar menüsünü aç')) {
      setShowSettings(true);
      setCurrentScreen('settings');
      setTranscript('');
    }
  }, [transcript]);

  // Make phone call (click-to-call)
  const makePhoneCall = (phoneNumber) => {
    if (phoneNumber) {
      window.open(`tel:${phoneNumber}`, '_self');
    }
  };

  // Handle emergency call
  const handleEmergencyCall = () => {
    if (patientData && patientData.emergency_contacts && patientData.emergency_contacts.length > 0) {
      setShowEmergencyContacts(true);
    } else {
      alert(t('emergencyContacted'));
    }
  };

  // Add helper functions for setup data
  const addEmergencyContact = () => {
    setSetupData({
      ...setupData,
      emergency_contacts: [...setupData.emergency_contacts, { name: '', phone: '', relationship: '' }]
    });
  };

  const addReminder = () => {
    setSetupData({
      ...setupData,
      morning_reminders: [...setupData.morning_reminders, '']
    });
  };

  const addFAQ = () => {
    setSetupData({
      ...setupData,
      faqs: [...setupData.faqs, { question: '', answer: '' }]
    });
  };

  const updateEmergencyContact = (index, field, value) => {
    const contacts = [...setupData.emergency_contacts];
    contacts[index][field] = value;
    setSetupData({ ...setupData, emergency_contacts: contacts });
  };

  const updateReminder = (index, value) => {
    const reminders = [...setupData.morning_reminders];
    reminders[index] = value;
    setSetupData({ ...setupData, morning_reminders: reminders });
  };

  const updateFAQ = (index, field, value) => {
    const faqs = [...setupData.faqs];
    faqs[index][field] = value;
    setSetupData({ ...setupData, faqs: faqs });
  };

  const deleteEmergencyContact = (index) => {
    const contacts = setupData.emergency_contacts.filter((_, i) => i !== index);
    setSetupData({ ...setupData, emergency_contacts: contacts });
  };

  const deleteReminder = (index) => {
    const reminders = setupData.morning_reminders.filter((_, i) => i !== index);
    setSetupData({ ...setupData, morning_reminders: reminders });
  };

  const deleteFAQ = (index) => {
    const faqs = setupData.faqs.filter((_, i) => i !== index);
    setSetupData({ ...setupData, faqs: faqs });
  };

  // Login Screen
  if (currentScreen === 'login') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-6">🧠</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            {t('loginTitle')}
          </h1>
          <p className="text-gray-600 mb-8">
            {t('loginSubtitle')}
          </p>
          
          <button
            onClick={handleLogin}
            disabled={isLoading}
            className={`w-full py-3 px-6 rounded-xl font-medium transition-colors ${
              isLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            {isLoading ? t('loading') : t('loginButton')}
          </button>
          
          {error && (
            <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Language Selection Screen
  if (currentScreen === 'language') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              {t('languageSelection')}
            </h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              {t('logout')}
            </button>
          </div>
          
          <div className="space-y-4">
            <button
              onClick={() => {
                setLanguage('en');
                localStorage.setItem('remind_language', 'en');
              }}
              className={`w-full py-4 px-6 rounded-xl text-lg font-medium transition-all ${
                language === 'en'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🇺🇸 English
            </button>
            
            <button
              onClick={() => {
                setLanguage('tr');
                localStorage.setItem('remind_language', 'tr');
              }}
              className={`w-full py-4 px-6 rounded-xl text-lg font-medium transition-all ${
                language === 'tr'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              🇹🇷 Türkçe
            </button>
          </div>
          
          <button
            onClick={() => {
              if (patients.length > 0) {
                const firstPatient = patients[0];
                setPatientId(firstPatient.id);
                localStorage.setItem('remind_patient_id', firstPatient.id);
                setCurrentScreen('assistant');
                loadPatientData(firstPatient.id);
              } else {
                setCurrentScreen('setup');
              }
            }}
            className="w-full mt-6 py-3 px-6 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
          >
            {t('continue')}
          </button>
        </div>
      </div>
    );
  }

  // Setup Screen (without demo data for production)
  if (currentScreen === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              {t('caregiverSetup')}
            </h1>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              {t('logout')}
            </button>
          </div>
          
          <div className="space-y-6">
            {/* Caregiver Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('caregiverName')}
                </label>
                <input
                  type="text"
                  value={setupData.caregiver_name || (user ? user.name : '')}
                  onChange={(e) => setSetupData({...setupData, caregiver_name: e.target.value})}
                  className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                  style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('caregiverPhone')}
                </label>
                <input
                  type="tel"
                  value={setupData.caregiver_phone}
                  onChange={(e) => setSetupData({...setupData, caregiver_phone: e.target.value})}
                  className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                  style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('caregiverEmail')}
              </label>
              <input
                type="email"
                value={setupData.caregiver_email || (user ? user.email : '')}
                onChange={(e) => setSetupData({...setupData, caregiver_email: e.target.value})}
                className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
              />
            </div>

            {/* Patient Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('patientName')}
                </label>
                <input
                  type="text"
                  value={setupData.patient_name}
                  onChange={(e) => setSetupData({...setupData, patient_name: e.target.value})}
                  className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                  style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('patientAge')}
                </label>
                <input
                  type="number"
                  value={setupData.patient_age}
                  onChange={(e) => setSetupData({...setupData, patient_age: parseInt(e.target.value)})}
                  className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                  style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('patientTraits')}
              </label>
              <textarea
                value={setupData.patient_traits}
                onChange={(e) => setSetupData({...setupData, patient_traits: e.target.value})}
                rows={3}
                className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('wakeTime')}
                </label>
                <input
                  type="time"
                  value={setupData.wake_time}
                  onChange={(e) => setSetupData({...setupData, wake_time: e.target.value})}
                  className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                  style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {t('homeLocation')}
                </label>
                <input
                  type="text"
                  value={setupData.home_location}
                  onChange={(e) => setSetupData({...setupData, home_location: e.target.value})}
                  className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                  style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('morningMessage')}
              </label>
              <textarea
                value={setupData.morning_message}
                onChange={(e) => setSetupData({...setupData, morning_message: e.target.value})}
                rows={3}
                className="w-full px-4 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
              />
            </div>

            {/* Emergency Contacts */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  {t('emergencyContacts')}
                </label>
                <button
                  onClick={addEmergencyContact}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {t('addContact')}
                </button>
              </div>
              
              {setupData.emergency_contacts.map((contact, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2">
                  <input
                    type="text"
                    placeholder={t('contactName')}
                    value={contact.name}
                    onChange={(e) => updateEmergencyContact(index, 'name', e.target.value)}
                    className="px-3 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                    style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                  />
                  <input
                    type="tel"
                    placeholder={t('contactPhone')}
                    value={contact.phone}
                    onChange={(e) => updateEmergencyContact(index, 'phone', e.target.value)}
                    className="px-3 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                    style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                  />
                  <input
                    type="text"
                    placeholder={t('contactRelationship')}
                    value={contact.relationship}
                    onChange={(e) => updateEmergencyContact(index, 'relationship', e.target.value)}
                    className="px-3 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                    style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                  />
                  <button
                    onClick={() => deleteEmergencyContact(index)}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    {t('delete')}
                  </button>
                </div>
              ))}
            </div>

            {/* Morning Reminders */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  {t('morningReminders')}
                </label>
                <button
                  onClick={addReminder}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {t('addReminder')}
                </button>
              </div>
              
              {setupData.morning_reminders.map((reminder, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    placeholder={t('reminderText')}
                    value={reminder}
                    onChange={(e) => updateReminder(index, e.target.value)}
                    className="flex-1 px-3 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                    style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                  />
                  <button
                    onClick={() => deleteReminder(index)}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    {t('delete')}
                  </button>
                </div>
              ))}
            </div>

            {/* FAQs */}
            <div>
              <div className="flex justify-between items-center mb-4">
                <label className="block text-sm font-medium text-gray-700">
                  {t('faqs')}
                </label>
                <button
                  onClick={addFAQ}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {t('addFAQ')}
                </button>
              </div>
              
              {setupData.faqs.map((faq, index) => (
                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                  <input
                    type="text"
                    placeholder={t('question')}
                    value={faq.question}
                    onChange={(e) => updateFAQ(index, 'question', e.target.value)}
                    className="px-3 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                    style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                  />
                  <input
                    type="text"
                    placeholder={t('answer')}
                    value={faq.answer}
                    onChange={(e) => updateFAQ(index, 'answer', e.target.value)}
                    className="px-3 py-2 bg-white text-gray-900 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 placeholder-gray-500"
                    style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                  />
                  <button
                    onClick={() => deleteFAQ(index)}
                    className="px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    {t('delete')}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}

          <button
            onClick={handleSetup}
            disabled={isLoading}
            className={`w-full mt-6 py-3 px-6 rounded-xl font-medium transition-colors ${
              isLoading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-green-600 hover:bg-green-700 text-white'
            }`}
          >
            {isLoading ? t('loading') : t('setupComplete')}
          </button>
        </div>
      </div>
    );
  }

  // Setup Complete Screen
  if (currentScreen === 'setup-complete') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-6">✅</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-4">
            {t('setupComplete')}
          </h1>
          <p className="text-gray-600 mb-8">
            {t('morningMessageFor')} {setupData.patient_name}
          </p>
          <button
            onClick={() => setCurrentScreen('wake-up')}
            className="w-full py-3 px-6 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            {t('startAssistant')}
          </button>
        </div>
      </div>
    );
  }

  // Wake-up Screen
  if (currentScreen === 'wake-up') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-6">☀️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            {t('goodMorning')}
          </h1>
          
          <div className="bg-blue-50 p-6 rounded-xl mb-6">
            <p className="text-lg text-gray-700 leading-relaxed">
              {wakeMessage}
            </p>
          </div>
          
          {morningMessage && (
            <div className="bg-green-50 p-4 rounded-xl mb-6">
              <p className="text-gray-700">{morningMessage}</p>
            </div>
          )}
          
          <button
            onClick={() => {
              setCurrentScreen('assistant');
              speak(wakeMessage);
            }}
            className="w-full py-4 px-6 bg-blue-600 text-white rounded-xl text-lg font-medium hover:bg-blue-700 transition-colors"
          >
            {t('tapToStart')}
          </button>
        </div>
      </div>
    );
  }

  // Emergency Contacts Modal
  if (showEmergencyContacts) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full">
          <h1 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            {t('selectContact')}
          </h1>
          
          <div className="space-y-4">
            {patientData.emergency_contacts.map((contact, index) => (
              <button
                key={index}
                onClick={() => {
                  makePhoneCall(contact.phone);
                  setShowEmergencyContacts(false);
                }}
                className="w-full p-6 bg-red-100 border-3 border-red-400 rounded-xl hover:bg-red-200 transition-colors text-left shadow-lg"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-bold text-xl text-gray-900 mb-1">{contact.name}</div>
                    <div className="text-gray-800 text-lg font-medium mb-1">{contact.relationship}</div>
                    <div className="text-gray-800 text-lg font-medium">{contact.phone}</div>
                  </div>
                  <div className="text-4xl">📞</div>
                </div>
              </button>
            ))}
          </div>
          
          <button
            onClick={() => setShowEmergencyContacts(false)}
            className="w-full mt-8 py-4 px-6 bg-gray-700 text-white rounded-xl font-bold text-lg hover:bg-gray-800 transition-colors shadow-lg"
          >
            {t('cancel')}
          </button>
        </div>
      </div>
    );
  }

  // Settings Screen
  if (currentScreen === 'settings' || showSettings) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-100 p-4">
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">
              {t('settings')}
            </h1>
            <button
              onClick={() => {
                setShowSettings(false);
                setCurrentScreen('assistant');
              }}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              {t('backToMain')}
            </button>
          </div>
          
          {patientData && (
            <div className="space-y-6">
              {/* Patient Info Display & Edit */}
              <div className="bg-blue-100 border-2 border-blue-300 p-6 rounded-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{t('patientName')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-lg font-bold text-gray-900 mb-2">
                      {t('patientName')}
                    </label>
                    <input
                      type="text"
                      value={patientData.name || ''}
                      onChange={(e) => setPatientData({...patientData, name: e.target.value})}
                      className="w-full px-4 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                      style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-gray-900 mb-2">
                      {t('patientAge')}
                    </label>
                    <input
                      type="number"
                      value={patientData.age || ''}
                      onChange={(e) => setPatientData({...patientData, age: parseInt(e.target.value)})}
                      className="w-full px-4 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                      style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                    />
                  </div>
                </div>
                
                <div className="mt-4">
                  <label className="block text-lg font-bold text-gray-900 mb-2">
                    {t('patientTraits')}
                  </label>
                  <textarea
                    value={patientData.traits || ''}
                    onChange={(e) => setPatientData({...patientData, traits: e.target.value})}
                    rows={3}
                    className="w-full px-4 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                    style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                  />
                </div>
              </div>

              {/* Wake Time & Location */}
              <div className="bg-green-100 border-2 border-green-300 p-6 rounded-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{t('wakeTime')} & {t('homeLocation')}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-lg font-bold text-gray-900 mb-2">
                      {t('wakeTime')}
                    </label>
                    <input
                      type="time"
                      value={patientData.wake_time || '08:00'}
                      onChange={(e) => setPatientData({...patientData, wake_time: e.target.value})}
                      className="w-full px-4 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                      style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                    />
                  </div>
                  <div>
                    <label className="block text-lg font-bold text-gray-900 mb-2">
                      {t('homeLocation')}
                    </label>
                    <input
                      type="text"
                      value={patientData.home_location || ''}
                      onChange={(e) => setPatientData({...patientData, home_location: e.target.value})}
                      className="w-full px-4 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                      style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                    />
                  </div>
                </div>
              </div>

              {/* Morning Message */}
              <div className="bg-yellow-100 border-2 border-yellow-300 p-6 rounded-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{t('morningMessage')}</h3>
                <textarea
                  value={patientData.morning_message || ''}
                  onChange={(e) => setPatientData({...patientData, morning_message: e.target.value})}
                  rows={3}
                  className="w-full px-4 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                  style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                />
              </div>

              {/* Emergency Contacts */}
              <div className="bg-red-100 border-2 border-red-300 p-6 rounded-xl">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{t('emergencyContacts')}</h3>
                {patientData.emergency_contacts && patientData.emergency_contacts.map((contact, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                    <input
                      type="text"
                      placeholder={t('contactName')}
                      value={contact.name}
                      onChange={(e) => {
                        const contacts = [...patientData.emergency_contacts];
                        contacts[index].name = e.target.value;
                        setPatientData({...patientData, emergency_contacts: contacts});
                      }}
                      className="px-3 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                      style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                    />
                    <input
                      type="tel"
                      placeholder={t('contactPhone')}
                      value={contact.phone}
                      onChange={(e) => {
                        const contacts = [...patientData.emergency_contacts];
                        contacts[index].phone = e.target.value;
                        setPatientData({...patientData, emergency_contacts: contacts});
                      }}
                      className="px-3 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                      style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                    />
                    <input
                      type="text"
                      placeholder={t('contactRelationship')}
                      value={contact.relationship}
                      onChange={(e) => {
                        const contacts = [...patientData.emergency_contacts];
                        contacts[index].relationship = e.target.value;
                        setPatientData({...patientData, emergency_contacts: contacts});
                      }}
                      className="px-3 py-3 bg-white text-gray-900 border-3 border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-lg"
                      style={{ backgroundColor: '#ffffff', color: '#1f2937' }}
                    />
                  </div>
                ))}
              </div>

              {/* Save Button */}
              <div className="flex gap-4">
                <button
                  onClick={async () => {
                    try {
                      setIsLoading(true);
                      const response = await fetch(`${BACKEND_URL}/api/patient/${patientId}`, {
                        method: 'PUT',
                        headers: { 
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${sessionToken}`
                        },
                        body: JSON.stringify(patientData)
                      });
                      if (response.ok) {
                        const result = await response.json();
                        alert(t('save') + ' ' + t('settings') + ' - Success!');
                        setShowSettings(false);
                        setCurrentScreen('assistant');
                        loadPatientData(patientId);
                      } else {
                        alert(t('error'));
                      }
                    } catch (error) {
                      console.error('Error updating settings:', error);
                      alert(t('error'));
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  disabled={isLoading}
                  className={`flex-1 py-3 px-6 rounded-xl font-medium transition-colors ${
                    isLoading 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
                >
                  {isLoading ? t('loading') : `${t('save')} ${t('settings')}`}
                </button>
                <button
                  onClick={() => {
                    setShowSettings(false);
                    setCurrentScreen('assistant');
                  }}
                  className="flex-1 py-3 px-6 bg-gray-600 text-white rounded-xl font-medium hover:bg-gray-700 transition-colors"
                >
                  {t('cancel')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main Assistant Screen
  if (currentScreen === 'assistant') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex flex-col">
        {/* Header */}
        <div className="bg-white shadow-sm p-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl font-bold text-gray-800">
                ReMIND
              </h1>
              {/* Date/Time/Location Display */}
              <div className="text-sm text-gray-600 mt-1">
                <div className="flex flex-wrap gap-2">
                  <span>📅 {currentDateTime.date}</span>
                  <span>🕐 {currentDateTime.time}</span>
                  {userLocation.address && (
                    <span>📍 {userLocation.address}</span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentScreen('reminders')}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {t('reminders')}
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                {t('settings')}
              </button>
              <button
                onClick={handleEmergencyCall}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                {t('emergencyCall')}
              </button>
            </div>
          </div>
        </div>

        {/* Offline Indicator */}
        {!isOnline && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4">
            {t('offline')}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
            
            {/* Status Display */}
            <div className="mb-6">
              {isListening && (
                <div className="text-4xl mb-4 animate-pulse">🎤</div>
              )}
              {isSpeaking && (
                <div className="text-4xl mb-4 animate-pulse">🔊</div>
              )}
              {!isListening && !isSpeaking && (
                <div className="text-4xl mb-4">💬</div>
              )}
              
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                {isListening ? t('listening') : isSpeaking ? t('speaking') : t('tapToSpeak')}
              </h2>
            </div>

            {/* AI Response Display with better contrast */}
            {aiResponse && (
              <div className="bg-blue-100 border-2 border-blue-300 p-6 rounded-xl mb-4 shadow-inner">
                <p className="text-gray-900 font-medium text-lg leading-relaxed">{aiResponse}</p>
              </div>
            )}

            {/* Transcript Display with better contrast */}
            {transcript && (
              <div className="bg-gray-100 border-2 border-gray-300 p-4 rounded-xl mb-4">
                <p className="text-gray-900 font-medium">{transcript}</p>
              </div>
            )}

            {/* Smart Voice Button - Single button for complete conversation flow */}
            <button
              onClick={handleSmartConversation}
              disabled={isLoading}
              className={`w-full py-6 px-6 rounded-xl text-xl font-bold transition-all shadow-lg ${
                isListening
                  ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                  : isSpeaking
                  ? 'bg-green-600 hover:bg-green-700 text-white animate-pulse'
                  : isLoading
                  ? 'bg-yellow-600 text-white cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white transform hover:scale-105'
              }`}
            >
              {isListening ? '🎤 ' + t('listening') : 
               isSpeaking ? '🔊 ' + t('speaking') : 
               isLoading ? '⏳ ' + t('loading') :
               '💬 ' + t('tapToSpeak')}
            </button>

            {/* Microphone permission */}
            {!microphonePermission && (
              <button
                onClick={requestMicrophonePermission}
                className="w-full mt-4 py-3 px-6 bg-yellow-600 text-white rounded-xl font-medium hover:bg-yellow-700 transition-colors"
              >
                {t('allowMicrophone')}
              </button>
            )}

            {/* Location permission */}
            {!locationPermission && (
              <button
                onClick={requestLocationPermission}
                className="w-full mt-4 py-3 px-6 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-colors"
              >
                {t('allowLocation')}
              </button>
            )}
          </div>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-4 bg-red-100 border-t border-red-400 text-red-700 text-center">
            {error}
            <button
              onClick={() => setError('')}
              className="ml-4 text-red-800 underline"
            >
              {t('retry')}
            </button>
          </div>
        )}
      </div>
    );
  }

  // Reminders Screen
  if (currentScreen === 'reminders') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-4">
        <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
            {t('reminders')}
          </h1>
          
          <div className="space-y-4">
            {reminders.map((reminder, index) => (
              <div key={index} className="bg-blue-100 border-2 border-blue-300 p-6 rounded-xl shadow-sm">
                <p className="text-gray-900 font-medium text-lg leading-relaxed">{reminder}</p>
              </div>
            ))}
            
            {reminders.length === 0 && (
              <div className="bg-gray-100 border-2 border-gray-300 p-6 rounded-xl text-center">
                <p className="text-gray-900 font-medium text-lg">{language === 'tr' ? 'Henüz hatırlatma eklenmemiş' : 'No reminders added yet'}</p>
              </div>
            )}
          </div>
          
          <button
            onClick={() => setCurrentScreen('assistant')}
            className="w-full mt-6 py-4 px-6 bg-gray-700 text-white rounded-xl font-bold text-lg hover:bg-gray-800 transition-colors shadow-lg"
          >
            {t('backToMain')}
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default App;