import { useEffect, useState } from 'react';
import { Bot, Send, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { patientNavItems } from '../../utils/patientNavItems';
import api from '../../api/client';

const SUGGESTED_QUESTIONS = [
  'I have a mild fever and body ache since yesterday.',
  'What should I prepare before a video consultation?',
  'I have a skin rash on my arm and want a doctor to review it.',
];

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Hello! I am the Rural2Pharma Health Assistant. Ask me general health questions, symptom explanations, or how to prepare for your doctor consultation. Remember, I provide general health information only — not a medical diagnosis.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // Direct symptom submission state
  const [duration, setDuration] = useState('');
  const [severity, setSeverity] = useState('Mild');
  const [submissions, setSubmissions] = useState([]);
  const [submitMsg, setSubmitMsg] = useState('');

  useEffect(() => {
    api
      .get('/symptoms')
      .then((res) => setSubmissions(res.data.submissions || []))
      .catch(() => {});
  }, []);

  const handleSend = async (textToSend = input) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const updatedMessages = [...messages, { role: 'user', text: trimmed }];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const history = updatedMessages.slice(1, -1).slice(-10);
      const { data } = await api.post('/ai/chat', {
        message: trimmed,
        history,
      });
      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply }]);
    } catch (err) {
      const errMsg =
        err.response?.data?.message ||
        'Unable to reach the assistant service. Please try again or submit your symptoms below for doctor review.';
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: errMsg,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        role: 'assistant',
        text: 'Conversation cleared. Describe your symptoms or submit them below for doctor review.',
      },
    ]);
  };

  const handleSaveSymptoms = async (e) => {
    e.preventDefault();
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.text || input;
    if (!lastUserMsg.trim()) {
      setSubmitMsg('Please enter or send a symptom description first.');
      return;
    }

    try {
      const { data } = await api.post('/symptoms', {
        symptomsText: lastUserMsg,
        duration,
        severity,
      });
      setSubmissions((prev) => [data.submission, ...prev]);
      setSubmitMsg('Symptoms saved for doctor review.');
      setDuration('');
    } catch (err) {
      setSubmitMsg(err.response?.data?.message || 'Failed to save symptoms.');
    }
  };

  return (
    <DashboardLayout navItems={patientNavItems} title="AI Health Assistant">
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chat Interface */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-sm text-navy-900">Rural2Pharma Health Assistant</h2>
                <p className="text-xs text-emerald-600 font-medium">
                  Powered by Google Gemini AI
                </p>
              </div>
            </div>
            <button
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Clear
            </button>
          </div>

          <div className="p-3 bg-amber-50 border-b border-amber-100 flex items-center gap-2 text-xs text-amber-800">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              This assistant does not provide a medical diagnosis. Submit your symptoms for a
              qualified doctor to review.
            </span>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-br-sm'
                      : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="px-4 py-2.5 rounded-2xl bg-slate-100 text-slate-500 text-sm">
                  Thinking...
                </div>
              </div>
            )}
          </div>

          {/* Suggested Questions */}
          <div className="px-4 py-2 border-t border-slate-100 flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSend(q)}
                className="text-xs px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-4 border-t border-slate-200 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe your symptoms..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Submit Symptoms for Doctor Review */}
        <div className="space-y-6">
          <form
            onSubmit={handleSaveSymptoms}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
          >
            <h3 className="font-bold text-navy-900">Submit Symptoms for Doctor Review</h3>
            <p className="text-xs text-slate-500">
              Saves your latest symptom description to your medical record for doctors to review.
            </p>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Duration</label>
              <input
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="e.g., 2 days"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                <option value="Mild">Mild</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800 cursor-pointer"
            >
              Save Symptoms
            </button>
            {submitMsg && (
              <p className="text-xs text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {submitMsg}
              </p>
            )}
          </form>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-navy-900 mb-3 text-sm">Recent Submissions</h3>
            {submissions.length === 0 ? (
              <p className="text-xs text-slate-500">No symptom submissions yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-60 overflow-y-auto">
                {submissions.map((s) => (
                  <div key={s._id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <p className="text-xs text-slate-800 font-medium">{s.symptomsText}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      {s.severity} • {s.aiStatus}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
