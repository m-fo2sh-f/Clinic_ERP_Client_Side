import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Stethoscope,
  Users,
  Settings,
  Activity,
  ChevronDown,
  User,
  LogOut,
  Menu,
  X,
  Key,
  Printer,
  Receipt,
} from 'lucide-react';
import Select from '../components/ui/Select';
import LanguageSwitcher from '../components/ui/LanguageSwitcher';
import { useBranchContext } from '../context/BranchContext';
import { getUserRoles } from '../utils/roleUtils';

const getPageHeaderInfo = (pathname, t) => {
  if (pathname.startsWith('/dashboard')) {
    return { title: t('page_titles.dashboard_title'), subtitle: t('page_titles.dashboard_subtitle') };
  }
  if (pathname.startsWith('/doctor')) {
    return { title: t('page_titles.doctor_title'), subtitle: t('page_titles.doctor_subtitle') };
  }
  if (pathname.startsWith('/patients')) {
    return { title: t('page_titles.patients_title'), subtitle: t('page_titles.patients_subtitle') };
  }
  if (pathname.startsWith('/settings/prescription')) {
    return { title: t('page_titles.prescription_settings_title'), subtitle: t('page_titles.prescription_settings_subtitle') };
  }
  if (pathname.startsWith('/settings/vitals')) {
    return { title: t('page_titles.vitals_settings_title'), subtitle: t('page_titles.vitals_settings_subtitle') };
  }
  if (pathname.startsWith('/settings/services')) {
    return { title: t('page_titles.services_settings_title'), subtitle: t('page_titles.services_settings_subtitle') };
  }
  if (pathname.startsWith('/settings')) {
    return { title: t('page_titles.settings_title'), subtitle: t('page_titles.settings_subtitle') };
  }
  return null;
};

export default function DashboardLayout({ children }) {
  const { t } = useTranslation('common');
  const { branches, selectedBranchId, selectBranch, activeBranch, user, logout } = useBranchContext();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = user || {
    name: 'User',
    roles: [],
    email: '',
  };

  const pageHeader = getPageHeaderInfo(location.pathname, t);

  const userRoles = getUserRoles(currentUser);
  const userRolesDisplay = userRoles.map((r) => r.replace('_', ' ')).join(', ') || 'User';

  const canAccessReception = userRoles.length === 0 || userRoles.includes('receptionist') || userRoles.includes('clinic_owner') || userRoles.includes('tenant_admin');
  const canAccessDoctor = userRoles.includes('doctor') || userRoles.includes('clinic_owner');
  const isOwnerOrAdmin = userRoles.includes('clinic_owner') || userRoles.includes('tenant_admin') || userRoles.includes('super_admin');
  const isDoctor = userRoles.includes('doctor');

  // RBAC checks for Settings dropdown
  const canAccessSettings = isOwnerOrAdmin || isDoctor;
  const canAccessPrescription = isOwnerOrAdmin || isDoctor;
  const canAccessVitals = isOwnerOrAdmin || isDoctor;
  const canAccessServices = isOwnerOrAdmin || isDoctor;

  const settingsSubItems = [
    ...(canAccessPrescription
      ? [
        {
          name: t('nav.prescription_layout'),
          href: '/settings/prescription',
          icon: Printer,
          active: location.pathname === '/settings/prescription',
        },
      ]
      : []),
    ...(canAccessServices
      ? [
        {
          name: t('nav.clinic_services'),
          href: '/settings/services',
          icon: Receipt,
          active: location.pathname === '/settings/services',
        },
      ]
      : []),
    ...(canAccessVitals
      ? [
        {
          name: t('nav.vitals'),
          href: '/settings/vitals',
          icon: LayoutDashboard,
          active: location.pathname === '/settings/vitals',
        },
      ]
      : []),
  ];

  const menuItems = [
    ...(canAccessReception
      ? [
        {
          name: t('nav.dashboard'),
          icon: LayoutDashboard,
          href: '/dashboard',
          active: location.pathname === '/dashboard',
        },
      ]
      : []),
    ...(canAccessDoctor
      ? [
        {
          name: t('nav.doctor_room'),
          icon: Stethoscope,
          href: '/doctor',
          active: location.pathname === '/doctor',
        },
      ]
      : []),
    {
      name: t('nav.patients_directory'),
      icon: Users,
      href: '/patients',
      active: location.pathname === '/patients',
    },
  ];

  // Optional: Shortcut to toggle sidebar with Alt + S or Esc to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isSidebarOpen) {
        setIsSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-x-hidden">
      {/* 
        Collapsible Push Sidebar:
        When open: Takes w-64 of physical layout space and pushes the dashboard smoothly.
        When closed: Collapses to w-0, giving the dashboard 100% of the screen width.
      */}
      <aside
        className={`bg-slate-900 text-white shrink-0 shadow-xl flex flex-col transition-all duration-300 ease-in-out overflow-hidden z-20 ${isSidebarOpen ? 'w-64 border-e border-slate-800' : 'w-0 border-e-0'
          }`}
        aria-hidden={!isSidebarOpen}
      >
        {/* Fixed-width inner wrapper (w-64) keeps menu text & layout stable during expand/collapse */}
        <div className="w-64 flex flex-col h-full min-h-screen">
          {/* Brand Logo & Collapse Button */}
          <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="bg-clinic-500 text-white p-1.5 rounded-lg shadow-sm">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight m-0 text-white leading-tight">
                  {t('brand.name')}
                </h1>
                <p className="text-[10px] text-clinic-400 font-semibold uppercase tracking-wider m-0">
                  {t('brand.subtitle')}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title={t('nav.collapse_sidebar')}
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Sidebar Menu Items */}
          <nav className="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto">
            {menuItems.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${item.active
                  ? 'bg-clinic-600 text-white shadow-md shadow-clinic-600/20'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <span>{item.name}</span>
              </Link>
            ))}

            {/* Collapsible Settings Dropdown for Authorized Roles */}
            {canAccessSettings && settingsSubItems.length > 0 && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen((prev) => !prev)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${location.pathname.startsWith('/settings')
                    ? 'bg-slate-800 text-white border border-slate-700/60'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  aria-expanded={isSettingsOpen}
                >
                  <div className="flex items-center gap-3">
                    <Settings className="h-5 w-5 shrink-0 text-clinic-400" />
                    <span>{t('nav.settings')}</span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 text-slate-400 ${isSettingsOpen ? 'rotate-180 text-white' : ''
                      }`}
                  />
                </button>

                {isSettingsOpen && (
                  <div className="mt-1 space-y-1 me-3 pe-3 border-e-2 border-slate-800 animate-in fade-in slide-in-from-top-1 duration-150">
                    {settingsSubItems.map((sub) => {
                      const SubIcon = sub.icon;
                      return (
                        <Link
                          key={sub.href}
                          to={sub.href}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${sub.active
                            ? 'bg-clinic-600 text-white font-bold shadow-xs'
                            : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                            }`}
                        >
                          <SubIcon className="h-4 w-4 shrink-0 text-clinic-400" />
                          <span>{sub.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </nav>

          {/* Sidebar Footer Info */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/40 text-xs text-slate-400 space-y-2 shrink-0">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-300 bg-slate-800/60 p-2.5 rounded-lg border border-slate-800">
              <div className="flex items-center gap-1.5 truncate">
                <Key className="h-3.5 w-3.5 text-clinic-400 shrink-0" />
                <span className="truncate">{activeBranch?.name || t('branch.main')}</span>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-clinic-500/20 text-clinic-300">
                {t('profile.clinic')}
              </span>
            </div>
            <div className="text-center text-[10px] text-slate-500">
              {t('brand.version')}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Dashboard Area: Dynamically takes all remaining width and slides smoothly */}
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out">
        {/* Header Bar — Responsive 2-Tier on < lg, Single Unified on lg+ */}
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-20 shadow-xs transition-all">
          <div className="px-3 sm:px-6 py-2.5 lg:py-0 lg:h-16 flex flex-wrap lg:flex-nowrap items-center justify-between gap-y-2 gap-x-2 sm:gap-x-4">
            {/* Left section: Sidebar toggle + Page identity */}
            <div className="order-1 flex items-center gap-2 sm:gap-3 shrink-0">
              {/* Toggle Button for Push Sidebar */}
              <button
                onClick={() => setIsSidebarOpen((prev) => !prev)}
                className={`p-1.5 sm:p-2 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer border shadow-xs ${isSidebarOpen
                  ? 'bg-clinic-50 text-clinic-700 border-clinic-200'
                  : 'bg-slate-50/70 text-slate-700 hover:text-clinic-700 hover:bg-clinic-50/80 border-slate-200'
                  }`}
                title={isSidebarOpen ? t('nav.collapse_sidebar') : t('nav.expand_sidebar')}
              >
                <Menu className="h-4.5 w-4.5 sm:h-5 sm:w-5 text-clinic-600" />
                <span className="text-xs font-bold hidden md:inline">
                  {isSidebarOpen ? t('nav.hide_menu') : t('nav.toggle_menu')}
                </span>
              </button>

              {/* Brand Logo & Name (Shown when sidebar is collapsed) */}
              {!isSidebarOpen && (
                <div className="hidden sm:flex items-center gap-2 animate-in fade-in duration-200">
                  <div className="bg-clinic-500 text-white p-1.5 rounded-lg shadow-xs">
                    <Activity className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
                  </div>
                  <span className="font-extrabold text-sm text-slate-800 tracking-tight hidden xl:inline">
                    {t('brand.name')}
                  </span>
                </div>
              )}

              {/* Dynamic Page Title & Subtitle */}
              {pageHeader && (
                <div className=" pe-2.5 me-1 block">
                  <h2 className="text-xs sm:text-sm font-bold text-slate-800 leading-tight m-0">
                    {pageHeader.title}
                  </h2>
                  <p className="text-[10px] text-slate-400 font-medium leading-tight m-0 hidden sm:block">
                    {pageHeader.subtitle}
                  </p>
                </div>
              )}
            </div>

            {/* Right Controls (order-2 on < lg): Language Switcher, Branch Switcher & User Profile */}
            <div className="order-2 lg:order-3 flex items-center gap-2 sm:gap-3 shrink-0 ms-auto lg:ms-0">
              {/* Language Switcher */}
              <LanguageSwitcher />

              {/* Branch Switcher Select Header */}
              <div className="w-32 sm:w-44 lg:w-48">
                <Select
                  value={selectedBranchId || ''}
                  onChange={(e) => {
                    selectBranch(e.target.value);
                  }}
                  className="py-1 sm:py-1.5 ps-2 pe-6 sm:pe-8 border-slate-200 bg-slate-50/50 hover:bg-white text-[11px] sm:text-xs font-bold text-slate-700 cursor-pointer"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </Select>
              </div>

              {/* User Profile dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-1.5 sm:gap-2 p-1 sm:p-1.5 rounded-lg hover:bg-slate-50 text-start transition-colors cursor-pointer"
                >
                  <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-full bg-clinic-100 border border-clinic-250 flex items-center justify-center font-bold text-clinic-700 text-xs shrink-0">
                    {currentUser.name
                      ? currentUser.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()
                      : 'US'}
                  </div>
                  <div className="hidden xl:block">
                    <p className="text-xs font-bold text-slate-800 leading-none">{currentUser.name}</p>
                    <p className="text-[10px] text-slate-450 mt-0.5 leading-none capitalize">
                      {userRolesDisplay}
                    </p>
                  </div>
                  <ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-slate-400 hidden sm:block" />
                </button>

                {/* Profile Card Overlay */}
                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                    <div className="absolute end-0 mt-2.5 w-64 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-4 animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="border-b border-slate-100 pb-3 mb-3">
                        <p className="text-sm font-bold text-slate-900">{currentUser.name}</p>
                        <p className="text-xs text-slate-450">{currentUser.email}</p>
                        <p className="text-[10px] text-clinic-700 font-bold bg-clinic-50 w-fit px-2 py-0.5 rounded mt-1.5 uppercase">
                          {userRolesDisplay}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <button
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate('/settings');
                          }}
                          className="w-full text-start text-xs font-medium text-slate-600 hover:bg-slate-50 px-2 py-2 rounded-md flex items-center gap-2 cursor-pointer"
                        >
                          <User className="h-4 w-4" />
                          <span>{t('profile.my_settings')}</span>
                        </button>
                        <button
                          onClick={handleLogout}
                          className="w-full text-start text-xs font-medium text-red-650 hover:bg-red-50 px-2 py-2 rounded-md flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="h-4 w-4" />
                          <span>{t('profile.logout')}</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Middle Section on lg+ (order-2) / Row 2 on < lg (order-3): Page Action Controls */}
            <div
              id="layout-header-actions"
              className="order-3 lg:order-2 w-full lg:w-auto flex-1 flex items-center justify-start lg:justify-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar pt-1.5 lg:pt-0 border-t border-slate-100 lg:border-t-0 empty:hidden"
            ></div>
          </div>
        </header>

        {/* Content Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
