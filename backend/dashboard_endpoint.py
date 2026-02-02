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
