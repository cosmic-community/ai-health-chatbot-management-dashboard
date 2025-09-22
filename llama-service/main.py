# llama-service/main.py
import os
import json
import asyncio
from datetime import datetime
from typing import Dict, List, Optional, Any
import logging

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
from transformers import (
    AutoTokenizer, AutoModelForCausalLM, 
    BitsAndBytesConfig, pipeline
)
import uvicorn
from loguru import logger

# Configure logging
logging.basicConfig(level=logging.INFO)
logger.add("logs/llama-service.log", rotation="500 MB")

app = FastAPI(title="Llama 3 8B Medical Health Chatbot Service")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models
class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    intent: Optional[str] = None
    entities: Optional[Dict[str, Any]] = None
    context: Optional[Dict[str, Any]] = None
    model: str = "llama3-8b-medical"
    temperature: float = 0.3
    max_tokens: int = 512

class ChatResponse(BaseModel):
    message: str
    confidence: float
    healthTopics: List[str]
    requiresEscalation: bool
    reasoning: Optional[str] = None
    processingTime: float

class KnowledgeUpdate(BaseModel):
    healthTopics: List[Dict[str, Any]]
    languages: List[Dict[str, str]]
    timestamp: str

class ModelManager:
    def __init__(self):
        self.model = None
        self.tokenizer = None
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model_name = "microsoft/DialoGPT-medium"  # Base model
        self.medical_knowledge = {}
        self.conversation_history = {}
        
        logger.info(f"Initializing on device: {self.device}")
        
    async def load_model(self):
        """Load the Llama 3 8B medical model"""
        try:
            logger.info("Loading Llama 3 8B medical model...")
            
            # Configure quantization for memory efficiency
            quantization_config = BitsAndBytesConfig(
                load_in_4bit=True,
                bnb_4bit_compute_dtype=torch.float16,
                bnb_4bit_quant_type="nf4",
                bnb_4bit_use_double_quant=True,
            )
            
            # Use a medical-focused model or fine-tuned Llama
            model_path = os.getenv("MODEL_PATH", "microsoft/DialoGPT-medium")
            
            self.tokenizer = AutoTokenizer.from_pretrained(
                model_path,
                padding_side="left"
            )
            
            if self.tokenizer.pad_token is None:
                self.tokenizer.pad_token = self.tokenizer.eos_token
            
            self.model = AutoModelForCausalLM.from_pretrained(
                model_path,
                quantization_config=quantization_config,
                device_map="auto",
                trust_remote_code=True
            )
            
            # Create conversation pipeline
            self.conversation_pipeline = pipeline(
                "text-generation",
                model=self.model,
                tokenizer=self.tokenizer,
                device=0 if self.device == "cuda" else -1,
                return_full_text=False,
                do_sample=True,
                pad_token_id=self.tokenizer.eos_token_id
            )
            
            logger.info("Model loaded successfully!")
            
        except Exception as e:
            logger.error(f"Error loading model: {e}")
            raise
    
    def build_medical_prompt(self, 
                           message: str, 
                           language: str, 
                           intent: str, 
                           context: Dict[str, Any]) -> str:
        """Build a medical-focused prompt with context"""
        
        # System prompt for medical assistance
        system_prompt = {
            "en": """You are a helpful medical assistant chatbot for public health in India. 
            Provide accurate, safe, and culturally appropriate health information. 
            Always recommend consulting healthcare professionals for serious conditions.
            For emergencies, direct users to call 102 or visit nearest healthcare center.
            Keep responses clear, concise, and compassionate.""",
            
            "hi": """आप भारत में सार्वजनिक स्वास्थ्य के लिए एक सहायक चिकित्सा सहायक चैटबॉट हैं। 
            सटीक, सुरक्षित और सांस्कृतिक रूप से उपयुक्त स्वास्थ्य जानकारी प्रदान करें। 
            गंभीर स्थितियों के लिए हमेशा स्वास्थ्य पेशेवरों से सलाह लेने की सिफारिश करें।
            आपातकाल के लिए, उपयोगकर्ताओं को 102 पर कॉल करने या निकटतम स्वास्थ्य केंद्र जाने का निर्देश दें।
            जवाब स्पष्ट, संक्षिप्त और दयालु रखें।"""
        }
        
        # Build context information
        context_info = ""
        if context and "healthKnowledge" in context:
            health_knowledge = context["healthKnowledge"]
            if health_knowledge.get("availableTopics"):
                context_info += "\nAvailable Health Topics:\n"
                for topic in health_knowledge["availableTopics"][:5]:  # Limit context
                    context_info += f"- {topic['name']}: {topic['symptoms'][:100]}...\n"
        
        # Build conversation history
        history = ""
        if context and "recentMessages" in context:
            recent_messages = context["recentMessages"][-3:]  # Last 3 messages
            for msg in recent_messages:
                role = "User" if msg["role"] == "USER" else "Assistant"
                history += f"{role}: {msg['content']}\n"
        
        # Construct the full prompt
        prompt = f"""{system_prompt.get(language, system_prompt['en'])}

Intent: {intent}
Language: {language}

{context_info}

Conversation History:
{history}

User Question: {message}

Medical Assistant Response:"""
        
        return prompt
    
    async def generate_response(self, request: ChatRequest) -> ChatResponse:
        """Generate response using the medical model"""
        start_time = asyncio.get_event_loop().time()
        
        try:
            # Build medical prompt
            prompt = self.build_medical_prompt(
                request.message,
                request.language,
                request.intent or "general_inquiry",
                request.context or {}
            )
            
            # Generate response
            inputs = self.tokenizer.encode(prompt, return_tensors="pt")
            if self.device == "cuda":
                inputs = inputs.cuda()
            
            with torch.no_grad():
                outputs = self.model.generate(
                    inputs,
                    max_new_tokens=request.max_tokens,
                    temperature=request.temperature,
                    do_sample=True,
                    pad_token_id=self.tokenizer.eos_token_id,
                    eos_token_id=self.tokenizer.eos_token_id,
                    num_return_sequences=1
                )
            
            # Decode response
            generated_text = self.tokenizer.decode(outputs[0], skip_special_tokens=True)
            response_text = generated_text[len(prompt):].strip()
            
            # Post-process response
            response_text = self.post_process_response(response_text, request.language)
            
            # Analyze response for health topics and escalation
            health_topics = self.extract_health_topics(response_text, request.context)
            requires_escalation = self.check_escalation_needed(
                request.message, 
                response_text, 
                request.intent
            )
            
            # Calculate confidence based on intent match and response quality
            confidence = self.calculate_confidence(
                request.intent, 
                response_text, 
                request.message
            )
            
            processing_time = asyncio.get_event_loop().time() - start_time
            
            return ChatResponse(
                message=response_text,
                confidence=confidence,
                healthTopics=health_topics,
                requiresEscalation=requires_escalation,
                processingTime=processing_time
            )
            
        except Exception as e:
            logger.error(f"Error generating response: {e}")
            processing_time = asyncio.get_event_loop().time() - start_time
            
            # Return fallback response
            fallback_message = self.get_fallback_response(request.language)
            return ChatResponse(
                message=fallback_message,
                confidence=0.0,
                healthTopics=[],
                requiresEscalation=True,
                processingTime=processing_time
            )
    
    def post_process_response(self, text: str, language: str) -> str:
        """Post-process the generated response"""
        # Clean up the response
        text = text.strip()
        
        # Remove any unwanted patterns
        unwanted_patterns = ["Assistant:", "Response:", "User:", "Human:"]
        for pattern in unwanted_patterns:
            text = text.replace(pattern, "").strip()
        
        # Ensure appropriate length
        sentences = text.split('. ')
        if len(sentences) > 5:  # Limit to 5 sentences max
            text = '. '.join(sentences[:5]) + '.'
        
        # Add emergency contact if needed
        emergency_keywords = ["emergency", "urgent", "critical", "serious", "आपातकाल", "गंभीर"]
        if any(keyword in text.lower() for keyword in emergency_keywords):
            if language == "hi":
                text += "\n\nआपातकाल के लिए 102 पर कॉल करें।"
            else:
                text += "\n\nFor emergencies, call 102."
        
        return text
    
    def extract_health_topics(self, response: str, context: Dict[str, Any]) -> List[str]:
        """Extract relevant health topics from the response"""
        health_topics = []
        
        if context and "healthKnowledge" in context:
            available_topics = context["healthKnowledge"].get("availableTopics", [])
            
            for topic in available_topics:
                topic_name = topic.get("name", "").lower()
                if topic_name in response.lower():
                    health_topics.append(topic.get("id", topic_name))
        
        # Common health topics extraction
        common_topics = [
            "fever", "cough", "covid", "diabetes", "malaria", "vaccination",
            "pregnancy", "child health", "mental health"
        ]
        
        for topic in common_topics:
            if topic in response.lower() and topic not in health_topics:
                health_topics.append(topic)
        
        return health_topics[:3]  # Limit to 3 topics
    
    def check_escalation_needed(self, user_message: str, response: str, intent: str) -> bool:
        """Check if the conversation should be escalated"""
        
        # Emergency keywords
        emergency_keywords = [
            "chest pain", "difficulty breathing", "unconscious", "bleeding",
            "poisoning", "accident", "severe pain", "suicide", "emergency",
            "सीने में दर्द", "सांस की तकलीफ", "बेहोशी", "खून", "आपातकाल"
        ]
        
        # Check user message for emergencies
        user_lower = user_message.lower()
        if any(keyword in user_lower for keyword in emergency_keywords):
            return True
        
        # Check intent for escalation
        escalation_intents = ["emergency", "urgent_medical", "mental_health_crisis"]
        if intent in escalation_intents:
            return True
        
        # Check for medication or dosage questions
        medication_keywords = ["dosage", "medicine", "drug", "pill", "injection", "दवा", "खुराक"]
        if any(keyword in user_lower for keyword in medication_keywords):
            return True
        
        return False
    
    def calculate_confidence(self, intent: str, response: str, user_message: str) -> float:
        """Calculate confidence score for the response"""
        base_confidence = 0.7
        
        # Reduce confidence if response is too short
        if len(response.split()) < 10:
            base_confidence -= 0.2
        
        # Reduce confidence if no clear intent
        if not intent or intent == "default":
            base_confidence -= 0.3
        
        # Increase confidence for known medical intents
        medical_intents = [
            "symptoms_inquiry", "prevention_advice", "vaccination_info",
            "general_health", "disease_info"
        ]
        if intent in medical_intents:
            base_confidence += 0.1
        
        return max(0.0, min(1.0, base_confidence))
    
    def get_fallback_response(self, language: str) -> str:
        """Get fallback response when generation fails"""
        fallbacks = {
            "en": "I'm sorry, I couldn't process your question properly. Could you please rephrase it? For medical emergencies, please call 102.",
            "hi": "मुझे खेद है, मैं आपके प्रश्न को ठीक से समझ नहीं सका। कृपया इसे दूसरे तरीके से पूछें। चिकित्सा आपातकाल के लिए 102 पर कॉल करें।"
        }
        
        return fallbacks.get(language, fallbacks["en"])

# Initialize model manager
model_manager = ModelManager()

@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    await model_manager.load_model()

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": model_manager.model is not None,
        "device": model_manager.device,
        "timestamp": datetime.now().isoformat()
    }

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    """Main chat endpoint"""
    try:
        if not model_manager.model:
            raise HTTPException(status_code=503, detail="Model not loaded")
        
        response = await model_manager.generate_response(request)
        
        # Log conversation for analytics
        logger.info(f"Chat - Language: {request.language}, Intent: {request.intent}, "
                   f"Confidence: {response.confidence}, Escalation: {response.requiresEscalation}")
        
        return response
        
    except Exception as e:
        logger.error(f"Chat endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/knowledge/update")
async def update_knowledge(request: KnowledgeUpdate):
    """Update health knowledge base"""
    try:
        # Store health knowledge for context
        model_manager.medical_knowledge = {
            "topics": request.healthTopics,
            "languages": request.languages,
            "last_updated": request.timestamp
        }
        
        logger.info(f"Knowledge updated: {len(request.healthTopics)} topics, "
                   f"{len(request.languages)} languages")
        
        return {"success": True, "message": "Knowledge base updated successfully"}
        
    except Exception as e:
        logger.error(f"Knowledge update error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/analytics")
async def get_analytics(start_date: str, end_date: str):
    """Get conversation analytics"""
    # This would typically query a database
    # For now, return mock analytics
    return {
        "conversations": 0,
        "avgConfidence": 0.75,
        "topIntents": [
            {"intent": "symptoms_inquiry", "count": 45},
            {"intent": "prevention_advice", "count": 32},
            {"intent": "vaccination_info", "count": 28}
        ],
        "languages": [
            {"language": "en", "count": 60},
            {"language": "hi", "count": 35},
            {"language": "gu", "count": 10}
        ]
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=False,
        log_level="info"
    )