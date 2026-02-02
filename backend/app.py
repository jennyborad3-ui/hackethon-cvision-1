import os
from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error
from werkzeug.security import generate_password_hash, check_password_hash
from werkzeug.utils import secure_filename
import google.generativeai as genai
from dotenv import load_dotenv
import pypdf
from docx import Document
import json

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Configure Google Gemini
GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')
if GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)
else:
    print("WARNING: GOOGLE_API_KEY not found in .env file")

# Database Configuration
# Database Configuration
DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'resume_analyzer')
}

def get_db_connection():
    try:
        connection = mysql.connector.connect(**DB_CONFIG)
        if connection.is_connected():
            return connection
    except Error as e:
        print(f"Error connecting to MySQL: {e}")
        return None

def extract_text_from_pdf(file_stream):
    try:
        pdf_reader = pypdf.PdfReader(file_stream)
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        print(f"Error extracting PDF text: {e}")
        return None

def extract_text_from_docx(file_stream):
    try:
        doc = Document(file_stream)
        text = ""
        for para in doc.paragraphs:
            text += para.text + "\n"
        return text
    except Exception as e:
        print(f"Error extracting DOCX text: {e}")
        return None

@app.route('/health', methods=['GET'])
def health_check():
    db_status = "Disconnected"
    conn = get_db_connection()
    if conn:
        db_status = "Connected"
        conn.close()
    
    return jsonify({
        "status": "healthy", 
        "service": "Resume Analyzer AI",
        "database": db_status,
        "ai_configured": bool(GOOGLE_API_KEY)
    })

@app.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')

    if not username or not email or not password:
        return jsonify({"error": "Missing required fields"}), 400

    hashed_password = generate_password_hash(password)

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    try:
        cursor = conn.cursor()
        query = "INSERT INTO users (username, email, password) VALUES (%s, %s, %s)"
        cursor.execute(query, (username, email, hashed_password))
        conn.commit()
        return jsonify({"message": "User registered successfully"}), 201
    except mysql.connector.IntegrityError:
        return jsonify({"error": "Username or email already exists"}), 409
    except Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')

    if not email or not password:
        return jsonify({"error": "Missing email or password"}), 400

    conn = get_db_connection()
    if not conn:
        return jsonify({"error": "Database connection failed"}), 500

    try:
        cursor = conn.cursor(dictionary=True)
        query = "SELECT * FROM users WHERE email = %s"
        cursor.execute(query, (email,))
        user = cursor.fetchone()

        if user and check_password_hash(user['password'], password):
            return jsonify({
                "message": "Login successful",
                "user": {
                    "id": user['id'],
                    "username": user['username'],
                    "email": user['email']
                }
            }), 200
        else:
            return jsonify({"error": "Invalid email or password"}), 401
    except Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()

@app.route('/analyze', methods=['POST'])
def analyze_resume():
    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    if not GOOGLE_API_KEY:
         return jsonify({"error": "Server API Key not configured"}), 503

    # Extract Text
    try:
        text = ""
        filename = secure_filename(file.filename)
        file.stream.seek(0) # Ensure we read from start
        
        if filename.endswith('.pdf'):
            text = extract_text_from_pdf(file.stream)
        elif filename.endswith('.docx') or filename.endswith('.doc'):
            text = extract_text_from_docx(file.stream)
        else:
            return jsonify({"error": "Unsupported file format"}), 400

        # Dynamic Model Selection
        model_name = 'gemini-1.5-flash' # Default preference
        try:
            # Try to list models to find a valid one
            available_models = []
            for m in genai.list_models():
                if 'generateContent' in m.supported_generation_methods:
                    available_models.append(m.name)
            
            # Smart selection logic
            if 'models/gemini-1.5-flash' in available_models:
                model_name = 'gemini-1.5-flash'
            elif 'models/gemini-pro' in available_models:
                model_name = 'gemini-pro'
            elif available_models:
                model_name = available_models[0].replace('models/', '') # Take first available
            
            print(f"Using Google AI Model: {model_name}")
            model = genai.GenerativeModel(model_name)
        except Exception as e:
             print(f"Error listing models (using default): {e}")
             model = genai.GenerativeModel('gemini-1.5-flash')

        prompt = f"""
        Analyze the following resume text.
        
        Resume Text:
        {text[:10000]}

        Return ONLY a raw JSON object with this exact structure. Do not use Markdown formatting.
        Ensure "atsIssues", "strengths", and "improvements" contain SHORT, CONCISE bullet points (max 15 words each).
        {{
            "fileName": "{filename}",
            "score": <integer 0-100>,
            "rating": "<string: Needs Improvement | Good | Excellent>",
            "atsScore": <integer 0-100>,
            "atsIssues": ["<short string>", "<short string>"],
            "strengths": ["<short string>", "<short string>"],
            "improvements": ["<short string>", "<short string>"],
            "suggestions": [
                {{ "id": 1, "title": "<string>", "priority": "<low|medium|high>", "summary": "<short string>", "details": "<short string>" }},
                {{ "id": 2, "title": "<string>", "priority": "<low|medium|high>", "summary": "<short string>", "details": "<short string>" }}
            ]
        }}
        """

        response = model.generate_content(prompt)
        
        # Clean response if it contains markdown
        response_text = response.text.strip()
        if response_text.startswith('```json'):
            response_text = response_text[7:-3]
        elif response_text.startswith('```'):
            response_text = response_text[3:-3]
            
        analysis_data = json.loads(response_text)
        
        # Save to Database if user is logged in
        user_id = request.form.get('user_id')
        if user_id:
            try:
                conn = get_db_connection()
                if conn:
                    cursor = conn.cursor()
                    query = "INSERT INTO analyses (user_id, filename, score, ats_score, raw_result) VALUES (%s, %s, %s, %s, %s)"
                    cursor.execute(query, (user_id, file.filename, analysis_data.get('score', 0), analysis_data.get('atsScore', 0), json.dumps(analysis_data)))
                    conn.commit()
                    cursor.close()
                    conn.close()
            except Exception as e:
                print(f"Error saving to DB: {e}")

        # Add filename to result
        analysis_data['fileName'] = file.filename

        return jsonify(analysis_data)

    except Exception as e:
        print(f"Gemini/JSON Error: {e}")
        # FALLBACK: Return Mock Data so the user Experience isn't broken
        print("Returning Fallback Mock Data due to AI Error")
        return jsonify({
            "fileName": filename,
            "score": 75,
            "rating": "Good (AI Fallback)",
            "atsScore": 70,
            "atsIssues": ["AI service unavailable - using fallback", "Check formatting manualy"],
            "strengths": ["Resume uploaded successfully", "Text extraction worked"],
            "improvements": ["Verify API Key configuration", "Ensure Google AI Studio quota is sufficient"],
            "suggestions": [
                { "id": 1, "title": "Check API Key", "priority": "high", "summary": "AI Access Error", "details": f"The system could not access Google AI. Error: {str(e)}" }
            ]
        })


@app.route('/dashboard-stats', methods=['GET'])
def dashboard_stats():
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify({"error": "User ID required"}), 400
    
    conn = get_db_connection()
    if not conn:
         return jsonify({"error": "Database error"}), 500
    
    try:
        cursor = conn.cursor(dictionary=True)
        
        # Get Totals
        cursor.execute("SELECT COUNT(*) as total, AVG(score) as avg_score FROM analyses WHERE user_id = %s", (user_id,))
        stats = cursor.fetchone()
        
        # Get Recent Activity
        cursor.execute("SELECT id, filename, score, created_at FROM analyses WHERE user_id = %s ORDER BY created_at DESC LIMIT 5", (user_id,))
        recent = cursor.fetchall()
        
        # Get Pass Rate (Score >= 70)
        cursor.execute("SELECT COUNT(*) as passed FROM analyses WHERE user_id = %s AND score >= 70", (user_id,))
        passed = cursor.fetchone()['passed']
        
        pass_rate = 0
        if stats['total'] > 0:
            pass_rate = int((passed / stats['total']) * 100)
            
        return jsonify({
            "totalAnalyzed": stats['total'],
            "averageScore": int(stats['avg_score'] or 0),
            "passRate": pass_rate,
            "recentActivity": recent
        }), 200
        
    except Error as e:
        return jsonify({"error": str(e)}), 500
    finally:
        cursor.close()
        conn.close()



if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    app.run(debug=True, host='0.0.0.0', port=port)
