import mysql.connector
from dotenv import load_dotenv
import os

load_dotenv()

DB_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'resume_analyzer')
}

def get_users():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        if conn.is_connected():
            cursor = conn.cursor(dictionary=True)
            cursor.execute("SELECT id, username, email, created_at FROM users")
            users = cursor.fetchall()
            
            print(f"{'ID':<5} {'Username':<20} {'Email':<30} {'Created At'}")
            print("-" * 75)
            for user in users:
                print(f"{user['id']:<5} {user['username']:<20} {user['email']:<30} {user['created_at']}")
                
            if not users:
                print("No users found in the database.")
                
            cursor.close()
            conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    get_users()
