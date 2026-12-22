import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { AiChatProvider, useAiChat } from '../../context/AiChatContext';
import AiChatPanel from './AiChatPanel';
import Footer from './Footer';
import Navbar from './Navbar';

function LayoutShell() {
  const { open, closeChat } = useAiChat();

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        closeChat();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, closeChat]);

  return (
    <div className={`sk-page${open ? ' is-chat-open' : ''}`}>
      <Navbar />
      <div className="sk-shell">
        <div className="sk-content-column">
          <main className="sk-main">
            <Outlet />
          </main>
          <Footer />
        </div>
        {open ? (
          <div className="sk-chat-column">
            <AiChatPanel />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MainLayout() {
  return (
    <AiChatProvider>
      <LayoutShell />
    </AiChatProvider>
  );
}

export default MainLayout;
