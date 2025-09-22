#!/usr/bin/env python3
"""
Backend API Testing for ReMIND Alzheimer's Assistant App
Tests all API endpoints with realistic data
"""

import requests
import json
import sys
from datetime import datetime
import uuid

class ReMINDAPITester:
    def __init__(self, base_url="https://26428ec3-f224-4333-af4f-02ab1f6949fa.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.patient_id = None
        
    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
    def test_root_endpoint(self):
        """Test root endpoint"""
        try:
            response = requests.get(f"{self.base_url}/", timeout=10)
            success = response.status_code == 200
            if success:
                data = response.json()
                success = "ReMIND API is running" in data.get("message", "")
            self.log_test("Root Endpoint", success, f"Status: {response.status_code}")
            return success
        except Exception as e:
            self.log_test("Root Endpoint", False, str(e))
            return False
    
    def test_setup_endpoint(self):
        """Test caregiver setup endpoint"""
        setup_data = {
            "caregiver_name": "John Smith",
            "caregiver_phone": "+1234567890",
            "caregiver_email": "john@example.com",
            "patient_name": "Mary Smith",
            "patient_age": 75,
            "patient_traits": "Loves gardening, former teacher, enjoys classical music",
            "emergency_contacts": [
                {
                    "name": "Dr. Johnson",
                    "phone": "+1234567891",
                    "relationship": "Doctor"
                },
                {
                    "name": "Sarah Smith",
                    "phone": "+1234567892", 
                    "relationship": "Daughter"
                }
            ],
            "wake_time": "08:00",
            "home_location": "123 Main St, Springfield",
            "faqs": [
                {
                    "question": "What time is it?",
                    "answer": "You can ask me for the current time anytime."
                },
                {
                    "question": "Where am I?",
                    "answer": "You are at home, safe and sound."
                }
            ],
            "morning_reminders": [
                "Take your morning medication",
                "Drink a glass of water",
                "Check the weather"
            ],
            "morning_message": "Good morning Mary! Today is a beautiful day. Remember to take your medication and stay hydrated.",
            "morning_message_type": "text",
            "language": "en"
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/api/setup",
                json=setup_data,
                headers={"Content-Type": "application/json"},
                timeout=15
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                success = data.get("success", False) and "patient_id" in data
                if success:
                    self.patient_id = data["patient_id"]
                    print(f"   Patient ID: {self.patient_id}")
            
            self.log_test("Setup Endpoint", success, f"Status: {response.status_code}")
            return success
            
        except Exception as e:
            self.log_test("Setup Endpoint", False, str(e))
            return False
    
    def test_get_patient_info(self):
        """Test get patient info endpoint"""
        if not self.patient_id:
            self.log_test("Get Patient Info", False, "No patient ID available")
            return False
            
        try:
            response = requests.get(
                f"{self.base_url}/api/patient/{self.patient_id}",
                timeout=10
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["id", "name", "age", "traits", "caregiver_name"]
                success = all(field in data for field in required_fields)
                if success:
                    print(f"   Patient: {data.get('name')}, Age: {data.get('age')}")
            
            self.log_test("Get Patient Info", success, f"Status: {response.status_code}")
            return success
            
        except Exception as e:
            self.log_test("Get Patient Info", False, str(e))
            return False
    
    def test_wake_message_endpoint(self):
        """Test wake message endpoint"""
        if not self.patient_id:
            self.log_test("Wake Message", False, "No patient ID available")
            return False
            
        try:
            response = requests.get(
                f"{self.base_url}/api/wake-message/{self.patient_id}",
                timeout=10
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                required_fields = ["wake_message", "morning_message", "morning_reminders"]
                success = all(field in data for field in required_fields)
                if success:
                    print(f"   Wake message length: {len(data.get('wake_message', ''))}")
            
            self.log_test("Wake Message", success, f"Status: {response.status_code}")
            return success
            
        except Exception as e:
            self.log_test("Wake Message", False, str(e))
            return False
    
    def test_conversation_endpoint(self):
        """Test AI conversation endpoint with multiple scenarios including current_context"""
        if not self.patient_id:
            self.log_test("AI Conversation", False, "No patient ID available")
            return False
        
        print("\n🤖 Testing AI Conversation Scenarios with Date/Time/Location Context...")
        
        # Current context data for testing
        current_context = {
            "date": "Monday, February 3, 2025",
            "time": "10:30 AM",
            "day_of_week": "Monday",
            "timezone": "America/New_York",
            "location": "Springfield, IL, USA",
            "coordinates": "39.7817, -89.6501"
        }
        
        # Test scenarios as specified in the request - focusing on contextual responses
        test_scenarios = [
            {
                "name": "Time Question (English)",
                "message": "What time is it?",
                "language": "en",
                "expect_distress": False,
                "expect_context": True,
                "context_keywords": ["10:30", "AM", "time"]
            },
            {
                "name": "Day Question (English)",
                "message": "What day is today?",
                "language": "en",
                "expect_distress": False,
                "expect_context": True,
                "context_keywords": ["Monday", "today", "day"]
            },
            {
                "name": "Location Question (English)",
                "message": "Where am I?",
                "language": "en",
                "expect_distress": False,
                "expect_context": True,
                "context_keywords": ["Springfield", "location", "home"]
            },
            {
                "name": "Time Question (Turkish)",
                "message": "Şimdi saat kaç?",
                "language": "tr",
                "expect_distress": False,
                "expect_context": True,
                "context_keywords": ["10:30", "saat"]
            },
            {
                "name": "Day Question (Turkish)",
                "message": "Bugün hangi gün?",
                "language": "tr",
                "expect_distress": False,
                "expect_context": True,
                "context_keywords": ["Pazartesi", "bugün", "gün"]
            },
            {
                "name": "Contextual Greeting",
                "message": "Hello, what time is it now?",
                "language": "en",
                "expect_distress": False,
                "expect_context": True,
                "context_keywords": ["10:30", "AM", "Monday"]
            },
            {
                "name": "Distress with Location",
                "message": "I'm scared, where am I?",
                "language": "en", 
                "expect_distress": True,
                "expect_context": True,
                "context_keywords": ["Springfield", "home", "safe"]
            }
        ]
        
        all_passed = True
        
        for scenario in test_scenarios:
            conversation_data = {
                "message": scenario["message"],
                "language": scenario["language"],
                "patient_id": self.patient_id,
                "current_context": current_context  # NEW: Include current context
            }
            
            try:
                print(f"\n   Testing: {scenario['name']}")
                print(f"   Message: {scenario['message']}")
                
                response = requests.post(
                    f"{self.base_url}/api/conversation",
                    json=conversation_data,
                    headers={"Content-Type": "application/json"},
                    timeout=30  # Longer timeout for AI response
                )
                
                success = response.status_code == 200
                
                if success:
                    data = response.json()
                    required_fields = ["response", "should_notify_caregiver", "patient_state"]
                    success = all(field in data for field in required_fields)
                    
                    if success:
                        ai_response = data.get('response', '')
                        should_notify = data.get('should_notify_caregiver', False)
                        patient_state = data.get('patient_state', '')
                        
                        print(f"   ✅ AI Response: {ai_response[:100]}...")
                        print(f"   📊 Should Notify: {should_notify}")
                        print(f"   🧠 Patient State: {patient_state}")
                        
                        # Check if distress detection works as expected
                        if scenario["expect_distress"] and not should_notify:
                            print(f"   ⚠️  Expected distress detection but got should_notify=False")
                        elif not scenario["expect_distress"] and should_notify:
                            print(f"   ⚠️  Unexpected distress detection, got should_notify=True")
                        else:
                            print(f"   ✅ Distress detection working correctly")
                        
                        # NEW: Check if contextual information is included in response
                        if scenario.get("expect_context", False):
                            context_keywords = scenario.get("context_keywords", [])
                            found_keywords = []
                            for keyword in context_keywords:
                                if keyword.lower() in ai_response.lower():
                                    found_keywords.append(keyword)
                            
                            if found_keywords:
                                print(f"   ✅ Contextual keywords found: {', '.join(found_keywords)}")
                            else:
                                print(f"   ⚠️  No contextual keywords found in response")
                                print(f"   Expected: {', '.join(context_keywords)}")
                            
                        # Check if response is in correct language
                        if scenario["language"] == "tr":
                            # Basic check for Turkish characters or common Turkish words
                            turkish_indicators = ['ı', 'ğ', 'ü', 'ş', 'ö', 'ç', 'merhaba', 'nasıl', 'güzel', 'saat', 'gün', 'pazartesi']
                            has_turkish = any(indicator in ai_response.lower() for indicator in turkish_indicators)
                            if has_turkish:
                                print(f"   ✅ Response appears to be in Turkish")
                            else:
                                print(f"   ⚠️  Response may not be in Turkish")
                    else:
                        print(f"   ❌ Missing required fields in response")
                        success = False
                else:
                    print(f"   ❌ HTTP Error: {response.status_code}")
                    if response.status_code == 429:
                        print(f"   💡 Rate limit exceeded - this was the previous issue")
                    try:
                        error_data = response.json()
                        print(f"   Error details: {error_data}")
                    except:
                        print(f"   Error text: {response.text}")
                
                self.log_test(f"Conversation - {scenario['name']}", success, f"Status: {response.status_code}")
                
                if not success:
                    all_passed = False
                    
            except Exception as e:
                print(f"   ❌ Exception: {str(e)}")
                self.log_test(f"Conversation - {scenario['name']}", False, str(e))
                all_passed = False
        
        return all_passed
    
    def test_reminders_endpoint(self):
        """Test reminders endpoint"""
        if not self.patient_id:
            self.log_test("Get Reminders", False, "No patient ID available")
            return False
            
        try:
            response = requests.get(
                f"{self.base_url}/api/reminders/{self.patient_id}",
                timeout=10
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                success = "reminders" in data and "language" in data
                if success:
                    print(f"   Reminders count: {len(data.get('reminders', []))}")
            
            self.log_test("Get Reminders", success, f"Status: {response.status_code}")
            return success
            
        except Exception as e:
            self.log_test("Get Reminders", False, str(e))
            return False
    
    def test_update_patient_endpoint(self):
        """Test update patient info endpoint (NEW SETTINGS FUNCTIONALITY)"""
        if not self.patient_id:
            self.log_test("Update Patient Info", False, "No patient ID available")
            return False
        
        print("\n⚙️ Testing Settings Update Functionality...")
        
        # Test data for updating patient information
        update_data = {
            "name": "Mary Smith Updated",
            "age": 76,
            "traits": "Loves gardening, former teacher, enjoys classical music and reading",
            "wake_time": "08:30",
            "home_location": "456 Oak Street, Springfield",
            "morning_message": "Good morning Mary! Today is a wonderful day. Remember your medication.",
            "emergency_contacts": [
                {
                    "name": "Dr. Johnson Updated",
                    "phone": "+1234567899",
                    "relationship": "Primary Doctor"
                },
                {
                    "name": "Sarah Smith",
                    "phone": "+1234567892", 
                    "relationship": "Daughter"
                },
                {
                    "name": "Michael Smith",
                    "phone": "+1234567893",
                    "relationship": "Son"
                }
            ],
            "morning_reminders": [
                "Take your morning medication with breakfast",
                "Drink a glass of water",
                "Check the weather forecast",
                "Water the plants"
            ],
            "faqs": [
                {
                    "question": "What time is it?",
                    "answer": "You can ask me for the current time anytime."
                },
                {
                    "question": "Where am I?",
                    "answer": "You are at home, safe and sound."
                },
                {
                    "question": "Who is taking care of me?",
                    "answer": "John is your caregiver and he loves you very much."
                }
            ]
        }
        
        try:
            print(f"   Updating patient: {self.patient_id}")
            print(f"   New name: {update_data['name']}")
            print(f"   New age: {update_data['age']}")
            print(f"   New wake time: {update_data['wake_time']}")
            
            response = requests.put(
                f"{self.base_url}/api/patient/{self.patient_id}",
                json=update_data,
                headers={"Content-Type": "application/json"},
                timeout=15
            )
            
            success = response.status_code == 200
            
            if success:
                data = response.json()
                success = data.get("success", False) and "updated_fields" in data
                if success:
                    updated_fields = data.get("updated_fields", [])
                    print(f"   ✅ Updated fields: {', '.join(updated_fields)}")
                    print(f"   📝 Update message: {data.get('message', '')}")
                    
                    # Verify the update by getting patient info again
                    verify_response = requests.get(
                        f"{self.base_url}/api/patient/{self.patient_id}",
                        timeout=10
                    )
                    
                    if verify_response.status_code == 200:
                        verify_data = verify_response.json()
                        if verify_data.get('name') == update_data['name'] and verify_data.get('age') == update_data['age']:
                            print(f"   ✅ Update verification successful")
                        else:
                            print(f"   ⚠️  Update verification failed - data may not have persisted")
                            success = False
                    else:
                        print(f"   ⚠️  Could not verify update")
                else:
                    print(f"   ❌ Missing required fields in response")
            else:
                print(f"   ❌ HTTP Error: {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error details: {error_data}")
                except:
                    print(f"   Error text: {response.text}")
            
            self.log_test("Update Patient Info", success, f"Status: {response.status_code}")
            return success
            
        except Exception as e:
            self.log_test("Update Patient Info", False, str(e))
            return False
    
    def test_emergency_contact_endpoint(self):
        """Test emergency contact endpoint"""
        if not self.patient_id:
            self.log_test("Emergency Contact", False, "No patient ID available")
            return False
            
        try:
            response = requests.post(
                f"{self.base_url}/api/emergency-contact?patient_id={self.patient_id}&contact_type=caregiver",
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                success = data.get("success", False) and "emergency_contacts" in data
                if success:
                    print(f"   Emergency contacts: {len(data.get('emergency_contacts', []))}")
            
            self.log_test("Emergency Contact", success, f"Status: {response.status_code}")
            return success
            
        except Exception as e:
            self.log_test("Emergency Contact", False, str(e))
            return False
    
    def test_error_handling(self):
        """Test error handling with invalid data"""
        print("\n🔍 Testing Error Handling...")
        
        # Test invalid patient ID
        try:
            response = requests.get(f"{self.base_url}/api/patient/invalid-id", timeout=10)
            success = response.status_code == 404
            self.log_test("Invalid Patient ID (404)", success, f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Invalid Patient ID (404)", False, str(e))
        
        # Test invalid setup data
        try:
            response = requests.post(
                f"{self.base_url}/api/setup",
                json={"invalid": "data"},
                headers={"Content-Type": "application/json"},
                timeout=10
            )
            success = response.status_code in [400, 422, 500]  # Any error status is expected
            self.log_test("Invalid Setup Data", success, f"Status: {response.status_code}")
        except Exception as e:
            self.log_test("Invalid Setup Data", False, str(e))
    
    def test_turkish_language_support(self):
        """Test Turkish language support"""
        print("\n🇹🇷 Testing Turkish Language Support...")
        
        setup_data = {
            "caregiver_name": "Ahmet Yılmaz",
            "caregiver_phone": "+905551234567",
            "caregiver_email": "ahmet@example.com",
            "patient_name": "Fatma Yılmaz",
            "patient_age": 72,
            "patient_traits": "Bahçıvanlığı sever, emekli öğretmen",
            "emergency_contacts": [
                {
                    "name": "Dr. Mehmet",
                    "phone": "+905551234568",
                    "relationship": "Doktor"
                }
            ],
            "wake_time": "07:30",
            "home_location": "İstanbul, Türkiye",
            "faqs": [
                {
                    "question": "Saat kaç?",
                    "answer": "Bana istediğin zaman saati sorabilirsin."
                }
            ],
            "morning_reminders": [
                "Sabah ilacını al",
                "Bir bardak su iç"
            ],
            "morning_message": "Günaydın Fatma! Bugün güzel bir gün.",
            "morning_message_type": "text",
            "language": "tr"
        }
        
        try:
            response = requests.post(
                f"{self.base_url}/api/setup",
                json=setup_data,
                headers={"Content-Type": "application/json"},
                timeout=15
            )
            
            success = response.status_code == 200
            if success:
                data = response.json()
                tr_patient_id = data.get("patient_id")
                
                # Test Turkish conversation
                if tr_patient_id:
                    conv_response = requests.post(
                        f"{self.base_url}/api/conversation",
                        json={
                            "message": "Merhaba, nasılsın?",
                            "language": "tr",
                            "patient_id": tr_patient_id
                        },
                        headers={"Content-Type": "application/json"},
                        timeout=20
                    )
                    
                    conv_success = conv_response.status_code == 200
                    if conv_success:
                        conv_data = conv_response.json()
                        print(f"   Turkish AI Response: {conv_data.get('response', '')[:50]}...")
                    
                    self.log_test("Turkish Conversation", conv_success, f"Status: {conv_response.status_code}")
            
            self.log_test("Turkish Setup", success, f"Status: {response.status_code}")
            
        except Exception as e:
            self.log_test("Turkish Setup", False, str(e))
    
    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting ReMIND API Tests...")
        print(f"🌐 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Core API tests
        self.test_root_endpoint()
        self.test_setup_endpoint()
        self.test_get_patient_info()
        self.test_update_patient_endpoint()  # NEW: Test settings update functionality
        self.test_wake_message_endpoint()
        self.test_conversation_endpoint()  # PRIMARY FOCUS: OpenAI integration
        self.test_reminders_endpoint()
        self.test_emergency_contact_endpoint()
        
        # Error handling tests
        self.test_error_handling()
        
        # Language support tests
        self.test_turkish_language_support()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return 1

def main():
    """Main test runner"""
    tester = ReMINDAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())