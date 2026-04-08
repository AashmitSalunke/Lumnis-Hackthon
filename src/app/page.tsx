"use client";

import { useState } from "react";
import { Search, Bug, Play, Sparkles, MessageSquareWarning, Code2 } from "lucide-react";

type Review = {
  id: string;
  userName: string;
  text: string;
  score: number;
  date: string;
};

export default function Home() {
  const [appId, setAppId] = useState("");
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appId) return;

    setLoading(true);
    setReviews([]);
    setSelectedReview(null);
    setAiAnalysis("");

    try {
      const res = await fetch(`/api/reviews?appId=${encodeURIComponent(appId)}`);
      const data = await res.json();
      if (data.reviews) {
        setReviews(data.reviews);
      } else {
        alert(data.error || "Failed to fetch reviews");
      }
    } catch (error) {
      console.error(error);
      alert("Error fetching reviews");
    } finally {
      setLoading(false);
    }
  };

  const handleSelectReview = async (review: Review) => {
    setSelectedReview(review);
    setIsAnalyzing(true);
    setAiAnalysis("");

    try {
      const res = await fetch(`/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reviewText: review.text, appId }),
      });
      const data = await res.json();
      
      if (data.analysis) {
        setAiAnalysis(data.analysis);
      } else {
        setAiAnalysis("Failed to generate analysis. " + (data.error || ""));
      }
    } catch (error) {
      console.error(error);
      setAiAnalysis("Error communicating with AI service.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Helper to safely render markdown without a complex library for simplicity
  // In a real app we'd use react-markdown
  const renderSimpleMarkdown = (text: string) => {
    const lines = text.split('\n');
    let inCodeBlock = false;
    let codeContent = '';

    const elements = lines.map((line, index) => {
      if (line.startsWith('```')) {
        if (inCodeBlock) {
          inCodeBlock = false;
          const content = codeContent;
          codeContent = '';
          return <pre key={index}><code>{content}</code></pre>;
        } else {
          inCodeBlock = true;
          return null;
        }
      }

      if (inCodeBlock) {
        codeContent += line + '\n';
        return null;
      }

      if (line.startsWith('### ')) return <h3 key={index}>{line.replace('### ', '')}</h3>;
      if (line.startsWith('## ')) return <h3 key={index}>{line.replace('## ', '')}</h3>;
      if (line.startsWith('# ')) return <h3 key={index}>{line.replace('# ', '')}</h3>;
      
      if (line.startsWith('- ')) return <li key={index}>{line.replace('- ', '')}</li>;
      if (line.startsWith('* ')) return <li key={index}>{line.replace('* ', '')}</li>;

      // Replace bold text **bold** with <strong>bold</strong>
      let parts = line.split(/(\*\*.*?\*\*)/g);
      const renderedLine = parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return part;
      });

      return line.trim() ? <p key={index}>{renderedLine}</p> : <br key={index} />;
    });

    return elements.filter(Boolean);
  };

  return (
    <main className="MainContainer">
      <div className="Header">
        <h1>Play Store Bug Tracker UI</h1>
        <p>AI-Powered Code Review and Bug Triage tool</p>
      </div>

      <div className="SearchSection">
        <form onSubmit={handleSearch} className="SearchForm">
          <input
            type="text"
            className="SearchInput"
            placeholder="Enter App ID (e.g., com.facebook.orca)"
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
          />
          <button type="submit" className="SearchButton" disabled={loading}>
            {loading ? <div className="Loader" /> : <><Search size={20} /> Fetch</>}
          </button>
        </form>
      </div>

      <div className="Dashboard">
        {/* Left Panel: Reviews */}
        <div className="Panel">
          <div className="PanelHeader">
            <MessageSquareWarning size={24} color="var(--warning-color)" />
            <h2>Negative Reviews</h2>
          </div>
          
          {loading ? (
            <div className="EmptyState">
              <div className="Loader" style={{ borderColor: 'rgba(255,255,255,0.1)', borderTopColor: 'var(--accent-color)', width: '3rem', height: '3rem', borderWidth: '4px' }} />
              <p style={{ marginTop: '1rem' }}>Scraping recent reviews...</p>
            </div>
          ) : reviews.length > 0 ? (
            <div className="ReviewsList">
              {reviews.map((r) => (
                <div 
                  key={r.id} 
                  className={`ReviewCard ${selectedReview?.id === r.id ? 'active' : ''}`}
                  onClick={() => handleSelectReview(r)}
                >
                  <div className="ReviewHeader">
                    <div className="ReviewAuthor">{r.userName}</div>
                    <div className="ReviewRating">
                      {'★'.repeat(r.score)}{'☆'.repeat(5 - r.score)}
                    </div>
                  </div>
                  <div className="ReviewDate">{r.date || 'Recent'}</div>
                  <div className="ReviewText">{r.text}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="EmptyState">
              <Bug size={48} />
              <h3>No reviews found</h3>
              <p>Search for an app to fetch its recent 1-star & 2-star reviews</p>
            </div>
          )}
        </div>

        {/* Right Panel: AI Analysis */}
        <div className="Panel">
          <div className="PanelHeader">
            <Sparkles size={24} color="#a5b4fc" />
            <h2>AI Fix Suggestion</h2>
          </div>

          <div className="AnalysisContent">
            {!selectedReview ? (
              <div className="EmptyState">
                <Code2 size={48} />
                <h3>Select a review</h3>
                <p>Click on a negative review to generate potential code fixes and root-cause analysis.</p>
              </div>
            ) : isAnalyzing ? (
              <div className="EmptyState">
                <div className="Loader" style={{ borderColor: 'rgba(255,255,255,0.1)', borderTopColor: '#a5b4fc', width: '3rem', height: '3rem', borderWidth: '4px' }} />
                <p style={{ marginTop: '1rem' }}>Gemini is analyzing the report...</p>
              </div>
            ) : (
              <div className="MarkdownViewer">
                {renderSimpleMarkdown(aiAnalysis)}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
