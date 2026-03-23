import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-2.0-flash-exp')

def generate_notification(student_profile, event_type):
    prompt = f"""
    Generate a personalized notification message for a student with the following profile:
    Name: {student_profile.get('name')}
    Skills: {student_profile.get('skills')}
    Career Goals: {student_profile.get('career_goals')}
    
    Event Type: {event_type}
    
    Create a short, encouraging notification message (max 150 characters) related to this event.
    """
    
    try:
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        return f"Update: {event_type}"

def get_chat_response(student_profile, message, history):
    context = f"""
    You are a career mentor for product management students. 
    Student Profile:
    - Name: {student_profile.get('name')}
    - Skills: {student_profile.get('skills')}
    - Career Goals: {student_profile.get('career_goals')}
    - Background: {student_profile.get('background')}
    
    Provide helpful, actionable career advice for product management roles.
    """
    
    conversation = context + "\n\n"
    for msg in history[-5:]:  # Last 5 messages for context
        conversation += f"{msg['role']}: {msg['content']}\n"
    conversation += f"Student: {message}\nMentor:"
    
    try:
        response = model.generate_content(conversation)
        return response.text.strip()
    except Exception as e:
        return "I'm here to help with your career questions. Could you please rephrase that?"

def get_interview_feedback(question, answer):
    prompt = f"""
    Evaluate this interview answer:
    
    Question: {question}
    Answer: {answer}
    
    Provide feedback in JSON format:
    {{
        "score": <0-10>,
        "tone_feedback": "<brief feedback on communication style>",
        "content_feedback": "<feedback on answer quality and relevance>",
        "suggestion": "<one specific improvement suggestion>"
    }}
    
    Return only valid JSON.
    """
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        # Remove markdown code blocks if present
        if text.startswith('```'):
            text = text.split('```')[1]
            if text.startswith('json'):
                text = text[4:]
        return json.loads(text.strip())
    except Exception as e:
        return {
            "score": 5,
            "tone_feedback": "Keep practicing your communication skills.",
            "content_feedback": "Your answer shows potential.",
            "suggestion": "Try to structure your answers using the STAR method."
        }

def generate_interview_report(session_log):
    prompt = f"""
    Generate an interview performance report based on this session:
    
    {json.dumps(session_log, indent=2)}
    
    Provide a comprehensive report in JSON format:
    {{
        "overall_score": <0-100>,
        "strengths": ["strength1", "strength2"],
        "improvements": ["area1", "area2"],
        "question_scores": [
            {{"question": "...", "score": <0-10>}}
        ],
        "recommendation": "<overall recommendation for improvement>"
    }}
    
    Return only valid JSON.
    """
    
    try:
        response = model.generate_content(prompt)
        text = response.text.strip()
        # Remove markdown code blocks if present
        if text.startswith('```'):
            text = text.split('```')[1]
            if text.startswith('json'):
                text = text[4:]
        return json.loads(text.strip())
    except Exception as e:
        return {
            "overall_score": 60,
            "strengths": ["Good communication", "Relevant experience"],
            "improvements": ["Structure answers better", "Provide more specific examples"],
            "question_scores": [{"question": q.get("question", ""), "score": 6} for q in session_log],
            "recommendation": "Continue practicing with mock interviews to improve your performance."
        }
