import json

def calculate_match_score(student, internship):
    score = 0.0
    
    # Parse skills
    student_skills = json.loads(student['skills']) if isinstance(student['skills'], str) else student['skills']
    required_skills = json.loads(internship['required_skills']) if isinstance(internship['required_skills'], str) else internship['required_skills']
    
    # Skills overlap (40 points)
    if required_skills:
        matched_skills = set([s.lower() for s in student_skills]) & set([s.lower() for s in required_skills])
        skill_score = (len(matched_skills) / len(required_skills)) * 40
        score += skill_score
    
    # Location match (20 points)
    if internship['location'].lower() == 'remote':
        score += 15
    elif student['location_preference'].lower() == internship['location'].lower():
        score += 20
    
    # Company size match (20 points)
    if student['preferred_company_size'] == 'Any':
        score += 15
    elif student['preferred_company_size'] == internship['company_size']:
        score += 20
    
    # Career goals and sector match (20 points)
    career_keywords = student['career_goals'].lower().split()
    sector_keywords = internship['sector'].lower().split()
    title_keywords = internship['title'].lower().split()
    
    keyword_matches = 0
    for keyword in career_keywords:
        if keyword in sector_keywords or keyword in title_keywords:
            keyword_matches += 1
    
    if keyword_matches > 0:
        score += min(20, keyword_matches * 5)
    
    return round(min(100, score), 2)
