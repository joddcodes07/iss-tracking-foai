import React, { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Toaster } from 'react-hot-toast';
import { Moon, Sun, Satellite } from 'lucide-react';
import ISSTracker from './components/ISSTracker';
import NewsDashboard from './components/NewsDashboard';
import ChartsDashboard from './components/ChartsDashboard';
import ChatbotWidget from './components/ChatbotWidget';

function App() {
  const { theme, toggleTheme } = useStore();
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: theme === 'dark' ? '#374151' : '#fff',
            color: theme === 'dark' ? '#fff' : '#374151',
          }
        }}
      />
      
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Satellite className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
                Nexus ISS Dashboard
              </h1>
            </div>
            
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Section 1: ISS Live Tracking */}
        <section>
          <ISSTracker />
        </section>

        {/* Section 2: Charts Dashboard */}
        <section>
          <ChartsDashboard />
        </section>

        {/* Section 3: News Dashboard */}
        <section>
          <NewsDashboard />
        </section>
      </main>

      {/* AI Chatbot Widget */}
      <ChatbotWidget />
      
    </div>
  );
}

export default App;
