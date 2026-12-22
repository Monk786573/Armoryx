import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, Menu, Plus, Send, ShieldCheck, X } from "lucide-react";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
};

type Conversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
};

const CATEGORIES = [
  ["Payment & UPI Fraud", "Please help me understand and document a payment or UPI fraud incident."],
  ["Phishing & Online Scams", "Please help me understand and respond to a phishing or online scam."],
  ["Identity Theft & Impersonation", "Please help me document possible identity theft or impersonation."],
  ["E-commerce & Shopping Fraud", "Please help me understand an e-commerce or shopping fraud incident."],
  ["Account Compromise", "Please help me respond to a possible account compromise."],
] as const;

const STORAGE_KEY = "armoryx-chat-history";
const WELCOME = "Welcome to Armoryx. Let's understand your cybersecurity concern.";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function demoResponse(message: string) {
  const lower = message.toLowerCase();
  let guidance =
    "I can help you organize what happened, identify immediate safety steps, and prepare a clear incident summary.";
  if (lower.includes("payment") || lower.includes("upi")) {
    guidance =
      "For a payment or UPI concern, preserve transaction IDs and screenshots, contact the relevant bank/payment provider through official channels, and record all actions and dates.";
  } else if (lower.includes("phishing") || lower.includes("scam")) {
    guidance =
      "For a possible scam or phishing attempt, do not interact further with suspicious links or attachments. Preserve message headers/screenshots and report it through official channels.";
  } else if (lower.includes("identity") || lower.includes("imperson")) {
    guidance =
      "For identity misuse or impersonation, preserve profile URLs and messages, secure relevant accounts, and use the platform's official reporting process.";
  } else if (lower.includes("shopping") || lower.includes("e-commerce")) {
    guidance =
      "For e-commerce fraud, preserve order confirmations, seller details, payment records and communications, then contact the platform and payment provider through official channels.";
  } else if (lower.includes("account")) {
    guidance =
      "For account compromise, use official account-recovery options, review login and security activity, and change credentials on a trusted device. Do not share passwords or OTPs.";
  }

  return `Temporary demo response: ${guidance} Please do not enter passwords, OTPs, PINs, bank credentials or Gmail access.`;
}

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const active = conversations.find((conversation) => conversation.id === activeId) || null;

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [active?.messages, loading]);

  const createConversation = (title = "New conversation", messages: ChatMessage[] = []) => {
    const conversation: Conversation = {
      id: createId(),
      title,
      messages,
      updatedAt: Date.now(),
    };
    setConversations((current) => [conversation, ...current].slice(0, 20));
    setActiveId(conversation.id);
    setSidebarOpen(false);
    setError("");
    return conversation;
  };

  const send = (text: string) => {
    const cleanText = text.trim();
    if (!cleanText || loading) return;

    let conversation = active;
    if (!conversation) conversation = createConversation(cleanText.slice(0, 42));
    const userMessage: ChatMessage = { id: createId(), role: "user", text: cleanText };
    const messages = [...conversation.messages, userMessage];
    setError("");
    setLoading(true);
    setDraft("");

    const targetId = conversation.id;
    setActiveId(targetId);
    setConversations((current) =>
      current.map((item) =>
        item.id === targetId
          ? { ...item, messages, title: item.title === "New conversation" ? cleanText.slice(0, 42) : item.title, updatedAt: Date.now() }
          : item,
      ),
    );

    window.setTimeout(() => {
      try {
        const assistantMessage: ChatMessage = { id: createId(), role: "assistant", text: demoResponse(cleanText) };
        setConversations((current) =>
          current.map((item) =>
            item.id === targetId ? { ...item, messages: [...messages, assistantMessage], updatedAt: Date.now() } : item,
          ),
        );
      } catch {
        setError("The demo assistant could not respond. Please try again.");
      } finally {
        setLoading(false);
      }
    }, 650);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    send(draft);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(draft);
    }
  };

  const selectCategory = (title: string, prompt: string) => {
    const conversation = createConversation(title);
    const intro: ChatMessage = {
      id: createId(),
      role: "assistant",
      text: `Temporary demo: I’ll help with ${title}. ${prompt}`,
    };
    setConversations((current) =>
      current.map((item) => (item.id === conversation.id ? { ...item, messages: [intro] } : item)),
    );
  };

  const goHome = () => {
    window.location.hash = "";
  };

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-[#050914] text-[#F3F7FF]">
      {sidebarOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-[#176BFF]/20 bg-[#0A1222] transition-transform md:static md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <button onClick={goHome} className="flex items-center gap-2 text-left" aria-label="Return to Armoryx homepage">
            <ShieldCheck className="h-5 w-5 text-[#00D4FF]" />
            <span className="text-sm font-semibold tracking-[0.18em]">ARMORYX</span>
          </button>
          <button className="md:hidden" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-3">
          <button
            onClick={() => createConversation()}
            className="flex w-full items-center justify-center gap-2 rounded border border-[#00D4FF]/40 px-3 py-2.5 text-sm transition hover:bg-[#00D4FF]/10"
          >
            <Plus className="h-4 w-4" /> New Chat
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          <p className="px-2 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#94A3B8]">Recent conversations</p>
          {conversations.length === 0 && <p className="px-2 text-sm text-[#94A3B8]">No conversations yet.</p>}
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              onClick={() => {
                setActiveId(conversation.id);
                setSidebarOpen(false);
              }}
              className={`mb-1 w-full truncate rounded px-3 py-2 text-left text-sm ${
                conversation.id === activeId ? "bg-[#176BFF]/20 text-white" : "text-[#94A3B8] hover:bg-white/5"
              }`}
            >
              {conversation.title}
            </button>
          ))}
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center gap-3 border-b border-white/10 px-4 md:px-6">
          <button className="md:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">
            <Menu className="h-5 w-5" />
          </button>
          <button onClick={goHome} className="flex items-center gap-2 text-[#94A3B8] hover:text-white" aria-label="Back to homepage">
            <ArrowLeft className="h-4 w-4" /> <span className="hidden sm:inline">Home</span>
          </button>
          <div className="ml-auto font-mono text-[10px] uppercase tracking-[0.18em] text-[#35F2C2]">Temporary demo assistant</div>
        </header>

        <section className="flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-3xl flex-col px-4 py-6 md:px-6">
            <div className="mb-5 rounded-lg border border-[#176BFF]/20 bg-[#0A1222] px-4 py-3 text-sm text-[#94A3B8]">
              {WELCOME}
            </div>

            <div className="mb-7">
              <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#94A3B8]">Choose an incident category</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {CATEGORIES.map(([title, prompt]) => (
                  <button
                    key={title}
                    onClick={() => selectCategory(title, prompt)}
                    className="rounded border border-[#176BFF]/25 bg-[#0A1222] px-3 py-3 text-left text-sm transition hover:border-[#00D4FF]/60 hover:bg-[#176BFF]/10"
                  >
                    {title}
                  </button>
                ))}
              </div>
            </div>

            {(active?.messages || []).map((message) => (
              <div key={message.id} className={`mb-4 flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[86%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-br-sm bg-[#176BFF] text-white"
                      : "rounded-bl-sm border border-[#35F2C2]/20 bg-[#0A1222] text-[#F3F7FF]"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="mb-4 flex justify-start" aria-label="Assistant is responding">
                <div className="flex gap-1 rounded-2xl rounded-bl-sm border border-[#35F2C2]/20 bg-[#0A1222] px-4 py-3">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#35F2C2]" />
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#35F2C2] [animation-delay:150ms]" />
                  <span className="h-2 w-2 animate-pulse rounded-full bg-[#35F2C2] [animation-delay:300ms]" />
                </div>
              </div>
            )}
            {error && <p className="mb-4 text-sm text-red-400">{error}</p>}
            <div ref={endRef} />
          </div>
        </section>

        <div className="border-t border-white/10 bg-[#050914] px-3 py-3 md:px-6">
          <form onSubmit={submit} className="mx-auto flex max-w-3xl items-end gap-2">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder="Describe the incident..."
              className="max-h-32 min-h-11 flex-1 resize-none rounded-lg border border-[#176BFF]/35 bg-[#0A1222] px-3 py-3 text-sm text-white outline-none placeholder:text-[#94A3B8] focus:border-[#00D4FF]"
            />
            <button
              type="submit"
              disabled={!draft.trim() || loading}
              className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#176BFF] text-white transition hover:bg-[#00D4FF] disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
