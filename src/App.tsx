import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Ideation from './pages/Ideation';
import Tracking from './pages/Tracking';
import Integrations from './pages/Integrations';
import Library from './pages/Library';
import Analytics from './pages/Analytics';
import Collaboration from './pages/Collaboration';
import Strategy from './pages/Strategy';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Pricing from './pages/Pricing';
import Success from './pages/Success';
import ProtectedRoute from './components/ProtectedRoute';
import SubscriptionStatus from './components/SubscriptionStatus';
import ErrorBoundary from './components/ErrorBoundary';
import ToastContainer from './components/ToastContainer';
import PerformanceMonitor from './components/performance/PerformanceMonitor';
import { useToast } from './hooks/useToast';
import { useAuth } from './hooks/useAuth';

function App() {
  const { toasts, removeToast } = useToast();
  const { user } = useAuth();

  return (
    <DndProvider backend={HTML5Backend}>
      <Router>
        <ErrorBoundary>
          <div className="min-h-screen bg-cream">
            {user && <Navigation />}
            <main className="transition-all duration-300 ease-in-out">
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/success" element={<Success />} />
                
                {/* Protected routes */}
                <Route path="/" element={
                  <ProtectedRoute>
                    <div className="space-y-6">
                      <div className="max-w-7xl mx-auto px-6 pt-6">
                        <SubscriptionStatus />
                      </div>
                      <Dashboard />
                    </div>
                  </ProtectedRoute>
                } />
                <Route path="/calendar" element={
                  <ProtectedRoute>
                    <Calendar />
                  </ProtectedRoute>
                } />
                <Route path="/ideation" element={
                  <ProtectedRoute>
                    <Ideation />
                  </ProtectedRoute>
                } />
                <Route path="/strategy" element={
                  <ProtectedRoute>
                    <Strategy />
                  </ProtectedRoute>
                } />
                <Route path="/tracking" element={
                  <ProtectedRoute>
                    <Tracking />
                  </ProtectedRoute>
                } />
                <Route path="/integrations" element={
                  <ProtectedRoute>
                    <Integrations />
                  </ProtectedRoute>
                } />
                <Route path="/library" element={
                  <ProtectedRoute>
                    <Library />
                  </ProtectedRoute>
                } />
                <Route path="/analytics" element={
                  <ProtectedRoute>
                    <Analytics />
                  </ProtectedRoute>
                } />
                <Route path="/collaboration" element={
                  <ProtectedRoute>
                    <Collaboration />
                  </ProtectedRoute>
                } />
                <Route path="/settings" element={
                  <ProtectedRoute>
                    <Settings />
                  </ProtectedRoute>
                } />
              </Routes>
            </main>
            <ToastContainer toasts={toasts} onRemoveToast={removeToast} />
            <PerformanceMonitor />
          </div>
        </ErrorBoundary>
      </Router>
    </DndProvider>
  );
}

export default App;