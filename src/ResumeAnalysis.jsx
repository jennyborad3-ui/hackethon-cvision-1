import React, { useState } from 'react';
import { UploadCloud, File } from 'lucide-react';
import AnalysisResult from './AnalysisResult';
import API_BASE_URL from './config';

const ResumeAnalysis = () => {
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleAnalyze = async () => {
        if (!file) return;
        setAnalyzing(true);

        const storedUser = localStorage.getItem('user');
        const userData = storedUser ? JSON.parse(storedUser) : null;

        const formData = new FormData();
        formData.append('file', file);
        if (userData) {
            formData.append('user_id', userData.id);
        }

        try {
            const response = await fetch(`${API_BASE_URL}/analyze`, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Analysis failed');
            }

            const data = await response.json();
            setAnalysisResult(data);
        } catch (error) {
            console.error("Analysis Error:", error);
            alert(`Analysis Failed: ${error.message}`);
        } finally {
            setAnalyzing(false);
        }
    };

    if (analysisResult) {
        return <AnalysisResult result={analysisResult} onRestart={() => { setAnalysisResult(null); setFile(null); }} />;
    }

    return (
        <div>
            <div className="header-actions">
                <h1 style={{ fontSize: '2.5rem' }}>Resume Analysis</h1>
            </div>

            <div className="glass-card animate-fade-in" style={{ padding: '3rem' }}>
                <h3 className="mb-4" style={{ fontSize: '1.5rem' }}>Upload Resume</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '2.5rem', fontSize: '1.1rem', maxWidth: '600px' }}>
                    Upload your resume (PDF or DOCX) to get instant AI-powered feedback on <span className="text-gradient">formatting</span>, <span className="text-gradient">keywords</span>, and <span className="text-gradient">content</span>.
                </p>

                <div
                    className={`upload-zone ${dragActive ? 'active' : ''}`}
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                >
                    <input
                        type="file"
                        id="file-upload"
                        style={{ display: 'none' }}
                        onChange={handleChange}
                        accept=".pdf,.docx,.doc"
                    />

                    {!file ? (
                        <>
                            <div style={{ background: 'rgba(6, 182, 212, 0.1)', padding: '1.5rem', borderRadius: '50%', marginBottom: '1rem', color: 'var(--accent-cyan)' }}>
                                <UploadCloud size={64} />
                            </div>
                            <div>
                                <p style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                                    Drag & drop your resume here
                                </p>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>or click to browse from your computer</p>
                            </div>
                            <label htmlFor="file-upload" className="btn-primary" style={{ display: 'inline-block', width: 'auto', cursor: 'pointer', padding: '0.8rem 2.5rem' }}>
                                Browse Files
                            </label>
                        </>
                    ) : (
                        <div style={{ textAlign: 'center', width: '100%', maxWidth: '500px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', color: 'var(--accent-violet)', background: 'rgba(139, 92, 246, 0.1)', padding: '2rem', borderRadius: '16px' }}>
                                <File size={64} />
                            </div>
                            <p style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '2rem', color: 'var(--text-primary)' }}>{file.name}</p>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                                <button
                                    className="btn-primary"
                                    onClick={handleAnalyze}
                                    disabled={analyzing}
                                    style={{ opacity: analyzing ? 0.7 : 1, width: 'auto' }}
                                >
                                    {analyzing ? 'Analyzing...' : 'Start Analysis'}
                                </button>
                                <button
                                    onClick={() => setFile(null)}
                                    style={{
                                        background: 'transparent',
                                        border: '1px solid var(--glass-border)',
                                        color: 'var(--text-secondary)',
                                        padding: '0.75rem 1.5rem',
                                        borderRadius: '12px',
                                        cursor: 'pointer',
                                        transition: 'all 0.3s'
                                    }}
                                    onMouseOver={(e) => e.target.style.borderColor = 'var(--error)'}
                                    onMouseOut={(e) => e.target.style.borderColor = 'var(--glass-border)'}
                                >
                                    Remove
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ResumeAnalysis;
