import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Outlet, useInRouterContext, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import Header from './Header';
import Sidebar from './Sidebar';
import { fetchProfile, logout, updateProfile } from '../Redux/Slice/authSlice';
import { LANGUAGE_CODES, normalizeRoleName, resolveProfileImageUrl } from '../../utils/auth';

function MainLayoutShell({
    children,
    activeKey,
    currentPath,
    onSelectMenu,
    notificationCount = 3,
    searchQuery: controlledSearch,
    onSearchChange,
    user,
    onProfileAction,
    onLanguageChange,
    onPromoLearnMore,
}) {
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
    const [internalSearch, setInternalSearch] = useState('');

    const resolvedUser = user || { name: 'Admin', role: 'Administrator' };
    const searchValue = controlledSearch !== undefined ? controlledSearch : internalSearch;

    const handleSearchChange = (value) => {
        if (controlledSearch === undefined) {
            setInternalSearch(value);
        }
        onSearchChange?.(value);
    };

    const handleToggleSidebar = () => {
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
            setIsMobileSidebarOpen((prev) => !prev);
        } else {
            setIsDesktopCollapsed((prev) => !prev);
        }
    };

    return (
        <div className="min-h-screen flex bg-[#F4F7FA] text-slate-800 overflow-x-clip">
            <Sidebar
                activeKey={activeKey}
                currentPath={currentPath}
                collapsed={isDesktopCollapsed}
                isOpen={isMobileSidebarOpen}
                notificationCount={notificationCount}
                userRole={resolvedUser.role}
                onCloseMobile={() => setIsMobileSidebarOpen(false)}
                onSelectMenu={onSelectMenu}
                onPromoLearnMore={onPromoLearnMore}
            />

            <div className="flex-1 flex flex-col min-w-0 min-h-screen">
                <Header
                    searchQuery={searchValue}
                    onSearchChange={handleSearchChange}
                    onToggleSidebar={handleToggleSidebar}
                    notificationCount={notificationCount}
                    user={resolvedUser}
                    onProfileAction={onProfileAction}
                    onLanguageChange={onLanguageChange}
                />

                <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}

function RouterSyncedMainLayout({ children, onNavigate, onProfileAction, ...props }) {
    const dispatch = useDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const { admin, token } = useSelector((state) => state.auth);

    useEffect(() => {
        if (token) {
            dispatch(fetchProfile());
        }
    }, [dispatch, token]);

    const mappedUser = admin
        ? {
            name: admin.name || 'Admin',
            role: normalizeRoleName(admin.role),
            avatarUrl: resolveProfileImageUrl(admin),
            preferredLanguage: admin.preferred_language || 'en',
        }
        : undefined;

    const handleSelectMenu = (item) => {
        if (item?.path) {
            navigate(item.path);
        }
        onNavigate?.(item);
    };

    const handleProfileAction = (action) => {
        if (action === 'logout') {
            dispatch(logout());
            toast.success('Logged out successfully');
            navigate('/login', { replace: true });
        } else if (action === 'profile') {
            navigate('/profile');
        } else if (action === 'settings') {
            navigate('/settings');
        }
        onProfileAction?.(action);
    };

    const handleLanguageChange = async (langLabel) => {
        const code = LANGUAGE_CODES[langLabel];
        if (!code || !admin) return;
        try {
            const formData = new FormData();
            formData.append('name', admin.name || '');
            formData.append('phone', admin.phone || '');
            formData.append('email', admin.email || '');
            formData.append('preferred_language', code);
            const res = await dispatch(updateProfile(formData)).unwrap();
            toast.success(res?.message || `Language changed to ${langLabel}`);
        } catch (errMessage) {
            toast.error(typeof errMessage === 'string' ? errMessage : 'Failed to update language');
        }
    };

    return (
        <MainLayoutShell
            {...props}
            user={props.user || mappedUser}
            currentPath={location.pathname}
            onSelectMenu={handleSelectMenu}
            onProfileAction={handleProfileAction}
            onLanguageChange={handleLanguageChange}
        >
            {children ?? <Outlet />}
        </MainLayoutShell>
    );
}

const MainLayout = ({
    children,
    defaultActiveKey = 'dashboard',
    onNavigate,
    ...props
}) => {
    const inRouter = useInRouterContext();
    const [activeKey, setActiveKey] = useState(defaultActiveKey);

    if (inRouter) {
        return (
            <RouterSyncedMainLayout onNavigate={onNavigate} {...props}>
                {children}
            </RouterSyncedMainLayout>
        );
    }

    return (
        <MainLayoutShell
            {...props}
            activeKey={activeKey}
            onSelectMenu={(item) => {
                if (item?.key) setActiveKey(item.key);
                onNavigate?.(item);
            }}
        >
            {children}
        </MainLayoutShell>
    );
};

export default MainLayout;