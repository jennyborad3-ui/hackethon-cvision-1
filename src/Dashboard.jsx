import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    TrendingUp, FileText, CheckCircle, Clock,
    ArrowUpRight, Users, Activity
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts';
import API_BASE_URL from './config';

const Dashboard = () => {
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            navigate('/login');
            return;
        }

        const userData = JSON.parse(storedUser);
        setUser(userData);
        fetchStats(userData.id);
    }, [navigate]);

    const fetchStats = async (userId) => {
        try {
            const response = await fetch(`${API_BASE_URL}/dashboard-stats?user_id=${userId}`);
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            }
        } catch (error) {
            console.error("Error fetching stats:", error);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    // Use stats or defaults
    const displayStats = stats || {
        totalAnalyzed: 0,
        averageScore: 0,
        passRate: 0,
        recentActivity: []
    };

    // Chart Data (Mock for now, typically needs trend endpoint)
    const activityData = [
        { name: 'Mon', score: 65 },
        { name: 'Tue', score: 72 },
        { name: 'Wed', score: 68 },
        { name: 'Thu', score: 85 },
        { name: 'Fri', score: 78 },
        { name: 'Sat', score: 90 },
        { name: 'Sun', score: 82 },
    ];

    return (
        <div className="dashboard-container">
            <div className="header-actions">
                <div>
                    <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Dashboard</h1>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>Welcome back, <span className="text-gradient">{user.username}</span>! Here's your performance overview.</p>
                </div>
                <button className="btn-primary" style={{ width: 'auto', padding: '0.8rem 2rem' }} onClick={() => navigate('/analyze')}>
                    New Analysis
                </button>
            </div>

            {/* Overview Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div className="stat-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                        <div style={{ background: 'rgba(6, 182, 212, 0.15)', padding: '1rem', borderRadius: '12px', color: 'var(--accent-cyan)' }}>
                            <FileText size={28} />
                        </div>
                        <span style={{ color: 'var(--success)', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.25rem', fontWeight: '600', background: 'rgba(16, 185, 129, 0.1)', padding: '0.25rem 0.5rem', borderRadius: '20px' }}>
                            <TrendingUp size={14} /> Live
                        </span>
                    </div>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '0.5rem', lineHeight: 1 }}>{displayStats.totalAnalyzed}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Total Resumes Analyzed</div>
                </div>

                <div className="stat-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                        <div style={{ background: 'rgba(234, 179, 8, 0.15)', padding: '1rem', borderRadius: '12px', color: '#eab308' }}>
                            <Activity size={28} />
                        </div>
                    </div>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '0.5rem', lineHeight: 1 }}>{displayStats.averageScore}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Average Score</div>
                </div>

                <div className="stat-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                        <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '1rem', borderRadius: '12px', color: '#10b981' }}>
                            <CheckCircle size={28} />
                        </div>
                    </div>
                    <div style={{ fontSize: '3rem', fontWeight: 'bold', marginBottom: '0.5rem', lineHeight: 1 }}>{displayStats.passRate}%</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Pass Rate (≥70)</div>
                </div>
            </div>

            {/* Analytics Charts & Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '2rem', fontSize: '1.25rem' }}>Score Trend (Last 7 Days)</h3>
                    <div style={{ width: '100%', height: 320 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={activityData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                                <XAxis dataKey="name" stroke="var(--text-secondary)" tickLine={false} axisLine={false} dy={10} />
                                <YAxis stroke="var(--text-secondary)" tickLine={false} axisLine={false} dx={-10} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--glass-border)', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' }}
                                    itemStyle={{ color: 'var(--text-primary)' }}
                                    labelStyle={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}
                                />
                                <Line type="monotone" dataKey="score" stroke="var(--accent-cyan)" strokeWidth={4} dot={{ r: 4, fill: 'var(--bg-primary)', strokeWidth: 2 }} activeDot={{ r: 8 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '2rem' }}>
                    <h3 style={{ marginBottom: '2rem', fontSize: '1.25rem' }}>Resume Breakdown</h3>
                    <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '1.5rem', borderRadius: '12px', borderLeft: '4px solid var(--accent-cyan)', marginBottom: '2rem' }}>
                        <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.6 }}>
                            Based on your recent analysis, your technical validation is strong. Focus on improving <strong style={{ color: '#eab308' }}>layout consistency</strong> for better ATS parsing.
                        </p>
                    </div>
                </div>
            </div>

            {/* Recent Activity List */}
            <div className="glass-card" style={{ padding: '2rem' }}>
                <h3 className="mb-4" style={{ fontSize: '1.25rem' }}>Recent Activity</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {displayStats.recentActivity.length > 0 ? (
                        displayStats.recentActivity.map((item) => (
                            <div key={item.id} className="suggestion-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '1rem', margin: 0, justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
                                        <FileText size={24} color="var(--accent-violet)" />
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '1.05rem', marginBottom: '0.25rem' }}>{item.filename}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Analyzed on {new Date(item.created_at).toLocaleDateString()}</div>
                                    </div>
                                </div>
                                <div className="tag" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', padding: '0.5rem 1rem' }}>
                                    Score: {item.score}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '2rem' }}>No recent activity found. Start your first analysis!</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
