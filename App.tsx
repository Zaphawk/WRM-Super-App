import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import TaskBoard from './components/TaskBoard';
import AIChat from './components/AIChat';
import BriefGenerator from './components/BriefGenerator';
import BookingSystem from './components/BookingSystem';
import { User } from './types';
import { authenticate, sendPasswordResetEmail, getAllUsers } from './services/mockDb';
import { Lock, User as UserIcon, ArrowRight, Mail, ArrowLeft, CheckCircle, Eye, EyeOff } from 'lucide-react';

const App: React.FC = () => {
  // Login State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authView, setAuthView] = useState<'LOGIN' | 'FORGOT_PASSWORD'>('LOGIN');
  
  // Form State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  
  // Reset Password State
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<{loading: boolean, success: boolean, message: string}>({
      loading: false,
      success: false,
      message: ''
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
        setLoginError('Please enter both username and password.');
        return;
    }
    
    const user = authenticate(username, password);
    if (user) {
        setCurrentUser(user);
        setLoginError('');
    } else {
        setLoginError('Invalid credentials. Password is your Full Name (e.g. "Sarah Chief").');
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!resetEmail) return;

      setResetStatus({ loading: true, success: false, message: '' });

      try {
          const result = await sendPasswordResetEmail(resetEmail);
          setResetStatus({ 
              loading: false, 
              success: result.success, 
              message: result.message 
          });
      } catch (error) {
          setResetStatus({ 
              loading: false, 
              success: false, 
              message: 'An error occurred. Please try again.' 
          });
      }
  };

  const fillDemoCredentials = (user: User) => {
      setUsername(user.name);
      setPassword(user.name); // Password is default name
      setLoginError('');
  };

  // Login Screen
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-3xl"></div>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl flex max-w-4xl w-full z-10 overflow-hidden min-h-[550px]">
            {/* Left Side: Branding */}
            <div className="w-1/2 bg-gradient-to-br from-blue-600 to-indigo-800 p-12 hidden md:flex flex-col justify-between text-white">
                <div>
                    <h1 className="text-4xl font-bold mb-2">WRM Super App</h1>
                    <p className="text-blue-100 opacity-80">One Platform. Infinite Possibilities.</p>
                </div>
                <div>
                    <blockquote className="text-lg italic font-light opacity-90 mb-4">
                        "Consolidating agency chaos into structured success."
                    </blockquote>
                    <div className="flex items-center gap-2 text-sm opacity-70">
                         <div className="w-8 h-0.5 bg-white"></div>
                         <span>Internal Tool v1.0</span>
                    </div>
                </div>
            </div>

            {/* Right Side: Auth Forms */}
            <div className="w-full md:w-1/2 p-12 flex flex-col justify-center relative">
                
                {authView === 'LOGIN' ? (
                    <>
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-slate-800 mb-1">Welcome Back</h2>
                            <p className="text-slate-500 text-sm">Please enter your credentials to access the dashboard.</p>
                        </div>

                        {/* Quick Demo Login Chips */}
                        <div className="mb-6">
                            <p className="text-[10px] uppercase font-bold text-slate-400 mb-2">Quick Demo Login</p>
                            <div className="flex flex-wrap gap-2">
                                {getAllUsers().slice(0, 3).map(u => (
                                    <button 
                                        key={u.id}
                                        onClick={() => fillDemoCredentials(u)}
                                        className="text-xs px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md transition-colors border border-slate-200"
                                    >
                                        {u.name} ({u.role})
                                    </button>
                                ))}
                            </div>
                        </div>

                        <form onSubmit={handleLogin} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Username / Email</label>
                                <div className="relative">
                                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                    <input 
                                        type="text" 
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="e.g. Sarah Chief"
                                        className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-xs font-bold text-slate-600 uppercase">Password</label>
                                    <button 
                                        type="button"
                                        onClick={() => setAuthView('FORGOT_PASSWORD')}
                                        className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                    <input 
                                        type={showPassword ? "text" : "password"} 
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Hint: Same as name"
                                        className="w-full pl-10 pr-10 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {loginError && (
                                <div className="text-red-500 text-xs bg-red-50 p-3 rounded-lg flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                    {loginError}
                                </div>
                            )}

                            <button 
                                type="submit" 
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-2"
                            >
                                Login to Dashboard <ArrowRight size={18} />
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <div className="mb-6">
                            <button 
                                onClick={() => {
                                    setAuthView('LOGIN');
                                    setResetStatus({ loading: false, success: false, message: '' });
                                }}
                                className="text-slate-400 hover:text-slate-600 flex items-center gap-1 text-sm mb-4"
                            >
                                <ArrowLeft size={16} /> Back to Login
                            </button>
                            <h2 className="text-2xl font-bold text-slate-800 mb-1">Reset Password</h2>
                            <p className="text-slate-500 text-sm">Enter your work email to receive a reset link.</p>
                        </div>

                        {!resetStatus.success ? (
                            <form onSubmit={handleForgotPassword} className="space-y-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Work Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                                        <input 
                                            type="email" 
                                            value={resetEmail}
                                            onChange={(e) => setResetEmail(e.target.value)}
                                            placeholder="e.g. sarah@wrm.com"
                                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all text-sm"
                                            required
                                        />
                                    </div>
                                </div>

                                {resetStatus.message && !resetStatus.success && (
                                    <div className="text-red-500 text-xs bg-red-50 p-3 rounded-lg">
                                        {resetStatus.message}
                                    </div>
                                )}

                                <button 
                                    type="submit" 
                                    disabled={resetStatus.loading}
                                    className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-3 rounded-lg shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    {resetStatus.loading ? 'Sending Link...' : 'Send Reset Link'}
                                </button>
                            </form>
                        ) : (
                            <div className="bg-green-50 p-6 rounded-xl border border-green-100 text-center">
                                <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <CheckCircle size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-green-800 mb-2">Check Your Inbox</h3>
                                <p className="text-sm text-green-700 mb-6">
                                    {resetStatus.message}
                                </p>
                                <button 
                                    onClick={() => {
                                        setAuthView('LOGIN');
                                        setResetStatus({ loading: false, success: false, message: '' });
                                    }}
                                    className="text-sm font-semibold text-green-700 hover:text-green-900 underline"
                                >
                                    Return to Login
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
      </div>
    );
  }

  // Authenticated Layout
  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={() => setCurrentUser(null)} 
      />
      
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <TopBar user={currentUser} />
        
        <main className="flex-1 overflow-y-auto p-6 scroll-smooth">
            <div className="max-w-7xl mx-auto h-full">
                {/* Dynamic Content Based on Tab */}
                
                {activeTab === 'dashboard' && (
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)]">
                        {/* Left Column: Tasks */}
                        <div className="lg:col-span-5 h-full">
                             <TaskBoard currentUser={currentUser} />
                        </div>
                        
                        {/* Middle Column: Chat & Utilities */}
                        <div className="lg:col-span-4 flex flex-col gap-6 h-full">
                            <div className="h-3/5">
                                <AIChat />
                            </div>
                            <div className="h-2/5">
                                <BookingSystem />
                            </div>
                        </div>
                        
                        {/* Right Column: Brief Generator */}
                        <div className="lg:col-span-3 h-full">
                            <BriefGenerator />
                        </div>
                    </div>
                )}

                {activeTab === 'tasks' && (
                     <div className="h-full">
                        <TaskBoard currentUser={currentUser} />
                     </div>
                )}

                {activeTab === 'briefs' && (
                    <div className="h-full max-w-3xl mx-auto">
                        <BriefGenerator />
                    </div>
                )}
                
                {activeTab === 'office' && (
                    <div className="h-full max-w-2xl mx-auto pt-10">
                        <BookingSystem />
                    </div>
                )}
            </div>
        </main>
      </div>
    </div>
  );
};

export default App;