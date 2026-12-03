import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import AppLayout from "../components/AppLayout";
import { apiRequest } from "../services/api";

const suggestions = [
  "I'd like to explore why I'm overthinking this",
  "Help me break down the first 10 minutes",
  "Can we look at my recent patterns?",
  "I just need to vent for a moment",
];

function formatMessageTime(date) {
  if (!date) return "";

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function Chat() {
  const navigate = useNavigate();
  const { currentUser } = useOutletContext();

  const initialized = useRef(false);
  const bottomRef = useRef(null);

  const [conversation, setConversation] = useState(null);

  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState("");

  const [loading, setLoading] = useState(true);

  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    async function initializeChat() {
      try {
        setLoading(true);
        setError("");

        // Load existing conversations
        const conversationData = await apiRequest("/chat/conversations");

        let conversationList = Array.isArray(conversationData)
          ? conversationData
          : conversationData.conversations || [];

        let activeConversation = conversationList[0];

        // If no conversation exists yet,
        // create one connected to latest journal
        if (!activeConversation) {
          const journalData = await apiRequest("/journals");

          const journals = Array.isArray(journalData)
            ? journalData
            : journalData.journals || [];

          const latestJournal = journals[0];

          const body = {};

          if (latestJournal?._id) {
            body.linkedJournalId = latestJournal._id;
          }

          const created = await apiRequest("/chat/conversations", {
            method: "POST",
            body: JSON.stringify(body),
          });

          activeConversation = created.conversation || created;
        }

        setConversation(activeConversation);

        if (activeConversation?._id) {
          const messageData = await apiRequest(
            `/chat/conversations/${activeConversation._id}/messages`,
          );

          const messageList = Array.isArray(messageData)
            ? messageData
            : messageData.messages || [];

          setMessages(messageList);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    initializeChat();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  async function refreshMessages() {
    if (!conversation?._id) return;

    const data = await apiRequest(
      `/chat/conversations/${conversation._id}/messages`,
    );

    const list = Array.isArray(data) ? data : data.messages || [];

    setMessages(list);
  }

  async function handleSend() {
    const text = input.trim();

    if (!text || !conversation?._id || sending) {
      return;
    }

    try {
      setSending(true);
      setError("");

      setInput("");

      // Optimistic user message
      const temporaryMessage = {
        _id: `temp-${Date.now()}`,
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
      };

      setMessages((current) => [...current, temporaryMessage]);

      await apiRequest(`/chat/conversations/${conversation._id}/messages`, {
        method: "POST",
        body: JSON.stringify({
          content: text,
        }),
      });

      // Reload from backend so both
      // user + MINDLY response appear
      await refreshMessages();
    } catch (err) {
      setError(err.message);

      await refreshMessages().catch(() => {});
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }

  const name = currentUser?.preferredName || currentUser?.name || "You";

  const initial = name.charAt(0).toUpperCase();

  const linkedJournal =
    conversation?.linkedJournalId &&
    typeof conversation.linkedJournalId === "object"
      ? conversation.linkedJournalId
      : null;

  const journalContext =
    linkedJournal?.analysis?.reflection || linkedJournal?.content || "";

  return (
    <AppLayout>
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-surface-container">
        <div className="flex justify-between items-center w-full px-8 py-3.5 max-w-container-max mx-auto">
          <div className="text-label-lg text-on-surface">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative hover:bg-surface-container text-on-surface-variant rounded-full p-2 transition-colors"
            >
              <span className="material-symbols-outlined text-xl">
                notifications
              </span>
            </button>

            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-semibold shadow-sm">
                {initial}
              </div>

              <span className="hidden lg:block text-label-lg text-on-surface">
                {name}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-6 pb-44 max-w-4xl mx-auto w-full pt-7">
        {/* Heading */}
        <div className="w-full text-center mb-8">
          <h1 className="text-headline-lg text-on-surface tracking-tight">
            Let's talk it through
          </h1>

          <p className="text-body-md text-on-surface-variant max-w-xl mx-auto mt-1.5">
            A space to reflect, ask questions, or work through something that's
            on your mind.
          </p>
        </div>

        {loading && (
          <div className="py-20 flex flex-col items-center text-on-surface-variant">
            <span className="material-symbols-outlined text-primary text-[30px] spin-slow">
              progress_activity
            </span>

            <span className="mt-3">Opening your conversation...</span>
          </div>
        )}

        {!loading && error && (
          <div className="w-full max-w-3xl mb-5 rounded-xl bg-error-container text-on-error-container px-4 py-3 text-body-sm">
            {error}
          </div>
        )}

        {!loading && conversation && (
          <div className="w-full max-w-3xl flex flex-col gap-6">
            {/* Journal context */}
            {linkedJournal && (
              <section className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-5 shadow-[0_4px_20px_-2px_rgba(62,107,92,0.04)] hover:border-primary/40 transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-surface-container-high text-primary flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-lg">
                        auto_stories
                      </span>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-label-md text-primary font-semibold tracking-wide uppercase">
                          Continuing from your journal
                        </span>

                        <span className="text-label-md text-outline">
                          {linkedJournal.title || "Recent reflection"}
                        </span>
                      </div>

                      <p className="text-body-md text-on-surface mt-1 leading-relaxed line-clamp-3">
                        “{journalContext}”
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate("/recent")}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container text-primary hover:bg-surface-container-high transition-colors text-label-md"
                  >
                    View journal
                    <span className="material-symbols-outlined text-sm">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </section>
            )}

            {/* If conversation has no messages yet */}
            {messages.length === 0 && (
              <div className="flex items-start gap-3.5 max-w-2xl self-start">
                <div className="w-8 h-8 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm mt-1">
                  <span
                    className="material-symbols-outlined text-base"
                    style={{
                      fontVariationSettings: "'FILL' 1",
                    }}
                  >
                    spa
                  </span>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl rounded-tl-sm p-4 text-on-surface text-body-md shadow-[0_2px_12px_rgba(35,39,38,0.02)]">
                  <p className="leading-relaxed">
                    Hi {name}. What's been on your mind today?
                  </p>
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.map((message) => {
              const isUser = message.role === "user";

              if (isUser) {
                return (
                  <div
                    key={message._id}
                    className="flex flex-col items-end gap-1.5 max-w-xl self-end"
                  >
                    <div className="bg-primary-fixed text-on-primary-fixed rounded-2xl rounded-tr-sm p-4 text-body-md shadow-sm">
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 pr-1">
                      <span className="text-label-md text-outline">
                        {formatMessageTime(message.createdAt)}
                      </span>

                      <span className="material-symbols-outlined text-xs text-primary">
                        check
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={message._id}
                  className="flex items-start gap-3.5 max-w-2xl self-start"
                >
                  <div className="w-8 h-8 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm mt-1">
                    <span
                      className="material-symbols-outlined text-base"
                      style={{
                        fontVariationSettings: "'FILL' 1",
                      }}
                    >
                      spa
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl rounded-tl-sm p-5 text-on-surface text-body-md shadow-[0_2px_12px_rgba(35,39,38,0.02)]">
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>

                      {linkedJournal && (
                        <div className="flex items-center gap-1.5 text-label-md text-tertiary mt-4 pt-3 border-t border-outline-variant/40">
                          <span className="material-symbols-outlined text-sm">
                            auto_awesome
                          </span>

                          <span className="font-semibold">
                            Connected to your journal context
                          </span>
                        </div>
                      )}
                    </div>

                    <span className="text-label-md text-outline pl-1">
                      {formatMessageTime(message.createdAt)}
                    </span>
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start gap-3.5 max-w-2xl self-start">
                <div className="w-8 h-8 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow-sm">
                  <span
                    className="material-symbols-outlined text-base"
                    style={{
                      fontVariationSettings: "'FILL' 1",
                    }}
                  >
                    spa
                  </span>
                </div>

                <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl rounded-tl-sm px-5 py-4">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse delay-75" />
                    <span className="w-2 h-2 rounded-full bg-primary animate-pulse delay-150" />
                  </div>
                </div>
              </div>
            )}

            {/* Suggestions */}
            <div className="pt-4 flex flex-col gap-2.5">
              <span className="text-label-md text-on-surface-variant font-medium pl-1">
                Suggested reflections:
              </span>

              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    onClick={() => setInput(suggestion)}
                    className="px-4 py-2 rounded-full bg-surface-container border border-outline-variant/60 text-on-surface hover:bg-surface-container-high hover:border-primary/40 text-label-lg transition-all active:scale-[0.98] text-left"
                  >
                    “{suggestion}”
                  </button>
                ))}
              </div>
            </div>

            <div ref={bottomRef} />
          </div>
        )}
      </main>

      {/* Fixed composer */}
      {!loading && conversation && (
        <div className="fixed bottom-0 right-0 left-64 bg-gradient-to-t from-background via-background/95 to-transparent pt-6 pb-5 px-6 z-20">
          <div className="max-w-3xl mx-auto flex flex-col gap-2.5">
            <div className="relative flex items-end bg-surface-container-lowest border border-outline-variant rounded-2xl p-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10 transition-all">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent border-0 focus:ring-0 focus:outline-none text-body-md text-on-surface placeholder:text-outline resize-none py-2.5 px-3 min-h-[44px] max-h-32"
                placeholder="Write what's on your mind..."
                rows="1"
              />

              <button
                type="button"
                disabled={!input.trim() || sending}
                onClick={handleSend}
                className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container transition-all active:scale-[0.98] shadow-sm disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <span className="material-symbols-outlined text-xl">
                  arrow_upward
                </span>
              </button>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-center text-label-md text-on-surface-variant">
              <span className="material-symbols-outlined text-xs text-primary">
                lock
              </span>

              <span>
                Your conversation is private and part of your personal MINDLY
                experience.
              </span>

              <span className="text-outline-variant">•</span>

              <button
                type="button"
                onClick={() => navigate("/help")}
                className="hover:text-primary transition-colors"
              >
                Help & Safety
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}

export default Chat;
