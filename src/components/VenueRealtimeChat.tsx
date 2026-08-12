import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  Sparkles,
  User,
  Building2,
  Clock,
  Zap,
  HelpCircle,
  CheckCheck,
  Radio
} from 'lucide-react';
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot
} from 'firebase/firestore';
import { db } from '../lib/firebase';

interface ChatMessage {
  id: string;
  venueId: string;
  senderId: string;
  senderName: string;
  senderRole?: 'PLAYER' | 'VENUE_OWNER';
  text: string;
  createdAt: string;
}

interface VenueRealtimeChatProps {
  venueId: string;
  venueName: string;
  currentUserId: string;
  currentUserName: string;
  currentUserRole?: 'PLAYER' | 'VENUE_OWNER';
}

const PRESET_QUESTIONS = [
  'Is 4-wheeler parking available at the venue?',
  'Are floodlights included in the hourly court price?',
  'Do you provide cricket/football gear on rent?',
  'Is drinking water & changing room available?'
];

export const VenueRealtimeChat: React.FC<VenueRealtimeChatProps> = ({
  venueId,
  venueName,
  currentUserId,
  currentUserName,
  currentUserRole = 'PLAYER'
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [sending, setSending] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Real-time Firestore Listener
  useEffect(() => {
    setLoading(true);
    try {
      const messagesRef = collection(db, 'venue_messages');
      const q = query(messagesRef, where('venueId', '==', venueId));

      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          const fetchedMessages: ChatMessage[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...(doc.data() as Omit<ChatMessage, 'id'>)
          }));

          // Sort in memory by ISO timestamp
          fetchedMessages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

          setMessages(fetchedMessages);
          setLoading(false);
        },
        (error) => {
          console.error('Error fetching Firestore real-time messages:', error);
          setLoading(false);
        }
      );

      return () => unsubscribe();
    } catch (err) {
      console.error('Failed to set up Firestore snapshot listener:', err);
      setLoading(false);
    }
  }, [venueId]);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || newMessage).trim();
    if (!text) return;

    setSending(true);
    try {
      const messagesRef = collection(db, 'venue_messages');
      await addDoc(messagesRef, {
        venueId,
        senderId: currentUserId,
        senderName: currentUserName,
        senderRole: currentUserRole,
        text,
        createdAt: new Date().toISOString()
      });

      if (!textToSend) {
        setNewMessage('');
      }
    } catch (err) {
      console.error('Error sending message to Firestore:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 text-sm font-display flex items-center gap-1.5">
              <span>Ask Venue Owner</span>
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] px-2 py-0.2 rounded-full font-bold">
                <Radio className="w-2.5 h-2.5 text-emerald-600 animate-pulse" />
                Firebase Real-time
              </span>
            </h4>
            <p className="text-[11px] text-slate-500">
              Direct live Q&A with {venueName} management
            </p>
          </div>
        </div>

        <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
          Instant Sync
        </span>
      </div>

      {/* Preset Quick Questions */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-slate-400 tracking-wider">
          <Zap className="w-3 h-3 text-amber-500" />
          <span>Quick Inquiry Suggestions</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {PRESET_QUESTIONS.map((q, idx) => (
            <button
              key={idx}
              type="button"
              disabled={sending}
              onClick={() => handleSendMessage(q)}
              className="text-[11px] font-medium bg-white hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 border border-slate-200 hover:border-indigo-300 px-2.5 py-1 rounded-xl transition text-left shrink-0 active:scale-95"
            >
              + {q}
            </button>
          ))}
        </div>
      </div>

      {/* Chat Messages Window */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 h-56 overflow-y-auto space-y-3 shadow-inner">
        {loading ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400 space-x-2">
            <div className="w-3 h-3 rounded-full bg-indigo-600 animate-ping" />
            <span>Connecting to real-time chat stream...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 space-y-2 text-slate-400">
            <HelpCircle className="w-8 h-8 text-slate-300" />
            <p className="text-xs font-bold text-slate-700">No questions asked yet for this venue</p>
            <p className="text-[11px] text-slate-400">
              Type a message or tap one of the quick inquiry buttons above to ask the venue owner in real time!
            </p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            const isOwner = msg.senderRole === 'VENUE_OWNER';

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 px-1">
                  <span className="font-bold text-slate-700">{msg.senderName}</span>
                  {isOwner && (
                    <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[9px] font-black px-1.5 py-0.2 rounded">
                      VENUE OWNER
                    </span>
                  )}
                  <span>•</span>
                  <span>
                    {new Date(msg.createdAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <div
                  className={`p-3 rounded-2xl text-xs max-w-[85%] sm:max-w-[75%] leading-relaxed shadow-2xs ${
                    isMe
                      ? 'bg-indigo-600 text-white rounded-tr-xs'
                      : isOwner
                      ? 'bg-amber-50 text-amber-950 border border-amber-200 rounded-tl-xs font-medium'
                      : 'bg-slate-100 text-slate-900 border border-slate-200 rounded-tl-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Ask venue owner a question (e.g. court surface, floodlights, parking)..."
          className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs font-medium text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
        />

        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
};
