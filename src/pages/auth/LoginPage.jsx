import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Activity, Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import { loginApi } from '../../services/authService';
import { useBranchContext } from '../../context/BranchContext';
import BranchSelectionModal from '../../components/modals/BranchSelectionModal';
import Button from '../../components/ui/Button';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher';
import { getRoleDefaultRoute } from '../../utils/roleUtils';

export default function LoginPage() {
  const { t } = useTranslation(['auth', 'common']);
  const [email, setEmail] = useState(import.meta.env.DEV ? 'dr.ahmed@clinica.test' : '');
  const [password, setPassword] = useState(import.meta.env.DEV ? '12345678' : '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [pendingBranches, setPendingBranches] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);

  const navigate = useNavigate();
  const { user, loading, processLoginData, selectBranch } = useBranchContext();

  // If user is already authenticated on mount, redirect to their role dashboard
  useEffect(() => {
    if (user && !loading) {
      navigate(getRoleDefaultRoute(user), { replace: true });
    }
  }, [user, loading, navigate]);

  const handleRedirectForUser = (userObj) => {
    navigate(getRoleDefaultRoute(userObj), { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await loginApi(email, password);
      const userData = data?.user || null;
      setLoggedInUser(userData);

      const result = processLoginData(data);

      if (result.needsBranchSelection) {
        setPendingBranches(result.branches);
        setShowModal(true);
      } else {
        handleRedirectForUser(userData);
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || t('auth:login_failed'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleBranchSelect = (branchId) => {
    selectBranch(branchId);
    setShowModal(false);
    handleRedirectForUser(loggedInUser);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4 relative">
      {/* Top Language Switcher bar */}
      <div className="absolute top-4 end-4 z-10">
        <LanguageSwitcher className="bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700 hover:text-white" />
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-800">
        {/* Header Branding */}
        <div className="bg-slate-950 p-8 text-center border-b border-slate-800">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-clinic-600/10 text-clinic-400 border border-clinic-500/20 mb-3">
            <Activity className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">{t('common:brand.name')}</h1>
          <p className="text-xs text-slate-400 mt-1 font-medium">{t('auth:subtitle')}</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-red-50 text-red-700 text-xs font-semibold border border-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {t('auth:email_label')}
            </label>
            <div className="relative">
              <Mail className="absolute start-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('auth:email_placeholder')}
                className="w-full ps-10 pe-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-clinic-500 focus:bg-white transition-all text-start"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              {t('auth:password_label')}
            </label>
            <div className="relative">
              <Lock className="absolute start-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('auth:password_placeholder')}
                className="w-full ps-10 pe-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-clinic-500 focus:bg-white transition-all text-start"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            loadingText={t('auth:authenticating')}
            leftIcon={<LogIn className="h-4 w-4" />}
            className="w-full justify-center py-3 font-bold text-sm shadow-lg shadow-clinic-600/20"
          >
            <span>{t('auth:sign_in_btn')}</span>
          </Button>

          {/* Quick Demo Credentials (Development Only — Stripped from Production Builds) */}
          {import.meta.env.DEV && (
            <div className="pt-3 border-t border-slate-100">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 text-center">
                {t('auth:demo_title')}
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('dr.ahmed@clinica.test');
                    setPassword('12345678');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-clinic-50 hover:border-clinic-200 text-slate-700 hover:text-clinic-700 font-semibold transition-colors text-start cursor-pointer"
                >
                  {t('auth:demo_doctor')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('reception.branch1@clinica.test');
                    setPassword('12345678');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-clinic-50 hover:border-clinic-200 text-slate-700 hover:text-clinic-700 font-semibold transition-colors text-start cursor-pointer"
                >
                  {t('auth:demo_receptionist')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('reception.branch2@clinica.test');
                    setPassword('12345678');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-clinic-50 hover:border-clinic-200 text-slate-700 hover:text-clinic-700 font-semibold transition-colors text-start cursor-pointer"
                >
                  📋 {t('auth:demo_receptionist')} (2)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@platform.test');
                    setPassword('12345678');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-purple-50 hover:border-purple-200 text-slate-700 hover:text-purple-700 font-semibold transition-colors text-start cursor-pointer"
                >
                  {t('auth:demo_owner')}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Branch Selection Modal for Case B (>1 branch) */}
      <BranchSelectionModal
        isOpen={showModal}
        branches={pendingBranches}
        onSelectBranch={handleBranchSelect}
      />
    </div>
  );
}
