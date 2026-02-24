import { useEffect, useState, lazy, Suspense } from 'react';
import { supabase } from '@/lib/supabase';
import { AuthForm } from '@/app/components/AuthForm';
import { API_BASE_URL, publicAnonKey } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';
import '@/styles/print.css';

// 🚀 Lazy loading dos componentes principais
const Dashboard = lazy(() => import('@/app/components/Dashboard').then(module => ({ default: module.Dashboard })));
const NuclearDeleteCandidate = lazy(() => import('@/app/components/NuclearDeleteCandidate').then(module => ({ default: module.NuclearDeleteCandidate })));

// Loading fallback component
const LoadingFallback = () => (
  <div className="flex items-center justify-center h-screen">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
      <p className="text-gray-600">Carregando...</p>
    </div>
  </div>
);

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentRoute, setCurrentRoute] = useState<string>(window.location.pathname);

  useEffect(() => {
    // Handle route changes
    const handlePopState = () => {
      setCurrentRoute(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    
    // Test server connectivity on mount
    const testServer = async () => {
      try {
        console.log('[APP] Testing server health check at:', `${API_BASE_URL}/health`);
        const response = await fetch(`${API_BASE_URL}/health`, {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        });
        const data = await response.json();
        console.log('[APP] ✅ Server health check response:', response.status, data);
      } catch (error: any) {
        console.error('[APP] ❌ Server health check failed:', error.message);
      }
    };
    
    testServer();
    
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('[APP] Initial session check:', {
        hasSession: !!session,
        hasAccessToken: !!session?.access_token,
        userEmail: session?.user?.email
      });
      
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('[APP] Auth state changed:', {
        event,
        hasSession: !!session,
        hasAccessToken: !!session?.access_token,
        userEmail: session?.user?.email
      });
      
      setSession(session);
    });

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleAuthSuccess = () => {
    console.log('[APP] Auth success callback, checking session...');
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('[APP] Session after auth success:', {
        hasSession: !!session,
        hasAccessToken: !!session?.access_token,
        userEmail: session?.user?.email
      });
      
      setSession(session);
    });
  };

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentRoute(path);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  // Admin route (secret)
  if (currentRoute === '/admin/nuclear-delete') {
    if (!session) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center max-w-md">
            <h1 className="text-2xl font-bold text-red-600 mb-4">🔐 Acesso Restrito</h1>
            <p className="text-gray-600 mb-4">Você precisa estar autenticado para acessar esta página.</p>
            <button
              onClick={() => navigateTo('/')}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Voltar para Login
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <button
          onClick={() => navigateTo('/')}
          className="mb-4 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
        >
          ← Voltar ao Dashboard
        </button>
        <Suspense fallback={<LoadingFallback />}>
          <NuclearDeleteCandidate />
        </Suspense>
      </div>
    );
  }

  // Normal routes
  return (
    <>
      {!session ? (
        <AuthForm onAuthSuccess={handleAuthSuccess} />
      ) : (
        <Suspense fallback={<LoadingFallback />}>
          <Dashboard />
        </Suspense>
      )}
    </>
  );
}

export default App;