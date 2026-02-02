import React, { useState } from 'react';
import {
    Download, RotateCcw, ShieldCheck, AlertCircle, CheckCircle,
    Lightbulb, ChevronDown, ChevronUp
} from 'lucide-react';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';

const AnalysisResult = ({ result, onRestart }) => {
    const [expandedId, setExpandedId] = useState(null);

    const toggleExpand = (id) => {
        setExpandedId(expandedId === id ? null : id);
    };



    const handleExport = () => {
        const doc = new Document({
            sections: [
                {
                    properties: {},
                    children: [
                        new Paragraph({
                            text: "Resume Analysis Report",
                            heading: HeadingLevel.TITLE,
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 300 },
                        }),
                        new Paragraph({
                            text: `File Name: ${result.fileName}`,
                            alignment: AlignmentType.CENTER,
                            spacing: { after: 500 },
                        }),

                        // Scores
                        new Paragraph({
                            text: "Analysis Summary",
                            heading: HeadingLevel.HEADING_1,
                            spacing: { before: 300, after: 200 },
                        }),
                        new Paragraph({
                            children: [
                                new TextRun({ text: "Resume Score: ", bold: true }),
                                new TextRun(`${result.score} / 100 (${result.rating})`),
                            ],
                        }),
                        new Paragraph({
                            children: [
                                new TextRun({ text: "ATS Compatibility: ", bold: true }),
                                new TextRun(`${result.atsScore}%`),
                            ],
                            spacing: { after: 300 },
                        }),

                        // Strengths
                        new Paragraph({
                            text: "Key Strengths",
                            heading: HeadingLevel.HEADING_2,
                            spacing: { before: 200, after: 100 },
                        }),
                        ...result.strengths.map(strength =>
                            new Paragraph({
                                text: `• ${strength}`,
                                spacing: { after: 50 },
                            })
                        ),

                        // Improvements (Weaknesses)
                        new Paragraph({
                            text: "Areas to Improve",
                            heading: HeadingLevel.HEADING_2,
                            spacing: { before: 300, after: 100 },
                        }),
                        ...result.improvements.map(item =>
                            new Paragraph({
                                text: `• ${item}`,
                                spacing: { after: 50 },
                            })
                        ),

                        // Detailed Suggestions
                        new Paragraph({
                            text: "Actionable Suggestions",
                            heading: HeadingLevel.HEADING_2,
                            spacing: { before: 300, after: 100 },
                        }),
                        ...result.suggestions.flatMap(s => [
                            new Paragraph({
                                children: [
                                    new TextRun({ text: `${s.title} (${s.priority.toUpperCase()})`, bold: true }),
                                ],
                                spacing: { before: 100 },
                            }),
                            new Paragraph({
                                text: s.details,
                                spacing: { after: 100 },
                            }),
                        ]),
                    ],
                },
            ],
        });

        Packer.toBlob(doc).then((blob) => {
            saveAs(blob, `Resume_Analysis_${result.fileName}.docx`);
        });
    };

    return (
        <div className="animate-fade-in">
            <div className="result-header">
                <div>

                    <h2 style={{ marginBottom: 0 }}>Resume Analysis Results</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Analysis for: {result.fileName}</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        className="btn-primary"
                        onClick={handleExport}
                        style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-color)', color: 'var(--text-color)' }}
                    >
                        <Download size={18} style={{ marginRight: '0.5rem' }} /> Export Report
                    </button>
                    <button className="btn-primary" onClick={onRestart}>
                        <RotateCcw size={18} style={{ marginRight: '0.5rem' }} /> Analyze New
                    </button>
                </div>
            </div>

            <div className="result-grid">
                {/* Score Card */}
                {/* Score Card */}
                <div className="card text-center" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <div style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '1.5rem', fontWeight: '500' }}>Overall Score</div>

                    <div style={{ position: 'relative', height: '2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '1rem', overflow: 'hidden', marginBottom: '1rem' }}>
                        <div
                            style={{
                                width: `${result.score}%`,
                                height: '100%',
                                background: 'linear-gradient(90deg, var(--accent-cyan), var(--accent-violet))',
                                borderRadius: '1rem',
                                transition: 'width 1.5s ease-out'
                            }}
                        ></div>
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', color: '#fff', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
                            {result.score} / 100
                        </div>
                    </div>

                    <div style={{ marginTop: '0.5rem', fontWeight: 'bold', fontSize: '1.5rem' }}>
                        <span className="text-gradient">{result.rating}</span>
                    </div>
                </div>

                {/* ATS Compatibility */}
                <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                        <div className="bg-primary-light" style={{ padding: '0.5rem', borderRadius: '0.5rem', background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary-color)' }}>
                            <ShieldCheck size={24} />
                        </div>
                        <div>
                            <div style={{ fontWeight: 'bold' }}>ATS Compatibility</div>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Applicant Tracking System Score</div>
                        </div>
                    </div>

                    <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                        {result.atsScore}% <span style={{ fontSize: '1rem', fontWeight: 'normal', color: '#2dd4bf' }}>Good</span>
                    </div>

                    <div className="progress-bar-container">
                        <div className="progress-bar-fill" style={{ width: `${result.atsScore}%` }}></div>
                    </div>

                    <div style={{ marginTop: '1.5rem' }}>
                        <div style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.75rem', color: 'var(--text-muted)' }}>Things to improve:</div>
                        {result.atsIssues.map((issue, index) => (
                            <div key={index} className="list-item" style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                <AlertCircle size={16} className="text-orange list-icon" />
                                {issue}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="result-grid">
                {/* Strengths */}
                <div className="card" style={{ background: 'rgba(45, 212, 191, 0.05)', borderColor: 'rgba(45, 212, 191, 0.2)' }}>
                    <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="bg-teal-light" style={{ padding: '0.4rem', borderRadius: '0.4rem', display: 'flex' }}>
                            <CheckCircle size={20} className="text-teal" />
                        </div>
                        Strengths
                    </h3>
                    {result.strengths.map((item, index) => (
                        <div key={index} className="list-item">
                            <CheckCircle size={18} className="text-teal list-icon" />
                            <span style={{ color: 'var(--text-color)' }}>{item}</span>
                        </div>
                    ))}
                </div>

                {/* Areas to Improve */}
                <div className="card" style={{ background: 'rgba(251, 146, 60, 0.05)', borderColor: 'rgba(251, 146, 60, 0.2)' }}>
                    <h3 className="mb-4" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div className="bg-orange-light" style={{ padding: '0.4rem', borderRadius: '0.4rem', display: 'flex' }}>
                            <AlertCircle size={20} className="text-orange" />
                        </div>
                        Areas to Improve
                    </h3>
                    {result.improvements.map((item, index) => (
                        <div key={index} className="list-item">
                            <AlertCircle size={18} className="text-orange list-icon" />
                            <span style={{ color: 'var(--text-color)' }}>{item}</span>
                        </div>
                    ))}
                </div>
            </div>

            <h3 style={{ marginBottom: '1.5rem' }}>Personalized Suggestions</h3>
            <div>
                {result.suggestions.map((suggestion) => (
                    <div key={suggestion.id} className="suggestion-card" onClick={() => toggleExpand(suggestion.id)}>
                        <div className="suggestion-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '0.5rem', borderRadius: '50%', color: 'var(--primary-color)' }}>
                                    <Lightbulb size={20} />
                                </div>
                                <div>
                                    <div style={{ fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        {suggestion.title}
                                        <span className={`tag tag-${suggestion.priority}`}>{suggestion.priority}</span>
                                    </div>
                                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                        {expandedId === suggestion.id ? suggestion.details : suggestion.summary}
                                    </div>
                                </div>
                            </div>
                            {expandedId === suggestion.id ? <ChevronUp size={20} color="var(--text-muted)" /> : <ChevronDown size={20} color="var(--text-muted)" />}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AnalysisResult;
