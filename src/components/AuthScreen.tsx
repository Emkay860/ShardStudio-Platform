import { useState } from 'react';
import { Shield, Sparkles, Loader2 } from 'lucide-react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup } from 'firebase/auth';
import brandImage from '../assets/images/shardstudio_brand_1780902476463.png';

interface AuthScreenProps {
  onAuthenticate: (email: string, isSignUp: boolean, initialAppName?: string) => void;
}

export default function AuthScreen({ onAuthenticate }: AuthScreenProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      if (user && user.email) {
        onAuthenticate(user.email, false);
      }
    } catch (err: any) {
      console.error("Authentication Error: ", err);
      if (err?.code === 'auth/popup-closed-by-user') {
        setError('Sign-in popup was closed before completing auth.');
      } else {
        setError(err?.message || 'Failed to authenticate via Google Auth production gateway.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 select-none" id="auth-panel">
      <div className="w-full max-w-4xl grid md:grid-cols-12 bg-white rounded-3xl overflow-hidden shadow-xl border border-zinc-200/80">
        
        {/* Left Side: Branding and Context Splash */}
        <div className="md:col-span-5 bg-zinc-950 p-8 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Subtle grid background */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))]" />
          
          <div className="relative z-10 space-y-8">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-white text-zinc-900 flex items-center justify-center font-extrabold text-lg tracking-wide border border-zinc-800 shadow-md">
                <span>S</span>
              </div>
              <div>
                <span className="font-heading font-black tracking-tight text-white uppercase text-sm block">ShardStudio Platform</span>
                <span className="text-[9px] font-mono text-zinc-400 tracking-widest block font-bold uppercase">Enterprise Console</span>
              </div>
            </div>

            <div className="space-y-4">
              <h1 className="text-2xl md:text-3xl font-extrabold font-heading tracking-tight leading-tight uppercase">
                PRODUCTION IDENTITY SECTOR
              </h1>
              <p className="text-zinc-400 text-xs leading-relaxed font-sans">
                ShardStudio leverages modern Federated Google Auth to securely map node developers to their active cloud cluster workspaces and routing sharding tables.
              </p>
            </div>

            {/* Visual platform representation */}
            <div className="rounded-xl overflow-hidden border border-zinc-800 bg-zinc-900/65 group">
              <img 
                src={brandImage} 
                alt="ShardStudio Node Cluster Graph" 
                className="w-full h-auto object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="relative z-10 space-y-4 border-t border-zinc-800/80 pt-6 mt-8">
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
              <Shield className="w-3" />
              IDENTITY SECURED BY FIREBASE
            </span>
            <p className="text-zinc-500 text-[10px] leading-relaxed font-semibold">
              Authentication is authorized directly through Google Accounts. ShardStudio does not store, log, or transmit raw password materials across our gateway boundaries.
            </p>
          </div>
        </div>

        {/* Right Side: Form Controls */}
        <div className="md:col-span-7 p-8 md:p-12 flex flex-col justify-center space-y-8 bg-zinc-50/40">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-zinc-900">
              <span className="font-heading font-extrabold text-lg tracking-tight uppercase">
                CRITICAL GATEWAY AUTHORIZATION
              </span>
              <Sparkles className="w-4 text-emerald-500 animate-pulse" />
            </div>
            <p className="text-xs text-zinc-500 font-sans">
              Connect your Google OAuth Developer profile to access your high-speed application shards, workspace tables, and production logs.
            </p>
          </div>

          <div className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-150 rounded-xl text-rose-800 text-xs flex items-center gap-2">
                <span className="font-bold">Security Intercept:</span>
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full bg-white hover:bg-zinc-50 text-zinc-800 font-bold py-3.5 px-4 border border-zinc-200 hover:border-zinc-300 rounded-2xl text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-3 shadow-3xs cursor-pointer disabled:opacity-50"
              id="google-signin-btn"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin text-zinc-500" />
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M5.266 9.765A7.077 7.077 0 0112 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.642 1.091 14.973 0 12 0 7.354 0 3.307 2.67 1.242 6.551l4.024 3.214z"
                  />
                  <path
                    fill="#34A853"
                    d="M16.04 15.34a7.014 7.014 0 01-4.04 1.25c-3.132 0-5.8-2.146-6.736-5.04l-4.028 3.218C3.307 21.33 7.354 24 12 24c2.836 0 5.53-.982 7.636-2.836l-3.596-3.824z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.273c0-.818-.082-1.609-.218-2.382H12v4.51h6.464a5.527 5.527 0 01-2.4 3.636l3.596 3.824c2.106-1.854 3.83-4.99 3.83-9.588z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.264 14.232l-4.028 3.218a11.962 11.962 0 010-10.9l4.028 3.218C4.33 11.132 4.33 12.868 5.264 14.232z"
                  />
                </svg>
              )}
              <span>{loading ? 'Routing OAuth request...' : 'Authorize with Google SSO'}</span>
            </button>
          </div>

          <div className="bg-zinc-100/50 border border-zinc-200/60 rounded-2xl p-5 text-[10px] font-mono text-zinc-500 leading-normal space-y-1.5 ">
            <span className="font-bold text-zinc-700 block text-xs tracking-tight uppercase font-sans">PRODUCTION TRUST MATRICES:</span>
            <ul className="list-disc pl-3.5 space-y-1 text-zinc-500">
              <li>Direct OAuth secure handshake protocol</li>
              <li>Fully compliant multi-tenant schema isolation</li>
              <li>AES-256 database cluster envelope credentials</li>
            </ul>
          </div>
        </div>

      </div>
    </div>
  );
}
