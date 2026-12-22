import { useEffect, useRef, useState } from 'react';
import { useAiChat } from '../../context/AiChatContext';

const suggestions = [
  'What seeds do you sell?',
  'Best protein bars?',
  'How do I track an order?',
];

const starterMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi — ask about seeds, protein bars, or shopping. This is a UI preview, so replies stay on this screen.',
};

function replyFor(question) {
  const q = question.toLowerCase();

  if (q.includes('track') || q.includes('order')) {
    return 'Open My Orders from your profile menu after you sign in. Each order page shows the current stage from packing through delivery.';
  }
  if (q.includes('protein') || q.includes('bar')) {
    return 'Our protein bars are on the Products page. Filter by category or start with the featured bars on Home if you want a quick pick.';
  }
  if (q.includes('seed')) {
    return 'Intellimart stocks roasted and raw seed mixes. Browse Products, then open a listing for weight, ingredients, and nutrition.';
  }
  if (q.includes('cart') || q.includes('checkout')) {
    return 'Add items from a product page, then use the bag icon in the header to review your cart and continue to checkout.';
  }
  if (q.includes('contact') || q.includes('help')) {
    return 'Use the Contact page for store questions. I can point you around the site, but I cannot place orders or look up live inventory in this UI preview.';
  }

  return 'I can help you find seeds, protein bars, cart, and order pages. Try one of the suggestions below, or ask in your own words.';
}

function AiChatPanel() {
  const { closeChat } = useAiChat();
  const [messages, setMessages] = useState([starterMessage]);
  const [draft, setDraft] = useState('');
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, [messages]);

  function send(text) {
    const trimmed = text.trim();
    if (!trimmed) {
      return;
    }

    const userMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const assistantMessage = {
      id: `assistant-${Date.now()}`,
      role: 'assistant',
      text: replyFor(trimmed),
    };

    setMessages((current) => [...current, userMessage, assistantMessage]);
    setDraft('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    send(draft);
  }

  return (
    <aside className="sk-chat-panel" aria-label="AI assistant">
      <header className="sk-chat-head">
        <div>
          <p className="sk-chat-kicker">Assistant</p>
          <h2>Intellimart AI</h2>
        </div>
        <button type="button" className="sk-icon-btn" onClick={closeChat} aria-label="Close assistant">
          <i className="bi bi-x-lg" aria-hidden="true" />
        </button>
      </header>

      <div className="sk-chat-messages" ref={listRef}>
        {messages.map((message) => (
          <p
            key={message.id}
            className={`sk-chat-bubble sk-chat-bubble-${message.role}`}
          >
            {message.text}
          </p>
        ))}
      </div>

      <div className="sk-chat-suggestions">
        {suggestions.map((item) => (
          <button key={item} type="button" className="sk-chat-chip" onClick={() => send(item)}>
            {item}
          </button>
        ))}
      </div>

      <form className="sk-chat-form" onSubmit={handleSubmit}>
        <label className="visually-hidden" htmlFor="skChatInput">
          Message the assistant
        </label>
        <input
          id="skChatInput"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask about products..."
          autoComplete="off"
        />
        <button type="submit" className="sk-chat-send" aria-label="Send message">
          <i className="bi bi-send-fill" aria-hidden="true" />
        </button>
      </form>
    </aside>
  );
}

export default AiChatPanel;
