import { useState } from 'react';
import { Outlet, useInRouterContext, useLocation, useNavigate } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

function getStoredSessionUser() {
    try {
        const raw =
            localStorage.getItem('solarcare_admin_session') ||
            sessionStorage.getItem('solarcare_admin_session');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed?.role) return null;
        return { name: parsed.role === 'Administrator' ? 'Admin' : parsed.role, role: parsed.role };
    } catch {
        return null;
    }
}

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
    onPromoLearnMore,
}) {
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
    const [internalSearch, setInternalSearch] = useState('');

    const resolvedUser = user || getStoredSessionUser() || { name: 'Admin', role: 'Administrator' };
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
                />

                <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}

function RouterSyncedMainLayout({ children, onNavigate, onProfileAction, ...props }) {
    const location = useLocation();
    const navigate = useNavigate();

    const handleSelectMenu = (item) => {
        if (item?.path) {
            navigate(item.path);
        }
        onNavigate?.(item);
    };

    const handleProfileAction = (action) => {
        if (action === 'logout') {
            try {
                localStorage.removeItem('solarcare_admin_session');
                sessionStorage.removeItem('solarcare_admin_session');
            } catch {
                // Ignore storage errors
            }
            navigate('/login');
        } else if (action === 'settings' || action === 'profile') {
            navigate('/settings');
        }
        onProfileAction?.(action);
    };

    return (
        <MainLayoutShell
            {...props}
            currentPath={location.pathname}
            onSelectMenu={handleSelectMenu}
            onProfileAction={handleProfileAction}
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
}

export default MainLayout