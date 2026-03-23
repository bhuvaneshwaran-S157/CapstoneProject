import React, { useState } from 'react';
import { Mic, CheckCircle } from 'lucide-react';
import client from '../../api/client';

const sampleQuestions = [
  "Tell me about yourself and your interest in product management.",
  "How would you prioritize features for a new product?",
  "Describe a time when you had to make a difficult decision with limited data.",
  "How do you handle conflicting feedback from stakeholders?",
  "What metrics would you track for a social media app?",
];

function MockInterview({ userId }) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [sessionLog, setSessionLog] = useState([]);
  const [showReport, setShowReport] = useState(false);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) return;
    setLoading(true);

    try {
      const response = await client.post('/ai/interview/feedback', {
        student_id: userId,
        question: sampleQuestions[currentQuestion],
        answer: answer,
      });

      setFeedback(response.data);
      setSessionLog([...sessionLog, { question: sampleQuestions[currentQuestion], answer, feedback: response.data }]);
    } catch (error) {
      console.error('Error getting feedback:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (currentQuestion < sampleQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setAnswer('');
      setFeedback(null);
    } else {
      generateReport();
    }
  };

  const generateReport = async () => {
    setLoading(true);
    try {
      const response = await client.post('/ai/interview/report', {
        student_id: userId,
        session_log: sessionLog,
      });
      setReport(response.data);
      setShowReport(true);
    } catch (error) {
      console.error('Error generating report:', error);
    } finally {
      setLoading(false);
    }
  };

  if (showReport && report) {
    return (
      <div className="p-8">
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-blue-900 mb-6">Interview Performance Report</h1>
          
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold">Overall Score</h2>
              <div className="text-4xl font-bold text-orange-500">{report.overall_score}/100</div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div className="bg-orange-500 h-4 rounded-full" style={{ width: `${report.overall_score}%` }}></div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="text-xl font-semibold text-green-700 mb-3">Strengths</h3>
              <ul className="space-y-2">
                {report.strengths?.map((strength, idx) => (
                  <li key={idx} className="flex items-start">
                    <CheckCircle size={20} className="text-green-500 mr-2 mt-1" />
                    <span>{strength}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xl font-semibold text-orange-700 mb-3">Areas for Improvement</h3>
              <ul className="space-y-2">
                {report.improvements?.map((improvement, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-orange-500 mr-2">•</span>
                    <span>{improvement}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mb-8">
            <h3 className="text-xl font-semibold mb-4">Question-wise Scores</h3>
            <div className="space-y-3">
              {report.question_scores?.map((qs, idx) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm">{qs.question}</span>
                  <span className="font-semibold text-orange-500">{qs.score}/10</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="text-xl font-semibold text-blue-900 mb-2">Recommendation</h3>
            <p className="text-gray-700">{report.recommendation}</p>
          </div>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition"
          >
            Start New Interview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-blue-900 mb-6">AI Mock Interview</h1>
        
        <div className="bg-white rounded-xl shadow-lg p-8">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-gray-600">Question {currentQuestion + 1} of {sampleQuestions.length}</span>
              <div className="flex gap-2">
                {sampleQuestions.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-3 h-3 rounded-full ${
                      idx < currentQuestion ? 'bg-green-500' : idx === currentQuestion ? 'bg-orange-500' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800">{sampleQuestions[currentQuestion]}</h2>
          </div>

          <div className="mb-6">
            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer here..."
              className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              disabled={feedback !== null}
            />
          </div>

          {!feedback ? (
            <button
              onClick={handleSubmitAnswer}
              disabled={loading || !answer.trim()}
              className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition disabled:opacity-50"
            >
              {loading ? 'Analyzing...' : 'Submit Answer'}
            </button>
          ) : (
            <div className="space-y-4">
              <div className="bg-blue-50 p-6 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-xl font-semibold text-blue-900">Feedback</h3>
                  <span className="text-2xl font-bold text-orange-500">{feedback.score}/10</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="font-medium text-gray-700">Tone & Communication:</p>
                    <p className="text-gray-600">{feedback.tone_feedback}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Content Quality:</p>
                    <p className="text-gray-600">{feedback.content_feedback}</p>
                  </div>
                  <div>
                    <p className="font-medium text-gray-700">Suggestion:</p>
                    <p className="text-gray-600">{feedback.suggestion}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleNext}
                className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition"
              >
                {currentQuestion < sampleQuestions.length - 1 ? 'Next Question' : 'Generate Report'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MockInterview;
