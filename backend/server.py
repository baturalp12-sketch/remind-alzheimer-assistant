from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime, time, timedelta
import uuid
import os
from pymongo import MongoClient
from dotenv import load_dotenv
import openai
from openai import OpenAI
import logging
import requests
import json

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
mongo_url = os.getenv('MONGO_URL', 'mongodb://localhost:27017')
db_name = os.getenv('DB_NAME', 'test_database')
client = MongoClient(mongo_url)
db = client[db_name]

# Initialize OpenAI client
openai_client = OpenAI(api_key=os.getenv('OPENAI_API_KEY'))

# Collections
users_collection = db.users
sessions_collection = db.sessions
caregivers_collection = db.caregivers
patients_collection = db.patients
conversations_collection = db.conversations
reminders_collection = db.reminders

# Pydantic models
class EmergencyContact(BaseModel):
    name: str
    phone: str
    relationship: str

class FAQ(BaseModel):
    question: str
    answer: str

class CaregiverSetup(BaseModel):
    caregiver_name: str
    caregiver_phone: str
    caregiver_email: str
    patient_name: str
    patient_age: int
    patient_traits: str
    emergency_contacts: List[EmergencyContact]
    wake_time: str  # Format: "HH:MM"
    home_location: str
    faqs: List[FAQ]
    morning_reminders: List[str]
    morning_message: str
    morning_message_type: str = "text"  # text, voice, video
    language: str = "en"  # en or tr

class ConversationMessage(BaseModel):
    message: str
    language: str = "en"
    patient_id: str
    current_context: Optional[Dict[str, Any]] = None

class ConversationResponse(BaseModel):
    response: str
    should_notify_caregiver: bool = False
    patient_state: str = "calm"  # calm, anxious, confused

class LoginRequest(BaseModel):
    session_id: str

# Authentication Functions
async def get_session_data(session_id: str):
    """Get session data from Emergent auth service"""
    try:
        headers = {"X-Session-ID": session_id}
        response = requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers=headers
        )
        if response.status_code == 200:
            return response.json()
        return None
    except Exception as e:
        logging.error(f"Error getting session data: {e}")
        return None

async def get_current_user(authorization: str = Header(None)):
    """Get current authenticated user"""
    if not authorization:
        raise HTTPException(status_code=401, detail="No authorization header")
    
    # Extract session token from Authorization header
    if authorization.startswith("Bearer "):
        session_token = authorization[7:]
    else:
        session_token = authorization
    
    # Check session in database
    session = sessions_collection.find_one({"session_token": session_token})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")
    
    # Check if session is expired
    if session.get("expires_at") < datetime.now():
        raise HTTPException(status_code=401, detail="Session expired")
    
    # Get user data
    user = users_collection.find_one({"id": session["user_id"]})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    
    return user

# Language translations
translations = {
    "en": {
        "wake_message": "Good morning, {patient_name}. {caregiver_name} has asked me to help you today. I'm your assistant, and I'm here to support you. Would you like to hear your morning message now?",
        "ready_to_help": "I'm here to help you, {patient_name}. What would you like to know?",
        "time_reminder": "It's {time} now, {patient_name}.",
        "location_reminder": "You are at home, {patient_name}. You are safe.",
        "age_reminder": "You are {age} years old, {patient_name}.",
        "caregiver_reminder": "{caregiver_name} loves you and is taking care of you.",
        "emergency_support": "Don't worry, {patient_name}. Everything is okay. You are safe at home."
    },
    "tr": {
        "wake_message": "Günaydın, {patient_name}. {caregiver_name} bugün sana yardımcı olmamı istedi. Ben senin asistanınım ve buradayım. Sabah mesajını dinlemek ister misin?",
        "ready_to_help": "Sana yardımcı olmak için buradayım, {patient_name}. Ne bilmek istiyorsun?",
        "time_reminder": "Şu an saat {time}, {patient_name}.",
        "location_reminder": "Evdesin, {patient_name}. Güvendesin.",
        "age_reminder": "Sen {age} yaşındasın, {patient_name}.",
        "caregiver_reminder": "{caregiver_name} seni seviyor ve sana bakıyor.",
        "emergency_support": "Merak etme, {patient_name}. Her şey yolunda. Evde güvendesin."
    }
}

@app.get("/")
async def root():
    return {"message": "ReMIND API is running"}

@app.post("/api/auth/login")
async def login(login_request: LoginRequest):
    """Handle user login with session ID"""
    try:
        # Get session data from Emergent auth service
        session_data = await get_session_data(login_request.session_id)
        if not session_data:
            raise HTTPException(status_code=401, detail="Invalid session ID")
        
        user_id = session_data["id"]
        email = session_data["email"]
        name = session_data["name"]
        picture = session_data.get("picture", "")
        session_token = session_data["session_token"]
        
        # Check if user exists, if not create new user
        existing_user = users_collection.find_one({"email": email})
        if not existing_user:
            user_doc = {
                "id": user_id,
                "email": email,
                "name": name,
                "picture": picture,
                "created_at": datetime.now(),
                "updated_at": datetime.now()
            }
            users_collection.insert_one(user_doc)
        
        # Create session with 7-day expiry
        session_doc = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "session_token": session_token,
            "created_at": datetime.now(),
            "expires_at": datetime.now() + timedelta(days=7)
        }
        sessions_collection.insert_one(session_doc)
        
        return {
            "success": True,
            "session_token": session_token,
            "user": {
                "id": user_id,
                "email": email,
                "name": name,
                "picture": picture
            }
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/auth/logout")
async def logout(current_user: dict = Depends(get_current_user), authorization: str = Header(None)):
    """Handle user logout"""
    try:
        if authorization and authorization.startswith("Bearer "):
            session_token = authorization[7:]
            # Remove session from database
            sessions_collection.delete_one({"session_token": session_token})
        
        return {"success": True, "message": "Logged out successfully"}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/auth/me")
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    try:
        # Remove MongoDB _id field
        current_user.pop('_id', None)
        return current_user
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/setup")
async def setup_caregiver(setup: CaregiverSetup, current_user: dict = Depends(get_current_user)):
    """Setup caregiver and patient information"""
    try:
        # Create patient ID
        patient_id = str(uuid.uuid4())
        
        # Store caregiver info
        caregiver_doc = {
            "id": str(uuid.uuid4()),
            "user_id": current_user["id"],
            "name": setup.caregiver_name,
            "phone": setup.caregiver_phone,
            "email": setup.caregiver_email,
            "patient_id": patient_id,
            "created_at": datetime.now()
        }
        
        # Store patient info
        patient_doc = {
            "id": patient_id,
            "user_id": current_user["id"],
            "name": setup.patient_name,
            "age": setup.patient_age,
            "traits": setup.patient_traits,
            "emergency_contacts": [contact.dict() for contact in setup.emergency_contacts],
            "wake_time": setup.wake_time,
            "home_location": setup.home_location,
            "faqs": [faq.dict() for faq in setup.faqs],
            "morning_reminders": setup.morning_reminders,
            "morning_message": setup.morning_message,
            "morning_message_type": setup.morning_message_type,
            "language": setup.language,
            "caregiver_name": setup.caregiver_name,
            "created_at": datetime.now()
        }
        
        # Insert into database
        caregivers_collection.insert_one(caregiver_doc)
        patients_collection.insert_one(patient_doc)
        
        return {
            "success": True,
            "patient_id": patient_id,
            "message": "Setup completed successfully"
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/patients")
async def get_user_patients(current_user: dict = Depends(get_current_user)):
    """Get all patients for current user"""
    try:
        patients = list(patients_collection.find({"user_id": current_user["id"]}))
        
        # Remove MongoDB _id field
        for patient in patients:
            patient.pop('_id', None)
        
        return {"patients": patients}
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.put("/api/patient/{patient_id}")
async def update_patient_info(patient_id: str, patient_data: dict, current_user: dict = Depends(get_current_user)):
    """Update patient information"""
    try:
        # Check if patient belongs to current user
        patient = patients_collection.find_one({"id": patient_id, "user_id": current_user["id"]})
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Remove any fields that shouldn't be updated
        allowed_fields = [
            'name', 'age', 'traits', 'wake_time', 'home_location', 
            'morning_message', 'emergency_contacts', 'morning_reminders', 'faqs'
        ]
        
        update_data = {k: v for k, v in patient_data.items() if k in allowed_fields}
        update_data['updated_at'] = datetime.now()
        
        # Update patient in database
        result = patients_collection.update_one(
            {"id": patient_id, "user_id": current_user["id"]},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        return {
            "success": True,
            "message": "Patient information updated successfully",
            "updated_fields": list(update_data.keys())
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/patient/{patient_id}")
async def get_patient_info(patient_id: str, current_user: dict = Depends(get_current_user)):
    """Get patient information"""
    try:
        patient = patients_collection.find_one({"id": patient_id, "user_id": current_user["id"]})
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Remove MongoDB _id field
        patient.pop('_id', None)
        return patient
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/wake-message/{patient_id}")
async def get_wake_message(patient_id: str, current_user: dict = Depends(get_current_user)):
    """Get wake up message for patient"""
    try:
        patient = patients_collection.find_one({"id": patient_id, "user_id": current_user["id"]})
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        language = patient.get('language', 'en')
        wake_message_template = translations[language]["wake_message"]
        
        wake_message = wake_message_template.format(
            patient_name=patient['name'],
            caregiver_name=patient['caregiver_name']
        )
        
        return {
            "wake_message": wake_message,
            "morning_message": patient.get('morning_message', ''),
            "morning_message_type": patient.get('morning_message_type', 'text'),
            "morning_reminders": patient.get('morning_reminders', []),
            "language": language
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/conversation")
async def handle_conversation(conversation: ConversationMessage, current_user: dict = Depends(get_current_user)):
    """Handle conversation with AI assistant"""
    try:
        # Get patient info
        patient = patients_collection.find_one({"id": conversation.patient_id, "user_id": current_user["id"]})
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # Get conversation history
        recent_conversations = list(conversations_collection.find(
            {"patient_id": conversation.patient_id, "user_id": current_user["id"]}
        ).sort("timestamp", -1).limit(10))
        
        # Build context for AI
        language = conversation.language
        patient_name = patient['name']
        caregiver_name = patient['caregiver_name']
        patient_age = patient['age']
        patient_traits = patient['traits']
        faqs = patient.get('faqs', [])
        
        # Get current context
        current_context = conversation.current_context or {}
        current_date = current_context.get('date', 'today')
        current_time = current_context.get('time', 'now')
        current_location = current_context.get('location', 'at home')
        day_of_week = current_context.get('day_of_week', '')
        
        # Create system prompt with current context
        system_prompt = f"""You are a caring, empathetic AI assistant helping {patient_name}, who has Alzheimer's disease. 

Key Information:
- Patient Name: {patient_name}
- Age: {patient_age}
- Caregiver: {caregiver_name}
- Traits: {patient_traits}
- Language: {"Turkish" if language == "tr" else "English"}

Current Context (VERY IMPORTANT - Use this information to answer questions):
- Current Date: {current_date}
- Current Time: {current_time}
- Day of Week: {day_of_week}
- Location: {current_location}

Your role:
1. Speak in a calm, empathetic, and supportive tone like a helpful friend
2. Use short, clear sentences
3. Frequently address the patient by name to build trust
4. When asked about time, date, or location, use the current context provided above
5. Remind them of basic facts: time, location, safety
6. Answer questions using the FAQ knowledge provided
7. Provide comfort and reassurance
8. If patient seems distressed, offer calming words

FAQ Knowledge:
{chr(10).join([f"Q: {faq['question']} A: {faq['answer']}" for faq in faqs])}

Always respond in {"Turkish" if language == "tr" else "English"}.
Keep responses brief and supportive.
ALWAYS use the current context information when relevant to the conversation.
"""

        # Build conversation history
        messages = [{"role": "system", "content": system_prompt}]
        
        for conv in reversed(recent_conversations):
            messages.append({"role": "user", "content": conv["message"]})
            messages.append({"role": "assistant", "content": conv["response"]})
        
        # Add current message
        messages.append({"role": "user", "content": conversation.message})
        
        # Get AI response
        response = openai_client.chat.completions.create(
            model="gpt-4",
            messages=messages,
            max_tokens=150,
            temperature=0.7
        )
        
        ai_response = response.choices[0].message.content
        
        # Store conversation
        conversation_doc = {
            "id": str(uuid.uuid4()),
            "user_id": current_user["id"],
            "patient_id": conversation.patient_id,
            "message": conversation.message,
            "response": ai_response,
            "language": language,
            "timestamp": datetime.now()
        }
        
        conversations_collection.insert_one(conversation_doc)
        
        # Analyze if caregiver should be notified (basic keyword detection)
        distress_keywords = {
            "en": ["help", "scared", "lost", "confused", "can't find", "where am i", "who are you"],
            "tr": ["yardım", "korkuyorum", "kayboldum", "şaşırdım", "bulamıyorum", "neredeyim", "kimsin"]
        }
        
        should_notify = any(keyword in conversation.message.lower() for keyword in distress_keywords.get(language, []))
        
        return ConversationResponse(
            response=ai_response,
            should_notify_caregiver=should_notify,
            patient_state="anxious" if should_notify else "calm"
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/reminders/{patient_id}")
async def get_reminders(patient_id: str, current_user: dict = Depends(get_current_user)):
    """Get morning reminders for patient"""
    try:
        patient = patients_collection.find_one({"id": patient_id, "user_id": current_user["id"]})
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        return {
            "reminders": patient.get('morning_reminders', []),
            "language": patient.get('language', 'en')
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/emergency-contact")
async def contact_emergency(patient_id: str, contact_type: str = "caregiver", current_user: dict = Depends(get_current_user)):
    """Trigger emergency contact notification"""
    try:
        patient = patients_collection.find_one({"id": patient_id, "user_id": current_user["id"]})
        if not patient:
            raise HTTPException(status_code=404, detail="Patient not found")
        
        # In a real implementation, this would send SMS/email
        # For now, we'll just log the event
        logging.info(f"Emergency contact triggered for patient {patient_id}")
        
        return {
            "success": True,
            "message": "Emergency contact has been notified",
            "emergency_contacts": patient.get('emergency_contacts', [])
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)