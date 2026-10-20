/**
 * ============================================================================
 * FILE: frontend/src/App.jsx
 * ============================================================================
 * PURPOSE:
 *   Main React application component delivering a professional ChatGPT-style
 *   interface for the "Personal Doctor Assistant (AI Health Companion)".
 *
 * KEY FEATURES:
 *   1. Tri-Persona / Mode Architecture:
 *      - 👨‍⚕️ Dr. Sarah Collins, MD (Clinical Doctor Mode: structured, evidence-based triage)
 *      - 🧕 Ammi Jaan (Desi Ammi Mode: humorous Pakistani mother in Roman Urdu with totkay)
 *      - ⚡ Amazon Nova (Direct Mode: raw active foundation model without persona roleplay)
 *   2. ChatGPT UI Components:
 *      - Collapsible left sidebar with "+ New consultation" button and active consultation history.
 *      - Model Switcher dropdown in the top header with live persona temperature indicators.
 *      - 4-card suggestion grid on empty start screen.
 *      - Centered max-w-3xl reading column with clean markdown rendering.
 *      - Floating bottom composer with auto-resizing textarea and circular send button.
 *   3. Interactive Utilities:
 *      - Copy response to clipboard with feedback tooltip.
 *      - Speech Synthesis (Text-to-Speech) for audible responses.
 *      - Strictly isolated conversation threads per persona (Dr, Ammi, and Direct model never mix).
 *      - Grouped sidebar consultation sections with individual "+ New" buttons per mode.
 *      - LocalStorage persistence for multiple distinct consultation threads.
 * ============================================================================
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  PanelLeftClose,
  PanelLeft,
  SquarePen,
  ChevronDown,
  Stethoscope,
  ArrowUp,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  Info,
  Sparkles,
  Trash2,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Flame,
  Moon,
  Coffee,
  Pill,
  Share2
} from 'lucide-react';
import confetti from 'canvas-confetti';

// Pre-defined quick prompt cards (ChatGPT style 4-card grid)
const PROMPT_SUGGESTIONS = {
  clinical: [
    {
      title: "Migraine & Screen Fatigue",
      description: "Severe throbbing headache after prolonged 10-hour screen exposure.",
      prompt: "I have a severe throbbing headache behind my eyes, mild photophobia, and nausea after staring at computer monitors for 10 hours. What should I do?"
    },
    {
      title: "Late-Night Acid Reflux",
      description: "Substernal burning & epigastric pain following a 2 AM spicy meal.",
      prompt: "I am experiencing severe burning sensation in my chest and upper stomach after consuming a heavily spiced late-night meal around 2 AM."
    },
    {
      title: "Acute Odynophagia & Cough",
      description: "Scratchy throat, painful swallowing, and dry cough from cold fluids.",
      prompt: "I woke up with painful swallowing, a scratchy sore throat, and a ticklish dry cough after drinking refrigerated iced water yesterday."
    },
    {
      title: "Insomnia & Chronic Fatigue",
      description: "Disrupted sleep cycle, inability to sleep before 4 AM, daytime brain fog.",
      prompt: "I feel fatigued and weak throughout the day with cognitive brain fog, but I am unable to fall asleep before 4 AM due to erratic sleep schedules."
    }
  ],
  ammi: [
    {
      title: "Sar Dard (3 AM Mobile Ka Nateeja)",
      description: "Aankhein jal rahi hain aur sar phat raha hai reels dekhne ke baad.",
      prompt: "Ammi sar phat raha hai aur aankhein jal rahi hain... kal raat 3:30 baje tak mobile par reels dekh raha tha."
    },
    {
      title: "Pet Mein Aag (2 AM Spicy Roll)",
      description: "Hostel ke bahar spicy chicken roll & cold drink peene se jalan.",
      prompt: "Ammi pet mein shadeed marodh aur jalan ho rahi hai, raat ko hostel ke bahar spicy roll aur thandi cold drink pee thi."
    },
    {
      title: "Gala Kharab (Barfeela Paani)",
      description: "Gale mein kaante chubh rahe hain aur sookhi khansi shuru ho gayi.",
      prompt: "Ammi gale mein shadeed kharash hai aur khansi ho rahi hai, dhoop se aa kar fridge ka barfeela paani pee liya tha."
    },
    {
      title: "Jism Tootna & Thakan",
      description: "Subah 11 baje uthne ke bawajood kamzori aur neend na aana.",
      prompt: "Ammi poora jism toot raha hai, bilkul energy nahi hai aur raat ko dhang se neend bhi nahi aati."
    }
  ],
  direct: [
    {
      title: "Analyze Symptoms Objectively",
      description: "Get structured, scientific analysis of your symptoms from Nova.",
      prompt: "I am experiencing severe headache, photophobia, and eye fatigue after working 10 hours on a laptop. Please analyze potential causes and immediate remedies."
    },
    {
      title: "Evaluate Health Habits",
      description: "Evidence-based lifestyle advice on sleep, hydration, and nutrition.",
      prompt: "What are the most effective evidence-based daily habits to combat late-night insomnia and daytime fatigue?"
    },
    {
      title: "Food & Digestion Overview",
      description: "Understand gastric irritation, reflux, and digestion relief.",
      prompt: "Why does eating spicy food at 2 AM cause severe acid reflux and how can I relieve it naturally?"
    },
    {
      title: "Ask General AI Question",
      description: "Direct assistance on any health, wellness, or general topic.",
      prompt: "Explain how hydration and electrolyte balance affect mental clarity, recovery, and physical stamina."
    }
  ]
};

// Initial welcome greetings
const PERSONA_GREETINGS = {
  clinical: {
    avatar: '👨‍⚕️',
    name: 'Dr. Sarah Collins, MD',
    role: 'Clinical Physician & Evidence-Based AI',
    greeting: "How can I help you with your health today?",
    subtext: "Clinical symptom triage, differential educational insights, evidence-based supportive care, and emergency red flag indicators powered by AWS Bedrock."
  },
  ammi: {
    avatar: '🧕',
    name: 'Ammi Jaan (Home Doctor)',
    role: 'Pakistani Mother & Gold Medalist in Totkay',
    greeting: "Bolo mera bacha, aaj kya nayi museebat hai?",
    subtext: "Pehle dawat-e-roast (3 AM mobile phone & junk food), phir dil se maa ka pyaar, aur azmooda desi totkay (Kehwa, Joshanda, Ispaghol)."
  },
  direct: {
    avatar: '⚡',
    name: 'Amazon Nova (Direct Mode)',
    role: 'AWS Bedrock Foundation Model',
    greeting: "How can I assist you today?",
    subtext: "Direct, high-performance foundation model intelligence powered by Amazon Nova on AWS Bedrock without persona roleplay."
  }
};

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [persona, setPersona] = useState('clinical'); // 'clinical' | 'ammi'
  const [modelDropdownOpen, setModelDropdownOpen] = useState(false);
  const [showArchModal, setShowArchModal] = useState(false);
  const [backendHealth, setBackendHealth] = useState(null);

  // Chat Conversations State (Separate conversations per persona)
  const [conversations, setConversations] = useState(() => {
    const saved = localStorage.getItem('pda_conversations');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) { /* ignore */ }
    }
    return [
      {
        id: 'conv-clinical-default',
        title: 'Dr. Collins Consultation',
        persona: 'clinical',
        createdAt: new Date().toISOString(),
        messages: []
      },
      {
        id: 'conv-ammi-default',
        title: 'Ammi Jaan Consultation',
        persona: 'ammi',
        createdAt: new Date().toISOString(),
        messages: []
      },
      {
        id: 'conv-direct-default',
        title: 'Direct Nova Consultation',
        persona: 'direct',
        createdAt: new Date().toISOString(),
        messages: []
      }
    ];
  });

  const [activeConvId, setActiveConvId] = useState(() => {
    return conversations[0]?.id || 'conv-clinical-default';
  });

  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [ttsSpeakingId, setTtsSpeakingId] = useState(null);
  const [feedbackState, setFeedbackState] = useState({}); // { [msgId]: 'up' | 'down' }

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const dropdownRef = useRef(null);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem('pda_conversations', JSON.stringify(conversations));
  }, [conversations]);

  // Current active conversation
  const currentConv = conversations.find(c => c.id === activeConvId) || conversations[0];
  const messages = currentConv?.messages || [];

  // Grouped conversations strictly separated by persona
  const clinicalConvs = conversations.filter(c => c.persona === 'clinical');
  const ammiConvs = conversations.filter(c => c.persona === 'ammi');
  const directConvs = conversations.filter(c => c.persona === 'direct');

  // Auto scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
    }
  }, [inputValue]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setModelDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch backend status
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          setBackendHealth(data);
        }
      } catch (e) {
        console.warn('Backend status check failed:', e);
      }
    };
    fetchStatus();
  }, []);

  // Keyboard shortcut: Cmd/Ctrl + N for new chat
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSidebarOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Create New Chat (Strictly tied to a specific persona)
  const handleNewChat = (targetPersona = persona) => {
    const newId = `conv-${targetPersona}-${Date.now()}`;
    const defaultTitle = targetPersona === 'clinical'
      ? 'Dr. Collins Consultation'
      : targetPersona === 'ammi'
        ? 'Ammi Jaan Consultation'
        : 'Direct Nova Consultation';

    const newConv = {
      id: newId,
      title: defaultTitle,
      persona: targetPersona,
      createdAt: new Date().toISOString(),
      messages: []
    };
    setConversations(prev => [newConv, ...prev]);
    setActiveConvId(newId);
    setPersona(targetPersona);
    setInputValue('');
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setTtsSpeakingId(null);
    }
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  // Switch Active Conversation
  const handleSelectConv = (convId) => {
    setActiveConvId(convId);
    const selected = conversations.find(c => c.id === convId);
    if (selected?.persona) {
      setPersona(selected.persona);
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setTtsSpeakingId(null);
    }
  };

  // Delete Conversation
  const handleDeleteConv = (e, convId) => {
    e.stopPropagation();
    const targetToDelete = conversations.find(c => c.id === convId);
    const targetPersona = targetToDelete?.persona || persona;
    const updated = conversations.filter(c => c.id !== convId);

    if (updated.length === 0) {
      const fresh = {
        id: `conv-${targetPersona}-${Date.now()}`,
        title: targetPersona === 'clinical' ? 'Dr. Collins Consultation' : targetPersona === 'ammi' ? 'Ammi Jaan Consultation' : 'Direct Nova Consultation',
        persona: targetPersona,
        createdAt: new Date().toISOString(),
        messages: []
      };
      setConversations([fresh]);
      setActiveConvId(fresh.id);
      setPersona(targetPersona);
    } else {
      setConversations(updated);
      if (activeConvId === convId) {
        // Switch to another conversation of the same persona if available, or first available
        const samePersonaConv = updated.find(c => c.persona === targetPersona) || updated[0];
        setActiveConvId(samePersonaConv.id);
        setPersona(samePersonaConv.persona || 'clinical');
      }
    }
  };

  // Switch Persona: ALWAYS switches to that persona's dedicated conversation thread
  const handleSwitchPersona = (newPersona) => {
    setPersona(newPersona);
    setModelDropdownOpen(false);

    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setTtsSpeakingId(null);
    }

    // Look for an existing conversation dedicated to this persona
    const matchingConv = conversations.find(c => c.persona === newPersona);

    if (matchingConv) {
      setActiveConvId(matchingConv.id);
    } else {
      // Create a fresh dedicated conversation for this persona
      const newId = `conv-${newPersona}-${Date.now()}`;
      const defaultTitle = newPersona === 'clinical'
        ? 'Dr. Collins Consultation'
        : newPersona === 'ammi'
          ? 'Ammi Jaan Consultation'
          : 'Direct Nova Consultation';

      const freshConv = {
        id: newId,
        title: defaultTitle,
        persona: newPersona,
        createdAt: new Date().toISOString(),
        messages: []
      };

      setConversations(prev => [freshConv, ...prev]);
      setActiveConvId(newId);
    }
  };

  // Copy message
  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Text To Speech
  const handleToggleTTS = (text, id) => {
    if (!window.speechSynthesis) return;

    if (ttsSpeakingId === id) {
      window.speechSynthesis.cancel();
      setTtsSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();

    const clean = text
      .replace(/###/g, '')
      .replace(/\*\*/g, '')
      .replace(/[-*#]/g, '')
      .trim();

    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.rate = persona === 'ammi' ? 1.05 : 0.95;
    utterance.pitch = persona === 'ammi' ? 1.15 : 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (persona === 'ammi') {
      const naturalVoice = voices.find(v => v.lang.includes('ur') || v.lang.includes('hi') || v.name.includes('India'));
      if (naturalVoice) utterance.voice = naturalVoice;
    }

    utterance.onend = () => setTtsSpeakingId(null);
    utterance.onerror = () => setTtsSpeakingId(null);

    window.speechSynthesis.speak(utterance);
    setTtsSpeakingId(id);
  };

  // Thumbs feedback
  const handleFeedback = (msgId, type) => {
    setFeedbackState(prev => ({
      ...prev,
      [msgId]: prev[msgId] === type ? null : type
    }));
  };

  // Submit Prompt
  const handleSendMessage = async (textToSend) => {
    const query = typeof textToSend === 'string' ? textToSend : inputValue;
    if (!query.trim() || loading) return;

    const activePersona = currentConv?.persona || persona;

    const userMessageId = `user-${Date.now()}`;
    const userMsg = {
      id: userMessageId,
      role: 'user',
      persona: activePersona,
      content: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Update conversation title if first message
    const newTitle = messages.length === 0 ? query.trim().slice(0, 32) + (query.length > 32 ? '...' : '') : currentConv.title;

    const updatedMessages = [...messages, userMsg];

    setConversations(prev => prev.map(c => {
      if (c.id === activeConvId) {
        return {
          ...c,
          title: newTitle,
          persona: activePersona,
          messages: updatedMessages
        };
      }
      return c;
    }));

    setInputValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setLoading(true);

    try {
      // Build conversation history for API
      const historyPayload = messages.slice(-6).map(m => ({
        role: m.role,
        content: m.content
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query.trim(),
          persona: activePersona,
          history: historyPayload
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to communicate with AWS Bedrock API');
      }

      const botMsg = {
        id: `bot-${Date.now()}`,
        role: 'assistant',
        persona: activePersona,
        content: data.reply,
        modelUsed: data.modelUsed,
        isSimulated: data.isSimulated,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setConversations(prev => prev.map(c => {
        if (c.id === activeConvId) {
          return {
            ...c,
            messages: [...updatedMessages, botMsg]
          };
        }
        return c;
      }));

      // Subtle confetti on Ammi totkay
      if (persona === 'ammi') {
        confetti({
          particleCount: 35,
          spread: 60,
          origin: { y: 0.85 },
          colors: ['#f59e0b', '#d97706', '#e11d48', '#10b981']
        });
      }

    } catch (err) {
      console.error('Chat error:', err);
      const errMsg = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        persona: persona,
        isError: true,
        content: `⚠️ **Unable to complete consultation:** ${err.message}\n\nPlease verify that your backend server is active on port 5000.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setConversations(prev => prev.map(c => {
        if (c.id === activeConvId) {
          return {
            ...c,
            messages: [...updatedMessages, errMsg]
          };
        }
        return c;
      }));
    } finally {
      setLoading(false);
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  };

  // Key press on textarea
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Markdown renderer
  const renderFormattedMarkdown = (content) => {
    const lines = content.split('\n');
    return lines.map((line, idx) => {
      // Header 3 (###)
      if (line.startsWith('### ')) {
        const headerText = line.replace('### ', '');
        return (
          <h3 key={idx} className="text-base sm:text-[17px] font-semibold text-white mt-4 mb-2 flex items-center gap-2">
            {headerText}
          </h3>
        );
      }
      // Header 2 (##)
      if (line.startsWith('## ')) {
        return (
          <h2 key={idx} className="text-lg font-bold text-white mt-5 mb-2">
            {line.replace('## ', '')}
          </h2>
        );
      }
      // Horizontal Rule
      if (line.trim() === '---') {
        return <hr key={idx} className="my-4 border-[#383838]" />;
      }
      // List item (* or -)
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
        const itemText = line.trim().substring(2);
        return (
          <li key={idx} className="ml-5 list-disc text-[15px] leading-relaxed text-[#d1d5db] my-1">
            {parseInlineStyles(itemText)}
          </li>
        );
      }
      // Numbered item
      if (/^\d+\.\s/.test(line.trim())) {
        return (
          <li key={idx} className="ml-6 list-decimal text-[15px] leading-relaxed text-[#d1d5db] my-1.5">
            {parseInlineStyles(line.trim().replace(/^\d+\.\s/, ''))}
          </li>
        );
      }
      // Empty line
      if (!line.trim()) {
        return <div key={idx} className="h-2.5" />;
      }
      // Regular paragraph
      return (
        <p key={idx} className="text-[15px] leading-relaxed text-[#ececec] my-1.5">
          {parseInlineStyles(line)}
        </p>
      );
    });
  };

  const parseInlineStyles = (text) => {
    const parts = text.split(/(\*\*.*?\*\*|\*.*?\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
      }
      if (part.startsWith('*') && part.endsWith('*')) {
        return <em key={i} className="text-[#a1a1aa] italic">{part.slice(1, -1)}</em>;
      }
      return part;
    });
  };

  const isClinical = persona === 'clinical';
  const activeGreeting = PERSONA_GREETINGS[persona];

  return (
    <div className="flex h-screen w-full bg-[#212121] text-[#ececec] overflow-hidden antialiased">

      {/* ============================================================== */}
      {/* 1. CHATGPT SIDEBAR */}
      {/* ============================================================== */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex flex-col bg-[#171717] border-r border-[#262626] transition-all duration-300 md:relative ${
        sidebarOpen ? 'w-[260px] translate-x-0' : '-translate-x-full md:w-0 md:translate-x-0 md:overflow-hidden md:border-r-0'
      }`}>
        
        {/* Top Header in Sidebar */}
        <div className="flex items-center justify-between p-3.5 border-b border-[#262626]">
          <button
            onClick={() => handleNewChat()}
            className="flex-1 flex items-center justify-between px-3 py-2 rounded-lg bg-[#212121] hover:bg-[#2f2f2f] border border-[#2f2f2f] text-sm font-medium text-white transition-colors group shadow-sm mr-2"
          >
            <span className="flex items-center gap-2">
              <SquarePen className="w-4 h-4 text-[#a1a1aa] group-hover:text-white" />
              <span>New consultation</span>
            </span>
            <kbd className="hidden group-hover:inline-block text-[10px] text-[#71717a] bg-[#171717] px-1.5 py-0.5 rounded">⌘N</kbd>
          </button>

          <button
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg text-[#a1a1aa] hover:text-white hover:bg-[#212121] transition-colors"
            title="Close sidebar"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        </div>

        {/* Persona Quick Toggles in Sidebar */}
        <div className="px-3 pt-3 pb-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#71717a] px-2 mb-1.5">
            AI Persona Mode
          </div>
          <div className="space-y-1">
            <button
              onClick={() => handleSwitchPersona('clinical')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                isClinical
                  ? 'bg-[#212121] text-sky-300 border border-sky-900/60 font-semibold'
                  : 'text-[#a1a1aa] hover:bg-[#212121] hover:text-white'
              }`}
            >
              <span className="text-base">👨‍⚕️</span>
              <div className="text-left flex-1 truncate">
                <div className="truncate">Dr. Collins (Clinical MD)</div>
                <div className="text-[10px] text-[#71717a] font-normal">Evidence-based triage</div>
              </div>
              {isClinical && <Check className="w-3.5 h-3.5 text-sky-400" />}
            </button>

            <button
              onClick={() => handleSwitchPersona('ammi')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                persona === 'ammi'
                  ? 'bg-[#212121] text-amber-300 border border-amber-900/60 font-semibold'
                  : 'text-[#a1a1aa] hover:bg-[#212121] hover:text-white'
              }`}
            >
              <span className="text-base">🧕</span>
              <div className="text-left flex-1 truncate">
                <div className="truncate">Ammi Jaan (Home Doctor)</div>
                <div className="text-[10px] text-[#71717a] font-normal">3 AM Roasts & Totkay</div>
              </div>
              {persona === 'ammi' && <Check className="w-3.5 h-3.5 text-amber-400" />}
            </button>

            <button
              onClick={() => handleSwitchPersona('direct')}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-all ${
                persona === 'direct'
                  ? 'bg-[#212121] text-emerald-300 border border-emerald-900/60 font-semibold'
                  : 'text-[#a1a1aa] hover:bg-[#212121] hover:text-white'
              }`}
            >
              <span className="text-base">⚡</span>
              <div className="text-left flex-1 truncate">
                <div className="truncate">Amazon Nova (Direct)</div>
                <div className="text-[10px] text-[#71717a] font-normal">Active Bedrock Model</div>
              </div>
              {persona === 'direct' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
            </button>
          </div>
        </div>

        {/* Consultations List (Strictly separated by Persona) */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
          
          {/* Section 1: Dr. Collins MD (Clinical) */}
          <div>
            <div className="flex items-center justify-between px-2 mb-1.5">
              <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>👨‍⚕️</span> Dr. Collins ({clinicalConvs.length})
              </span>
              <button
                onClick={() => handleNewChat('clinical')}
                className="text-[#71717a] hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-[#262626] transition-colors"
                title="New Clinical Consultation"
              >
                + New
              </button>
            </div>
            <div className="space-y-1">
              {clinicalConvs.map((conv) => {
                const isActive = conv.id === activeConvId;
                return (
                  <div
                    key={conv.id}
                    onClick={() => handleSelectConv(conv.id)}
                    className={`group flex items-center justify-between px-2.5 py-2 rounded-lg text-sm cursor-pointer transition-all ${
                      isActive
                        ? 'bg-[#212121] text-white font-medium border border-sky-800/60 shadow-sm'
                        : 'text-[#a1a1aa] hover:bg-[#212121] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span className="text-xs">👨‍⚕️</span>
                      <span className="truncate text-xs">{conv.title || 'Clinical consultation'}</span>
                    </div>

                    <button
                      onClick={(e) => handleDeleteConv(e, conv.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-[#71717a] hover:text-red-400 transition-opacity"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
              {clinicalConvs.length === 0 && (
                <div className="text-[11px] text-[#555] px-2 py-1 italic">No consultations yet</div>
              )}
            </div>
          </div>

          {/* Section 2: Ammi Jaan (Desi Ammi) */}
          <div>
            <div className="flex items-center justify-between px-2 mb-1.5">
              <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>🧕</span> Ammi Jaan (Home Doctor) ({ammiConvs.length})
              </span>
              <button
                onClick={() => handleNewChat('ammi')}
                className="text-[#71717a] hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-[#262626] transition-colors"
                title="New Ammi Consultation"
              >
                + New
              </button>
            </div>
            <div className="space-y-1">
              {ammiConvs.map((conv) => {
                const isActive = conv.id === activeConvId;
                return (
                  <div
                    key={conv.id}
                    onClick={() => handleSelectConv(conv.id)}
                    className={`group flex items-center justify-between px-2.5 py-2 rounded-lg text-sm cursor-pointer transition-all ${
                      isActive
                        ? 'bg-[#212121] text-white font-medium border border-amber-800/60 shadow-sm'
                        : 'text-[#a1a1aa] hover:bg-[#212121] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span className="text-xs">🧕</span>
                      <span className="truncate text-xs">{conv.title || 'Ammi Jaan consultation'}</span>
                    </div>

                    <button
                      onClick={(e) => handleDeleteConv(e, conv.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-[#71717a] hover:text-red-400 transition-opacity"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
              {ammiConvs.length === 0 && (
                <div className="text-[11px] text-[#555] px-2 py-1 italic">No consultations yet</div>
              )}
            </div>
          </div>

          {/* Section 3: Amazon Nova Direct */}
          <div>
            <div className="flex items-center justify-between px-2 mb-1.5">
              <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                <span>⚡</span> Direct Nova ({directConvs.length})
              </span>
              <button
                onClick={() => handleNewChat('direct')}
                className="text-[#71717a] hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-[#262626] transition-colors"
                title="New Direct Nova Consultation"
              >
                + New
              </button>
            </div>
            <div className="space-y-1">
              {directConvs.map((conv) => {
                const isActive = conv.id === activeConvId;
                return (
                  <div
                    key={conv.id}
                    onClick={() => handleSelectConv(conv.id)}
                    className={`group flex items-center justify-between px-2.5 py-2 rounded-lg text-sm cursor-pointer transition-all ${
                      isActive
                        ? 'bg-[#212121] text-white font-medium border border-emerald-800/60 shadow-sm'
                        : 'text-[#a1a1aa] hover:bg-[#212121] hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span className="text-xs">⚡</span>
                      <span className="truncate text-xs">{conv.title || 'Direct Nova chat'}</span>
                    </div>

                    <button
                      onClick={(e) => handleDeleteConv(e, conv.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-[#71717a] hover:text-red-400 transition-opacity"
                      title="Delete chat"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
              {directConvs.length === 0 && (
                <div className="text-[11px] text-[#555] px-2 py-1 italic">No consultations yet</div>
              )}
            </div>
          </div>

        </div>

        {/* Sidebar Footer: Bedrock Status & Architecture */}
        <div className="p-3 border-t border-[#262626] bg-[#141414] space-y-2">
          <div className="flex items-center justify-between text-xs px-2 py-1.5 rounded-md bg-[#1a1a1a] border border-[#2b2b2b]">
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${backendHealth?.hasAwsCredentials ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
              <span className="text-[11px] text-[#a1a1aa] font-medium truncate max-w-[140px]">
                {backendHealth?.modelId || 'amazon.nova-lite-v1:0'}
              </span>
            </div>
            <span className="text-[10px] text-[#71717a] uppercase">AWS</span>
          </div>

          <button
            onClick={() => setShowArchModal(true)}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-[#a1a1aa] hover:text-white hover:bg-[#212121] transition-colors"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Architecture & Prompts</span>
          </button>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* 2. MAIN CHAT AREA */}
      {/* ============================================================== */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#212121]">
        
        {/* Sleek Top Bar (ChatGPT Style) */}
        <header className="h-14 flex items-center justify-between px-4 border-b border-[#2d2d2d] bg-[#212121]/90 backdrop-blur-md z-20">
          
          <div className="flex items-center gap-2">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 rounded-lg text-[#a1a1aa] hover:text-white hover:bg-[#2f2f2f] transition-colors"
                title="Open sidebar"
              >
                <PanelLeft className="w-5 h-5" />
              </button>
            )}

            {/* Model / Persona Dropdown (ChatGPT Model Switcher) */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setModelDropdownOpen(prev => !prev)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-[#2f2f2f] text-sm font-semibold text-[#ececec] transition-colors"
              >
                <span className="text-base">{activeGreeting.avatar}</span>
                <span>{activeGreeting.name}</span>
                <ChevronDown className="w-4 h-4 text-[#8e8e8e]" />
              </button>

              {/* Dropdown Menu */}
              {modelDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-80 bg-[#2f2f2f] border border-[#424242] rounded-2xl shadow-2xl p-1.5 z-50 animate-fade-in text-sm">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8e8e8e] px-3 py-1.5">
                    Select AI Persona
                  </div>

                  {/* Option 1: Clinical */}
                  <div
                    onClick={() => handleSwitchPersona('clinical')}
                    className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer transition-colors ${
                      isClinical ? 'bg-[#3b3b3b]' : 'hover:bg-[#383838]'
                    }`}
                  >
                    <span className="text-xl mt-0.5">👨‍⚕️</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">Dr. Sarah Collins, MD</span>
                        {isClinical && <Check className="w-4 h-4 text-sky-400" />}
                      </div>
                      <p className="text-xs text-[#b4b4b4] mt-0.5 leading-snug">
                        Clinical evidence, structured triage, differential diagnostic education & red flags.
                      </p>
                      <span className="inline-block mt-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-sky-950/80 text-sky-300 border border-sky-800/40">
                        Bedrock Temp: 0.3
                      </span>
                    </div>
                  </div>

                  {/* Option 2: Ammi Jaan */}
                  <div
                    onClick={() => handleSwitchPersona('ammi')}
                    className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer transition-colors mt-1 ${
                      persona === 'ammi' ? 'bg-[#3b3b3b]' : 'hover:bg-[#383838]'
                    }`}
                  >
                    <span className="text-xl mt-0.5">🧕</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">Ammi Jaan (Home Doctor)</span>
                        {persona === 'ammi' && <Check className="w-4 h-4 text-amber-400" />}
                      </div>
                      <p className="text-xs text-[#b4b4b4] mt-0.5 leading-snug">
                        3 AM mobile roasts, genuine motherly affection, and authentic herbal totkay in Roman Urdu.
                      </p>
                      <span className="inline-block mt-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/40">
                        Bedrock Temp: 0.75
                      </span>
                    </div>
                  </div>

                  {/* Option 3: Direct Nova Model */}
                  <div
                    onClick={() => handleSwitchPersona('direct')}
                    className={`flex items-start gap-3 p-2.5 rounded-xl cursor-pointer transition-colors mt-1 ${
                      persona === 'direct' ? 'bg-[#3b3b3b]' : 'hover:bg-[#383838]'
                    }`}
                  >
                    <span className="text-xl mt-0.5">⚡</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">Amazon Nova (Direct Mode)</span>
                        {persona === 'direct' && <Check className="w-4 h-4 text-emerald-400" />}
                      </div>
                      <p className="text-xs text-[#b4b4b4] mt-0.5 leading-snug">
                        Direct raw foundation model without persona roleplay or medical fiction.
                      </p>
                      <span className="inline-block mt-1 text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/40">
                        Bedrock Temp: 0.6
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top Bar Right Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleNewChat()}
              className="p-2 rounded-lg text-[#a1a1aa] hover:text-white hover:bg-[#2f2f2f] transition-colors"
              title="New consultation"
            >
              <SquarePen className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowArchModal(true)}
              className="p-2 rounded-lg text-[#a1a1aa] hover:text-white hover:bg-[#2f2f2f] transition-colors"
              title="AWS Bedrock Architecture Info"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Message Feed & Scroll Container */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col items-center">
          <div className="max-w-3xl w-full flex flex-col flex-1 pb-36">
            
            {/* -------------------------------------------------------- */}
            {/* EMPTY STATE (When no messages yet, ChatGPT style) */}
            {/* -------------------------------------------------------- */}
            {messages.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center text-center my-auto py-12 animate-fade-in">
                
                {/* Brand Avatar */}
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl shadow-xl mb-4 border transition-transform duration-300 hover:scale-105 ${
                  persona === 'clinical'
                    ? 'bg-gradient-to-tr from-sky-950 to-slate-900 border-sky-800/50 shadow-sky-950/50'
                    : persona === 'ammi'
                      ? 'bg-gradient-to-tr from-amber-950 to-stone-900 border-amber-800/50 shadow-amber-950/50'
                      : 'bg-gradient-to-tr from-emerald-950 to-stone-900 border-emerald-800/50 shadow-emerald-950/50'
                }`}>
                  {activeGreeting.avatar}
                </div>

                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mb-2">
                  {activeGreeting.greeting}
                </h1>
                <p className="text-sm text-[#b4b4b4] max-w-md mx-auto leading-relaxed mb-8">
                  {activeGreeting.subtext}
                </p>

                {/* ChatGPT 4-Grid Suggestion Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full text-left">
                  {PROMPT_SUGGESTIONS[persona].map((item, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(item.prompt)}
                      className="p-3.5 rounded-2xl bg-[#212121] hover:bg-[#2f2f2f] border border-[#383838] hover:border-[#4e4e4e] transition-all text-left group"
                    >
                      <div className="text-sm font-semibold text-[#ececec] group-hover:text-white flex items-center justify-between">
                        <span>{item.title}</span>
                        <ArrowUp className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#8e8e8e]" />
                      </div>
                      <div className="text-xs text-[#8e8e8e] group-hover:text-[#b4b4b4] mt-1 line-clamp-2">
                        {item.description}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* -------------------------------------------------------- */}
            {/* CONVERSATION MESSAGE LIST */}
            {/* -------------------------------------------------------- */}
            {messages.length > 0 && (
              <div className="space-y-6 pt-4">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const msgIsClinical = msg.persona === 'clinical';

                  if (isUser) {
                    return (
                      <div key={msg.id} className="flex justify-end animate-fade-in">
                        <div className="max-w-[85%] sm:max-w-[75%] px-5 py-3 rounded-3xl bg-[#2f2f2f] text-white text-[15px] leading-relaxed shadow-sm">
                          {msg.content}
                        </div>
                      </div>
                    );
                  }

                  // Assistant Response (ChatGPT Layout)
                  const msgPersona = msg.persona || 'clinical';
                  const isMsgClinical = msgPersona === 'clinical';
                  const isMsgAmmi = msgPersona === 'ammi';
                  const avatarIcon = isMsgClinical ? '👨‍⚕️' : isMsgAmmi ? '🧕' : '⚡';
                  const personaName = isMsgClinical ? 'Dr. Sarah Collins, MD' : isMsgAmmi ? 'Ammi Jaan (Home Doctor)' : 'Amazon Nova (Direct)';
                  const avatarClasses = isMsgClinical
                    ? 'bg-sky-950 border-sky-800 text-sky-200'
                    : isMsgAmmi
                      ? 'bg-amber-950 border-amber-800 text-amber-200'
                      : 'bg-emerald-950 border-emerald-800 text-emerald-200';

                  return (
                    <div key={msg.id} className="flex gap-4 items-start animate-fade-in group">
                      
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm shadow-md mt-1 border ${avatarClasses}`}>
                        {avatarIcon}
                      </div>

                      {/* Content Area */}
                      <div className="flex-1 min-w-0">
                        {/* Persona Name & Badge */}
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm text-white">
                            {personaName}
                          </span>
                          {msg.isSimulated && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#2b2b2b] text-[#a1a1aa] border border-[#383838]">
                              Simulation
                            </span>
                          )}
                        </div>

                        {/* Markdown Text */}
                        <div className="text-[15px] leading-relaxed text-[#ececec]">
                          {renderFormattedMarkdown(msg.content)}
                        </div>

                        {/* ChatGPT Action Toolbar Underneath Response */}
                        <div className="flex items-center gap-1.5 mt-3 pt-2 text-[#8e8e8e]">
                          {/* Copy */}
                          <button
                            onClick={() => handleCopy(msg.content, msg.id)}
                            className="p-1.5 rounded-lg hover:bg-[#2f2f2f] hover:text-white transition-colors"
                            title="Copy response"
                          >
                            {copiedId === msg.id ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                          </button>

                          {/* Read Aloud (TTS) */}
                          <button
                            onClick={() => handleToggleTTS(msg.content, msg.id)}
                            className="p-1.5 rounded-lg hover:bg-[#2f2f2f] hover:text-white transition-colors"
                            title="Read aloud"
                          >
                            {ttsSpeakingId === msg.id ? <VolumeX className="w-4 h-4 text-amber-400" /> : <Volume2 className="w-4 h-4" />}
                          </button>

                          {/* Thumbs Up */}
                          <button
                            onClick={() => handleFeedback(msg.id, 'up')}
                            className={`p-1.5 rounded-lg hover:bg-[#2f2f2f] transition-colors ${
                              feedbackState[msg.id] === 'up' ? 'text-emerald-400 bg-[#2f2f2f]' : 'hover:text-white'
                            }`}
                            title="Good response"
                          >
                            <ThumbsUp className="w-4 h-4" />
                          </button>

                          {/* Thumbs Down */}
                          <button
                            onClick={() => handleFeedback(msg.id, 'down')}
                            className={`p-1.5 rounded-lg hover:bg-[#2f2f2f] transition-colors ${
                              feedbackState[msg.id] === 'down' ? 'text-rose-400 bg-[#2f2f2f]' : 'hover:text-white'
                            }`}
                            title="Bad response"
                          >
                            <ThumbsDown className="w-4 h-4" />
                          </button>

                          <span className="text-[11px] text-[#71717a] ml-2">
                            {msg.timestamp}
                          </span>
                        </div>

                      </div>
                    </div>
                  );
                })}

                {/* Loading indicator */}
                {loading && (
                  <div className="flex gap-4 items-start animate-fade-in">
                    <div className="w-8 h-8 rounded-full bg-[#2f2f2f] flex-shrink-0 flex items-center justify-center text-sm border border-[#383838]">
                      {isClinical ? '👨‍⚕️' : '🧕'}
                    </div>
                    <div className="flex items-center gap-1.5 py-2">
                      <span className="w-2 h-2 rounded-full bg-[#8e8e8e] animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-2 h-2 rounded-full bg-[#8e8e8e] animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-2 h-2 rounded-full bg-[#8e8e8e] animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}

          </div>
        </div>

        {/* ============================================================== */}
        {/* 3. CHATGPT SIGNATURE BOTTOM COMPOSER */}
        {/* ============================================================== */}
        <div className="relative w-full max-w-3xl mx-auto px-4 pb-4">
          
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="w-full relative bg-[#2f2f2f] rounded-3xl border border-[#383838] focus-within:border-[#565656] shadow-2xl p-2.5 transition-all"
          >
            <div className="flex items-end gap-2">
              
              {/* Textarea */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  persona === 'clinical'
                    ? "Message Dr. Collins (e.g. throbbing headache, onset, nausea)..."
                    : persona === 'ammi'
                      ? "Ammi se mashwara lein (e.g. sar phat raha hai, pet mein jalan)..."
                      : "Ask Amazon Nova directly (e.g. explain symptoms, ask any question)..."
                }
                disabled={loading}
                className="flex-1 bg-transparent text-[15px] text-white placeholder-[#8e8e8e] resize-none focus:outline-none max-h-48 px-2 py-1.5 leading-relaxed"
              />

              {/* Circular Send Button (Signature ChatGPT Button) */}
              <button
                type="submit"
                disabled={loading || !inputValue.trim()}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
                  inputValue.trim() && !loading
                    ? 'bg-white text-black hover:bg-slate-200 shadow-md'
                    : 'bg-[#3b3b3b] text-[#71717a] cursor-not-allowed'
                }`}
                title="Send message"
              >
                <ArrowUp className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </form>

          {/* Bottom Medical Disclaimer (ChatGPT footer style) */}
          <div className="text-center text-[11px] text-[#8e8e8e] mt-2 leading-tight">
            Personal Doctor Assistant can provide medical literacy. Always consult a licensed clinical physician for emergency or acute conditions.
          </div>
        </div>

      </div>

      {/* ============================================================== */}
      {/* ARCHITECTURE & BEDROCK SPECIFICATION MODAL */}
      {/* ============================================================== */}
      {showArchModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#212121] border border-[#383838] rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl text-[#ececec]">
            <div className="flex items-center justify-between pb-4 border-b border-[#383838]">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="text-lg font-semibold text-white">AWS Bedrock Architecture & Personas</h3>
              </div>
              <button
                onClick={() => setShowArchModal(false)}
                className="text-[#8e8e8e] hover:text-white p-1 rounded-lg hover:bg-[#2f2f2f]"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm leading-relaxed text-[#b4b4b4]">
              <div>
                <h4 className="font-semibold text-sky-400 mb-1">🏗️ Tech Stack</h4>
                <ul className="list-disc ml-5 space-y-1 text-xs">
                  <li><strong>LLM Engine:</strong> Amazon Bedrock Runtime SDK v3 with `ConverseCommand` & `InvokeModelCommand`.</li>
                  <li><strong>Foundation Models:</strong> Amazon Nova Lite (`amazon.nova-lite-v1:0`) & Amazon Titan Text Express (`amazon.titan-text-express-v1`).</li>
                  <li><strong>Backend:</strong> Node.js / Express.js with graceful fallback simulation.</li>
                  <li><strong>Frontend:</strong> React 18, Vite, Tailwind CSS configured with ChatGPT design system.</li>
                </ul>
              </div>

              <div>
                <h4 className="font-semibold text-amber-400 mb-1">🎭 Persona System Prompt Engineering</h4>
                <div className="space-y-2 mt-1">
                  <div className="p-3 rounded-xl bg-[#2f2f2f] border border-[#383838]">
                    <div className="font-semibold text-white text-xs">1. Dr. Sarah Collins, MD (Clinical Physician)</div>
                    <p className="text-xs text-[#a1a1aa] mt-1">
                      Runs at low temperature (0.3) for clinical precision. Formatted with Assessment, Differential, Evidence-Based Supportive Care, Red Flags, and Legal Disclaimer.
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#2f2f2f] border border-[#383838]">
                    <div className="font-semibold text-white text-xs">2. Ammi Jaan (Home Doctor)</div>
                    <p className="text-xs text-[#a1a1aa] mt-1">
                      Runs at higher temperature (0.75) in natural Roman Urdu. Trajectory: <strong>The Epic Roast</strong> (3 AM mobile phone & junk food) &rarr; <strong>Maa Ka Pyaar</strong> &rarr; <strong>Safe Herbal Totkay</strong> (Kehwa, Joshanda, Ispaghol, ORS) &rarr; <strong>Real Doctor Warning</strong>.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-emerald-400 mb-1">🔑 AWS Configuration</h4>
                <p className="text-xs">
                  Credentials load from <code className="px-1.5 py-0.5 rounded bg-[#2f2f2f] text-amber-300">backend/.env</code>:
                </p>
                <pre className="bg-[#171717] p-3 rounded-xl text-xs text-sky-300 mt-1.5 overflow-x-auto border border-[#2b2b2b] font-mono">
{`AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-east-1
BEDROCK_MODEL_ID=amazon.nova-lite-v1:0
ENABLE_FALLBACK_SIMULATION=true`}
                </pre>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#383838] flex justify-end">
              <button
                onClick={() => setShowArchModal(false)}
                className="px-5 py-2 rounded-xl bg-white hover:bg-slate-200 text-black font-medium text-sm transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
