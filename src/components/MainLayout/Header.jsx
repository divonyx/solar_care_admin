import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Menu } from 'lucide-react';
import { useTranslation } from '../../i18n/languageContextValue';
import { SUPPORTED_LANGUAGES } from '../../i18n/translations';

function AdminAvatar({ name = 'Admin', avatarUrl }) {
    const [imgFailed, setImgFailed] = useState(false);

    const initials =
        String(name || 'A')
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0].toUpperCase())
            .join('') || 'A';

    if (avatarUrl && !imgFailed) {
        return (
            <img
                src={avatarUrl}
                alt={name}
                onError={() => setImgFailed(true)}
                className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200 shrink-0"
            />
        );
    }

    if (avatarUrl) {
        return (
            <span className="w-8 h-8 rounded-full bg-blue-50 text-[#00397F] text-xs font-bold ring-1 ring-blue-200 inline-flex items-center justify-center shrink-0">
                {initials}
            </span>
        );
    }

    return (
        <span className="w-8 h-8 rounded-full overflow-hidden ring-1 ring-slate-200 bg-slate-100 inline-flex items-center justify-center shrink-0">
            <svg viewBox="0 0 36 36" className="w-full h-full" aria-hidden="true">
                <rect width="36" height="36" fill="#E2E8F0" />
                <path d="M5 36c1.5-7 7-10 13-10s11.5 3 13 10H5Z" fill="#1E293B" />
                <path d="M14.5 26 18 32l3.5-6h-7Z" fill="#FFFFFF" />
                <rect x="15.5" y="21" width="5" height="5" rx="2" fill="#E5B591" />
                <circle cx="18" cy="15.5" r="6.8" fill="#EBC09E" />
                <path
                    d="M11.3 14.5c0-4.2 3-7 6.7-7s6.7 2.8 6.7 7c-.6-2.2-2.4-3.6-6.7-3.6s-6.1 1.4-6.7 3.6Z"
                    fill="#1E293B"
                />
                <path
                    d="M12.2 17.5c.6 3.2 2.9 5.1 5.8 5.1s5.2-1.9 5.8-5.1c-.8 1.5-2.6 2.5-5.8 2.5s-5-1-5.8-2.5Z"
                    fill="#1E293B"
                    opacity="0.9"
                />
            </svg>
        </span>
    );
}

const Header = ({
    onToggleSidebar,
    notificationCount = 0,
    notifications = [],
    onNotificationClick,
    onViewAllNotifications,
    user = { name: 'Admin', role: 'Super Admin' },
    onProfileAction,
    onLanguageChange,
}) => {
    const { lang, setLanguage, t } = useTranslation();
    const [openMenu, setOpenMenu] = useState(null);
    const rightControlsRef = useRef(null);

    const activeLanguage =
        SUPPORTED_LANGUAGES.find((item) => item.code === lang) || SUPPORTED_LANGUAGES[0];

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (rightControlsRef.current && !rightControlsRef.current.contains(event.target)) {
                setOpenMenu(null);
            }
        };
        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);


    const toggleMenu = (menuName) => {
        setOpenMenu((prev) => (prev === menuName ? null : menuName));
    };

    return (
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-20">
            <div className="h-16 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
                <div className="flex items-center gap-1.5 sm:gap-4 flex-1 min-w-0">
                    <button
                        type="button"
                        onClick={onToggleSidebar}
                        aria-label={t('header.toggleSidebar')}
                        className="p-2 -ml-1 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
                    >
                        <Menu className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                    </button>
                </div>

                <div ref={rightControlsRef} className="flex items-center gap-1.5 sm:gap-4 shrink-0">
                    <div className="relative">
                        <button
                            type="button"
                            aria-label={t('header.notifications')}
                            onClick={() => {
                                toggleMenu('notifications');
                                onNotificationClick?.();
                            }}
                            className="relative p-2 rounded-full text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                            <Bell className="w-[20px] h-[20px]" strokeWidth={1.9} aria-hidden="true" />
                            {notificationCount > 0 && (
                                <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-white text-[10px] font-bold flex items-center justify-center leading-none ring-2 ring-white">
                                    {notificationCount > 99 ? '99+' : notificationCount}
                                </span>
                            )}
                        </button>

                        {openMenu === 'notifications' && (
                            <div className="max-sm:fixed max-sm:left-3 max-sm:right-3 max-sm:top-[68px] sm:absolute sm:right-0 sm:mt-2 sm:w-80 rounded-xl bg-white border border-slate-200 shadow-lg py-2 z-30">
                                <div className="px-3.5 py-1.5 border-b border-slate-100 flex items-center justify-between">
                                    <span className="text-[13px] font-semibold text-slate-800">{t('header.notifications')}</span>
                                    <span className="text-[11px] font-medium text-[#00397F]">
                                        {notificationCount} {t('header.total')}
                                    </span>
                                </div>
                                {notifications.length === 0 ? (
                                    <div className="px-3.5 py-5 text-center text-xs text-slate-400">
                                        {t('header.noNotifications')}
                                    </div>
                                ) : (
                                    <div className="divide-y divide-slate-100 text-[12.5px] max-h-72 overflow-y-auto">
                                        {notifications.map((item) => (
                                            <button
                                                key={item.rawId || item.id}
                                                type="button"
                                                onClick={() => {
                                                    setOpenMenu(null);
                                                    onViewAllNotifications?.();
                                                }}
                                                className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50 cursor-pointer transition-colors"
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="font-medium text-slate-800 truncate">{item.title}</p>
                                                    <span className="text-[10px] font-semibold text-slate-400 shrink-0">
                                                        {item.channel}
                                                    </span>
                                                </div>
                                                <p className="text-slate-500 text-[11.5px] mt-0.5 truncate">
                                                    {item.customerName}
                                                    {item.createdDate && item.createdDate !== '—' ? ` · ${item.createdDate}` : ''}
                                                </p>
                                            </button>
                                        ))}
                                    </div>
                                )}
                                {onViewAllNotifications && (
                                    <div className="pt-1.5 mt-1 border-t border-slate-100 px-3.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpenMenu(null);
                                                onViewAllNotifications();
                                            }}
                                            className="w-full py-1.5 text-center text-xs font-semibold text-[#00397F] hover:underline cursor-pointer"
                                        >
                                            {t('header.viewAllNotifications')}
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => toggleMenu('lang')}
                            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-slate-200/90 bg-white hover:bg-slate-50 px-2.5 sm:px-3.5 py-1.5 text-[12px] sm:text-[13px] font-medium text-slate-700 transition-colors cursor-pointer"
                        >
                            <span>{activeLanguage.label}</span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 text-slate-500 transition-transform ${openMenu === 'lang' ? 'rotate-180' : ''}`}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                        </button>

                        {openMenu === 'lang' && (
                            <div className="absolute right-0 mt-2 w-36 max-w-[calc(100vw-1.5rem)] rounded-xl bg-white border border-slate-200 shadow-lg py-1 z-30">
                                {SUPPORTED_LANGUAGES.map((item) => (
                                    <button
                                        key={item.code}
                                        type="button"
                                        onClick={() => {
                                            setLanguage(item.code);
                                            setOpenMenu(null);
                                            onLanguageChange?.(item.label);
                                        }}
                                        className={`w-full text-left px-3.5 py-1.5 text-[13px] hover:bg-slate-50 cursor-pointer flex items-center justify-between ${lang === item.code ? 'text-[#00397F] font-semibold' : 'text-slate-700'}`}
                                    >
                                        <span>{item.label}</span>
                                        <span className="text-[11px] text-slate-400">{item.shortLabel}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => toggleMenu('profile')}
                            className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full py-1 pl-0.5 pr-1 sm:pl-1 sm:pr-2 hover:bg-slate-100/80 transition-colors cursor-pointer"
                        >
                            <AdminAvatar
                                key={user?.avatarUrl || 'default'}
                                name={user?.name}
                                avatarUrl={user?.avatarUrl}
                            />
                            <span className="hidden sm:inline text-[13.5px] font-medium text-slate-700">
                                {user?.name || 'Admin'}
                            </span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 text-slate-500 transition-transform ${openMenu === 'profile' ? 'rotate-180' : ''}`}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                        </button>

                        {openMenu === 'profile' && (
                            <div className="absolute right-0 mt-2 w-44 max-w-[calc(100vw-1.5rem)] rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-30">
                                <div className="px-3.5 py-1.5 border-b border-slate-100">
                                    <p className="text-[13px] font-semibold text-slate-800">{user?.name || 'Admin'}</p>
                                    <p className="text-[11.5px] text-slate-500">{user?.role || 'Super Admin'}</p>
                                </div>
                                {[
                                    { key: 'profile', label: t('header.profile') },
                                    { key: 'settings', label: t('header.settings') },
                                    { key: 'logout', label: t('header.logout') },
                                ].map((item) => (
                                    <button
                                        key={item.key}
                                        type="button"
                                        onClick={() => {
                                            setOpenMenu(null);
                                            onProfileAction?.(item.key);
                                        }}
                                        className={`w-full text-left px-3.5 py-1.5 text-[13px] hover:bg-slate-50 cursor-pointer ${item.key === 'logout' ? 'text-rose-600' : 'text-slate-700'}`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;