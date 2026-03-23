from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import json
from datetime import datetime
import hashlib

from database import execute_query, execute_write
from models import *
from auth import verify_password, get_password_hash, create_access_token, decode_token
from matcher import calculate_match_score
from gemini_service import generate_notification, get_chat_response, get_interview_feedback, generate_interview_report

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# AUTH ROUTES

@app.post("/auth/student/login")
def student_login(request: LoginRequest):
    result = execute_query("SELECT * FROM students WHERE email = %s", (request.email,))
    if not result or not verify_password(request.password, result[0]['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    student = result[0]
    token = create_access_token({"id": student['student_id'], "role": "student"})
    return {"token": token, "id": student['student_id'], "name": student['name'], "role": "student"}

@app.post("/auth/company/login")
def company_login(request: LoginRequest):
    result = execute_query("SELECT * FROM companies WHERE email = %s", (request.email,))
    if not result or not verify_password(request.password, result[0]['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    company = result[0]
    token = create_access_token({"id": company['company_id'], "role": "company"})
    return {"token": token, "id": company['company_id'], "name": company['name'], "role": "company"}

@app.post("/auth/admin/login")
def admin_login(request: LoginRequest):
    result = execute_query("SELECT * FROM admin_users WHERE email = %s", (request.email,))
    if not result or not verify_password(request.password, result[0]['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    admin = result[0]
    token = create_access_token({"id": admin['admin_id'], "role": "admin"})
    return {"token": token, "id": admin['admin_id'], "role": "admin"}

@app.post("/auth/student/register")
def student_register(request: StudentRegister):
    password_hash = get_password_hash(request.password)
    skills_json = json.dumps(request.skills)
    
    try:
        student_id = execute_write(
            """INSERT INTO students (name, email, password_hash, skills, career_goals, 
               location_preference, gender, college_tier, background, preferred_company_size, cgpa)
               VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
            (request.name, request.email, password_hash, skills_json, request.career_goals,
             request.location_preference, request.gender.value, request.college_tier.value,
             request.background, request.preferred_company_size.value, request.cgpa)
        )
        
        execute_write("INSERT INTO system_logs (action, actor_email, details) VALUES (%s, %s, %s)",
                     ("Student Registration", request.email, f"New student: {request.name}"))
        
        token = create_access_token({"id": student_id, "role": "student"})
        return {"token": token, "id": student_id, "name": request.name, "role": "student"}
    except Exception as e:
        print(f"Registration error: {str(e)}")
        if "Duplicate entry" in str(e):
            raise HTTPException(status_code=400, detail="Email already exists")
        raise HTTPException(status_code=400, detail=f"Registration failed: {str(e)}")

@app.post("/auth/company/register")
def company_register(request: CompanyRegister):
    password_hash = get_password_hash(request.password)
    
    try:
        company_id = execute_write(
            """INSERT INTO companies (name, email, password_hash, industry, size, location, description)
               VALUES (%s, %s, %s, %s, %s, %s, %s)""",
            (request.name, request.email, password_hash, request.industry, 
             request.size.value, request.location, request.description)
        )
        
        execute_write("INSERT INTO system_logs (action, actor_email, details) VALUES (%s, %s, %s)",
                     ("Company Registration", request.email, f"New company: {request.name}"))
        
        return {"message": "Company registered successfully. Awaiting admin approval.", "id": company_id}
    except Exception as e:
        print(f"Registration error: {str(e)}")
        if "Duplicate entry" in str(e):
            raise HTTPException(status_code=400, detail="Email already exists")
        raise HTTPException(status_code=400, detail=f"Registration failed: {str(e)}")

# STUDENT ROUTES

@app.get("/students/{id}")
def get_student(id: int):
    result = execute_query("SELECT * FROM students WHERE student_id = %s", (id,))
    if not result:
        raise HTTPException(status_code=404, detail="Student not found")
    
    student = result[0]
    student['skills'] = json.loads(student['skills']) if isinstance(student['skills'], str) else student['skills']
    return student

@app.put("/students/{id}")
def update_student(id: int, request: StudentUpdate):
    updates = []
    params = []
    
    if request.name:
        updates.append("name = %s")
        params.append(request.name)
    if request.skills:
        updates.append("skills = %s")
        params.append(json.dumps(request.skills))
    if request.career_goals:
        updates.append("career_goals = %s")
        params.append(request.career_goals)
    if request.location_preference:
        updates.append("location_preference = %s")
        params.append(request.location_preference)
    if request.preferred_company_size:
        updates.append("preferred_company_size = %s")
        params.append(request.preferred_company_size.value)
    if request.cgpa:
        updates.append("cgpa = %s")
        params.append(request.cgpa)
    
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    params.append(id)
    query = f"UPDATE students SET {', '.join(updates)} WHERE student_id = %s"
    execute_write(query, tuple(params))
    
    return {"message": "Student updated successfully"}

@app.get("/students/{id}/recommendations")
def get_recommendations(id: int):
    student = execute_query("SELECT * FROM students WHERE student_id = %s", (id,))
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    student = student[0]
    internships = execute_query("""
        SELECT i.*, c.name as company_name 
        FROM internships i 
        JOIN companies c ON i.company_id = c.company_id 
        WHERE i.is_active = TRUE AND c.is_approved = TRUE
    """)
    
    recommendations = []
    for internship in internships:
        score = calculate_match_score(student, internship)
        internship['match_score'] = score
        internship['required_skills'] = json.loads(internship['required_skills']) if isinstance(internship['required_skills'], str) else internship['required_skills']
        recommendations.append(internship)
    
    recommendations.sort(key=lambda x: x['match_score'], reverse=True)
    return recommendations

@app.get("/students/{id}/applications")
def get_applications(id: int):
    applications = execute_query("""
        SELECT a.*, i.title, i.location, i.stipend, c.name as company_name
        FROM applications a
        JOIN internships i ON a.internship_id = i.internship_id
        JOIN companies c ON i.company_id = c.company_id
        WHERE a.student_id = %s
        ORDER BY a.applied_at DESC
    """, (id,))
    
    return applications

@app.post("/students/{id}/apply/{internship_id}")
def apply_internship(id: int, internship_id: int):
    student = execute_query("SELECT * FROM students WHERE student_id = %s", (id,))
    internship = execute_query("SELECT * FROM internships WHERE internship_id = %s", (internship_id,))
    
    if not student or not internship:
        raise HTTPException(status_code=404, detail="Student or internship not found")
    
    match_score = calculate_match_score(student[0], internship[0])
    
    try:
        application_id = execute_write(
            "INSERT INTO applications (student_id, internship_id, match_score) VALUES (%s, %s, %s)",
            (id, internship_id, match_score)
        )
        
        # Create notification
        execute_write(
            "INSERT INTO notifications (student_id, message, type) VALUES (%s, %s, %s)",
            (id, f"Successfully applied to {internship[0]['title']}", "Success")
        )
        
        return {"message": "Application submitted successfully", "match_score": match_score, "application_id": application_id}
    except Exception as e:
        raise HTTPException(status_code=400, detail="Already applied to this internship")

@app.get("/students/{id}/notifications")
def get_notifications(id: int):
    notifications = execute_query(
        "SELECT * FROM notifications WHERE student_id = %s ORDER BY created_at DESC LIMIT 50",
        (id,)
    )
    return notifications

@app.put("/students/{id}/notifications/{nid}/read")
def mark_notification_read(id: int, nid: int):
    execute_write("UPDATE notifications SET is_read = TRUE WHERE notification_id = %s AND student_id = %s", (nid, id))
    return {"message": "Notification marked as read"}

@app.get("/students/{id}/courses")
def get_student_courses(id: int):
    courses = execute_query("""
        SELECT c.*, sc.completed, sc.completed_at, sc.certificate_hash, sc.id as enrollment_id
        FROM courses c
        LEFT JOIN student_courses sc ON c.course_id = sc.course_id AND sc.student_id = %s
    """, (id,))
    return courses

@app.post("/students/{id}/courses/{course_id}/complete")
def complete_course(id: int, course_id: int):
    # Check if already enrolled
    enrollment = execute_query(
        "SELECT * FROM student_courses WHERE student_id = %s AND course_id = %s",
        (id, course_id)
    )
    
    certificate_hash = hashlib.sha256(f"{id}-{course_id}-{datetime.now()}".encode()).hexdigest()
    
    if enrollment:
        execute_write(
            "UPDATE student_courses SET completed = TRUE, completed_at = NOW(), certificate_hash = %s WHERE student_id = %s AND course_id = %s",
            (certificate_hash, id, course_id)
        )
    else:
        execute_write(
            "INSERT INTO student_courses (student_id, course_id, completed, completed_at, certificate_hash) VALUES (%s, %s, TRUE, NOW(), %s)",
            (id, course_id, certificate_hash)
        )
    
    return {"message": "Course completed successfully", "certificate_hash": certificate_hash}

# INTERNSHIP ROUTES

@app.get("/internships")
def get_internships(sector: Optional[str] = None, location: Optional[str] = None):
    query = """
        SELECT i.*, c.name as company_name 
        FROM internships i 
        JOIN companies c ON i.company_id = c.company_id 
        WHERE i.is_active = TRUE AND c.is_approved = TRUE
    """
    params = []
    
    if sector:
        query += " AND i.sector = %s"
        params.append(sector)
    if location:
        query += " AND i.location = %s"
        params.append(location)
    
    internships = execute_query(query, tuple(params) if params else None)
    
    for internship in internships:
        internship['required_skills'] = json.loads(internship['required_skills']) if isinstance(internship['required_skills'], str) else internship['required_skills']
    
    return internships

@app.get("/internships/{id}")
def get_internship(id: int):
    result = execute_query("""
        SELECT i.*, c.name as company_name, c.description as company_description
        FROM internships i
        JOIN companies c ON i.company_id = c.company_id
        WHERE i.internship_id = %s
    """, (id,))
    
    if not result:
        raise HTTPException(status_code=404, detail="Internship not found")
    
    internship = result[0]
    internship['required_skills'] = json.loads(internship['required_skills']) if isinstance(internship['required_skills'], str) else internship['required_skills']
    return internship

@app.post("/internships")
def create_internship(request: InternshipCreate, authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    payload = decode_token(token)
    
    if not payload or payload.get('role') != 'company':
        raise HTTPException(status_code=403, detail="Not authorized")
    
    company_id = payload['id']
    skills_json = json.dumps(request.required_skills)
    
    internship_id = execute_write(
        """INSERT INTO internships (company_id, title, description, required_skills, location, 
           sector, deadline, seats, stipend, duration_weeks, company_size)
           VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)""",
        (company_id, request.title, request.description, skills_json, request.location,
         request.sector, request.deadline, request.seats, request.stipend, 
         request.duration_weeks, request.company_size.value)
    )
    
    return {"message": "Internship created successfully", "internship_id": internship_id}

@app.put("/internships/{id}")
def update_internship(id: int, request: InternshipUpdate, authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    payload = decode_token(token)
    
    if not payload or payload.get('role') != 'company':
        raise HTTPException(status_code=403, detail="Not authorized")
    
    updates = []
    params = []
    
    if request.title:
        updates.append("title = %s")
        params.append(request.title)
    if request.description:
        updates.append("description = %s")
        params.append(request.description)
    if request.required_skills:
        updates.append("required_skills = %s")
        params.append(json.dumps(request.required_skills))
    if request.location:
        updates.append("location = %s")
        params.append(request.location)
    if request.sector:
        updates.append("sector = %s")
        params.append(request.sector)
    if request.deadline:
        updates.append("deadline = %s")
        params.append(request.deadline)
    if request.seats:
        updates.append("seats = %s")
        params.append(request.seats)
    if request.stipend:
        updates.append("stipend = %s")
        params.append(request.stipend)
    if request.duration_weeks:
        updates.append("duration_weeks = %s")
        params.append(request.duration_weeks)
    if request.is_active is not None:
        updates.append("is_active = %s")
        params.append(request.is_active)
    
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    params.append(id)
    query = f"UPDATE internships SET {', '.join(updates)} WHERE internship_id = %s"
    execute_write(query, tuple(params))
    
    return {"message": "Internship updated successfully"}

@app.delete("/internships/{id}")
def delete_internship(id: int, authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    execute_write("UPDATE internships SET is_active = FALSE WHERE internship_id = %s", (id,))
    return {"message": "Internship deactivated successfully"}

# COMPANY ROUTES

@app.get("/companies/{id}")
def get_company(id: int):
    result = execute_query("SELECT * FROM companies WHERE company_id = %s", (id,))
    if not result:
        raise HTTPException(status_code=404, detail="Company not found")
    return result[0]

@app.put("/companies/{id}")
def update_company(id: int, request: CompanyUpdate):
    updates = []
    params = []
    
    if request.name:
        updates.append("name = %s")
        params.append(request.name)
    if request.industry:
        updates.append("industry = %s")
        params.append(request.industry)
    if request.location:
        updates.append("location = %s")
        params.append(request.location)
    if request.description:
        updates.append("description = %s")
        params.append(request.description)
    
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    params.append(id)
    query = f"UPDATE companies SET {', '.join(updates)} WHERE company_id = %s"
    execute_write(query, tuple(params))
    
    return {"message": "Company updated successfully"}

@app.get("/companies/{id}/applicants")
def get_applicants(id: int):
    applicants = execute_query("""
        SELECT a.*, s.name, s.email, s.skills, s.cgpa, s.college_tier, i.title as internship_title
        FROM applications a
        JOIN students s ON a.student_id = s.student_id
        JOIN internships i ON a.internship_id = i.internship_id
        WHERE i.company_id = %s
        ORDER BY a.match_score DESC, a.applied_at DESC
    """, (id,))
    
    for applicant in applicants:
        applicant['skills'] = json.loads(applicant['skills']) if isinstance(applicant['skills'], str) else applicant['skills']
    
    return applicants

@app.put("/companies/{id}/applicants/{application_id}")
def update_application_status(id: int, application_id: int, request: ApplicationStatusUpdate):
    execute_write(
        "UPDATE applications SET status = %s WHERE application_id = %s",
        (request.status.value, application_id)
    )
    
    # Get student_id for notification
    app = execute_query("SELECT student_id FROM applications WHERE application_id = %s", (application_id,))
    if app:
        execute_write(
            "INSERT INTO notifications (student_id, message, type) VALUES (%s, %s, %s)",
            (app[0]['student_id'], f"Your application status has been updated to: {request.status.value}", "Info")
        )
    
    return {"message": "Application status updated successfully"}

# AI ROUTES

@app.post("/ai/notification")
def create_ai_notification(request: AINotificationRequest):
    student = execute_query("SELECT * FROM students WHERE student_id = %s", (request.student_id,))
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    student_profile = student[0]
    student_profile['skills'] = json.loads(student_profile['skills']) if isinstance(student_profile['skills'], str) else student_profile['skills']
    
    message = generate_notification(student_profile, request.event_type)
    
    execute_write(
        "INSERT INTO notifications (student_id, message, type) VALUES (%s, %s, %s)",
        (request.student_id, message, "Info")
    )
    
    return {"message": message}

@app.post("/ai/chat")
def ai_chat(request: AIChatRequest):
    student = execute_query("SELECT * FROM students WHERE student_id = %s", (request.student_id,))
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    student_profile = student[0]
    student_profile['skills'] = json.loads(student_profile['skills']) if isinstance(student_profile['skills'], str) else student_profile['skills']
    
    response = get_chat_response(student_profile, request.message, request.history)
    return {"response": response}

@app.post("/ai/interview/feedback")
def interview_feedback(request: AIInterviewFeedbackRequest):
    feedback = get_interview_feedback(request.question, request.answer)
    return feedback

@app.post("/ai/interview/report")
def interview_report(request: AIInterviewReportRequest):
    report = generate_interview_report(request.session_log)
    return report

# ADMIN ROUTES

@app.get("/admin/stats")
def get_admin_stats():
    total_students = execute_query("SELECT COUNT(*) as count FROM students")[0]['count']
    total_companies = execute_query("SELECT COUNT(*) as count FROM companies")[0]['count']
    total_applications = execute_query("SELECT COUNT(*) as count FROM applications")[0]['count']
    total_placements = execute_query("SELECT COUNT(*) as count FROM applications WHERE status = 'Selected'")[0]['count']
    pending_approvals = execute_query("SELECT COUNT(*) as count FROM companies WHERE is_approved = FALSE")[0]['count']
    
    return {
        "total_students": total_students,
        "total_companies": total_companies,
        "total_applications": total_applications,
        "total_placements": total_placements,
        "pending_approvals": pending_approvals
    }

@app.get("/admin/students")
def get_all_students():
    students = execute_query("SELECT * FROM students ORDER BY created_at DESC")
    for student in students:
        student['skills'] = json.loads(student['skills']) if isinstance(student['skills'], str) else student['skills']
    return students

@app.get("/admin/companies")
def get_all_companies():
    companies = execute_query("SELECT * FROM companies ORDER BY created_at DESC")
    return companies

@app.put("/admin/companies/{id}/approve")
def approve_company(id: int):
    execute_write("UPDATE companies SET is_approved = TRUE WHERE company_id = %s", (id,))
    
    company = execute_query("SELECT email FROM companies WHERE company_id = %s", (id,))
    if company:
        execute_write(
            "INSERT INTO system_logs (action, actor_email, details) VALUES (%s, %s, %s)",
            ("Company Approved", company[0]['email'], f"Company ID: {id}")
        )
    
    return {"message": "Company approved successfully"}

@app.put("/admin/companies/{id}/deactivate")
def deactivate_company(id: int):
    execute_write("UPDATE companies SET is_approved = FALSE WHERE company_id = %s", (id,))
    return {"message": "Company deactivated successfully"}

@app.get("/admin/logs")
def get_system_logs():
    logs = execute_query("SELECT * FROM system_logs ORDER BY created_at DESC LIMIT 100")
    return logs

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
