/* =====================================================================
   MENTORCONNECT – LINEAR-INSPIRED SAAS SHELL CONTROLLER
   Unified navigation, sidebar, topbar, responsive drawer & account popover
   ===================================================================== */

const AUTH_SCREENS_LIST = [
    'splash-screen', 'welcome-screen', 'login-screen', 'admin-login-screen',
    'signup-screen', 'forgot-screen', 'verify-email-screen', 'reset-password-screen',
    'role-screen', 'profile-setup-screen', 'mentor-verification-screen'
];

const SCREEN_TITLES = {
    'student-dashboard': 'Student Dashboard',
    'mentor-dashboard': 'Mentor Dashboard',
    'admin-dashboard': 'Admin Command Center',
    'discover-screen': 'Mentor Discovery',
    'search-results-screen': 'Search Results',
    'filter-screen': 'Filter Mentors',
    'mentor-detail-screen': 'Mentor Profile',
    'saved-mentors-screen': 'Saved Mentors',
    'popular-domains-screen': 'Explore Domains',
    'recommended-mentors-screen': 'Recommended Matches',
    'incoming-requests-screen': 'Mentorship Requests',
    'my-connections-screen': 'My Connections',
    'community-home-screen': 'Communities & Discussions',
    'community-list-screen': 'All Communities',
    'community-detail-screen': 'Community Board',
    'create-post-screen': 'Create Discussion',
    'question-detail-screen': 'Discussion Post',
    'saved-posts-screen': 'Saved Discussions',
    'messages-screen': 'Direct Messages',
    'private-chat-screen': 'Live Conversation',
    'shared-resources-screen': 'Shared Resources',
    'sessions-screen': 'Mentorship Sessions',
    'mentor-availability-screen': 'Manage Availability',
    'booking-screen': 'Schedule a Session',
    'booking-confirm-screen': 'Confirm Booking',
    'review-session-screen': 'Session Feedback',
    'career-profile-screen': 'Career Roadmap',
    'career-current-screen': 'Current Field',
    'career-target-screen': 'Target Field',
    'career-analysis-screen': 'Skill Gap Analysis',
    'career-roadmap-screen': 'Career Milestones',
    'career-skills-progress-screen': 'Skills Tracker',
    'career-milestones-screen': 'Milestones',
    'plans-screen': 'Plans & Subscription',
    'usage-dashboard-screen': 'Usage Metrics',
    'upgrade-screen': 'Upgrade Plan',
    'payment-screen': 'Payment',
    'billing-history-screen': 'Billing History',
    'profile-screen': 'Profile & Identity',
    'settings-screen': 'Account Settings'
};

function getSaasNavGroups(role) {
    if (role === 'admin') {
        return [
            {
                group: 'Overview',
                items: [
                    { key: 'home', label: 'Admin Dashboard', action: 'showAdminDashboard()', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>' }
                ]
            },
            {
                group: 'Platform Management',
                items: [
                    { key: 'users', label: 'User Directory', action: "showAdminSection('users')", icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
                    { key: 'sessions', label: 'All Sessions', action: "showAdminSection('sessions')", icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' },
                    { key: 'verification', label: 'Verification Queue', action: "showAdminSection('verification')", icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>' },
                    { key: 'content', label: 'Community Content', action: "showAdminSection('content')", icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' }
                ]
            },
            {
                group: 'Security & Access',
                items: [
                    { key: 'profile', label: 'Admin Profile', screen: 'profile-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
                    { key: 'password', label: 'Change Password', action: 'openChangePasswordModal()', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>' }
                ]
            }
        ];
    }

    if (role === 'mentor') {
        return [
            {
                group: 'Overview',
                items: [
                    { key: 'home', label: 'Mentor Dashboard', action: 'goHome()', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
                    { key: 'students', label: 'My Students', action: "showMentorSection('students')", icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' }
                ]
            },
            {
                group: 'Mentorship & Schedule',
                items: [
                    { key: 'availability', label: 'Manage Availability', screen: 'mentor-availability-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' },
                    { key: 'sessions', label: 'Mentorship Sessions', action: 'openSessionsScreen()', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' },
                    { key: 'requests', label: 'Incoming Requests', screen: 'incoming-requests-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>' }
                ]
            },
            {
                group: 'Communication',
                items: [
                    { key: 'messages', label: 'Messages', screen: 'messages-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' },
                    { key: 'communities', label: 'Communities', screen: 'community-home-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' }
                ]
            },
            {
                group: 'Account',
                items: [
                    { key: 'profile', label: 'Profile & Credentials', screen: 'profile-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
                    { key: 'settings', label: 'Account Settings', screen: 'settings-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' }
                ]
            }
        ];
    }

    // Default: Student
    return [
        {
            group: 'Overview',
            items: [
                { key: 'home', label: 'Student Dashboard', action: 'goHome()', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
                { key: 'discover', label: 'Discover Mentors', screen: 'discover-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>' },
                { key: 'communities', label: 'Communities', screen: 'community-home-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' }
            ]
        },
        {
            group: 'Sessions & Learning',
            items: [
                { key: 'sessions', label: 'My Sessions', action: 'openSessionsScreen()', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>' },
                { key: 'career', label: 'Career Roadmap', screen: 'career-profile-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
                { key: 'saved', label: 'Saved Mentors', screen: 'saved-mentors-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' }
            ]
        },
        {
            group: 'Communication',
            items: [
                { key: 'messages', label: 'Direct Messages', screen: 'messages-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' }
            ]
        },
        {
            group: 'Preferences',
            items: [
                { key: 'plans', label: 'Plans & Usage', screen: 'plans-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>' },
                { key: 'profile', label: 'Profile & Goals', screen: 'profile-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
                { key: 'settings', label: 'Settings', screen: 'settings-screen', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' }
            ]
        }
    ];
}

function syncSaasNav(screenId) {
    if (!currentUser) {
        document.body.classList.remove('authenticated');
        return;
    }

    if (AUTH_SCREENS_LIST.indexOf(screenId) !== -1) {
        document.body.classList.remove('authenticated');
        return;
    }

    // Authenticated screen active
    document.body.classList.add('authenticated');

    const role = currentUser.role || 'student';
    const activeKey = typeof activeNavKey === 'function' ? activeNavKey(screenId) : 'home';

    // 1. Update Workspace Badge
    const badgeEl = document.getElementById('saas-workspace-badge');
    if (badgeEl) {
        if (role === 'admin') badgeEl.textContent = 'Admin Suite';
        else if (role === 'mentor') badgeEl.textContent = 'Mentor Portal';
        else badgeEl.textContent = 'Student Space';
    }

    // 2. Render Sidebar Navigation Groups
    const navContainer = document.getElementById('saas-sidebar-nav-container');
    if (navContainer) {
        const groups = getSaasNavGroups(role);
        let navHtml = '';

        groups.forEach(g => {
            navHtml += `<div class="saas-nav-group"><div class="saas-nav-group-title">${g.group}</div>`;
            g.items.forEach(item => {
                const isActive = item.key === activeKey;
                const clickHandler = item.action ? item.action : `navigateTo('${item.screen}')`;
                navHtml += `
                    <a href="#" class="saas-nav-link ${isActive ? 'active' : ''}" onclick="event.preventDefault();closeSaasMobileSidebar();${clickHandler}">
                        <span class="saas-nav-icon">${item.icon}</span>
                        <span>${item.label}</span>
                        ${item.key === 'messages' ? '<span class="saas-nav-badge" id="saas-msg-unread-badge" style="display:none;"></span>' : ''}
                    </a>
                `;
            });
            navHtml += `</div>`;
        });

        navContainer.innerHTML = navHtml;
    }

    // 3. Update Topbar Title / Breadcrumb
    const titleEl = document.getElementById('saas-topbar-title');
    if (titleEl) {
        titleEl.textContent = SCREEN_TITLES[screenId] || 'Workspace';
    }

    // 4. Topbar Quick Action CTA (Removed per user request)
    const ctaBtn = document.getElementById('saas-topbar-cta');
    if (ctaBtn) {
        ctaBtn.style.display = 'none';
    }

    // 5. Update User Profile in Footer & Topbar
    const fullName = `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'User';
    const initials = ((currentUser.firstName ? currentUser.firstName[0] : '') + (currentUser.lastName ? currentUser.lastName[0] : '')).toUpperCase() || 'U';

    const sidebarName = document.getElementById('saas-sidebar-user-name');
    const sidebarRole = document.getElementById('saas-sidebar-user-role');
    const sidebarInitials = document.getElementById('saas-sidebar-avatar-initials');
    const topbarInitials = document.getElementById('saas-topbar-avatar-text');
    const accountName = document.getElementById('saas-account-name');
    const accountEmail = document.getElementById('saas-account-email');
    const accountBadge = document.getElementById('saas-account-badge');

    if (sidebarName) sidebarName.textContent = fullName;
    if (sidebarRole) sidebarRole.textContent = role;
    if (sidebarInitials) sidebarInitials.textContent = initials;
    if (topbarInitials) topbarInitials.textContent = initials;
    if (accountName) accountName.textContent = fullName;
    if (accountEmail) accountEmail.textContent = currentUser.email || '';
    if (accountBadge) {
        const sub = typeof getSub === 'function' ? getSub() : { plan: 'free' };
        accountBadge.textContent = role === 'admin' ? 'Super Admin' : (sub.plan === 'premium' ? 'Premium Plan' : (sub.plan === 'pro' ? 'Pro Plan' : 'Free Tier'));
    }

    // Render User Photo if available
    if (currentUser.photo) {
        const sidebarAvatar = document.getElementById('saas-sidebar-avatar');
        const topbarAvatar = document.getElementById('saas-topbar-avatar');
        if (sidebarAvatar) sidebarAvatar.innerHTML = `<img src="${currentUser.photo}" alt="${fullName}">`;
        if (topbarAvatar) topbarAvatar.innerHTML = `<img src="${currentUser.photo}" alt="${fullName}">`;
    }

    // 6. Update Unread Message Badge
    updateSaasUnreadCount();

    // 7. Render Mobile Bottom Nav Bar
    renderSaasMobileBottomNav(role, activeKey);
}

function updateSaasUnreadCount() {
    try {
        if (!currentUser) return;
        const messages = JSON.parse(localStorage.getItem('mentorconnect_messages') || '[]');
        const unread = messages.filter(m => m.receiverId === currentUser.id && !m.read).length;
        const badge = document.getElementById('saas-msg-unread-badge');
        if (badge) {
            if (unread > 0) {
                badge.textContent = unread > 99 ? '99+' : String(unread);
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }
    } catch (e) {}
}

function renderSaasMobileBottomNav(role, activeKey) {
    const bottomNav = document.getElementById('saas-mobile-bottom-nav');
    if (!bottomNav) return;
    bottomNav.innerHTML = '';
    bottomNav.style.display = 'none';
}

function toggleSaasMobileSidebar() {
    const sidebar = document.getElementById('saas-sidebar');
    const backdrop = document.getElementById('saas-sidebar-backdrop');
    if (!sidebar) return;
    const isOpen = sidebar.classList.toggle('open');
    if (backdrop) backdrop.classList.toggle('active', isOpen);
}

function closeSaasMobileSidebar() {
    const sidebar = document.getElementById('saas-sidebar');
    const backdrop = document.getElementById('saas-sidebar-backdrop');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.classList.remove('active');
}

function toggleSaasAccountMenu(event) {
    if (event) event.stopPropagation();
    const dropdown = document.getElementById('saas-account-dropdown');
    if (dropdown) dropdown.classList.toggle('hidden');
}

function closeSaasAccountMenu() {
    const dropdown = document.getElementById('saas-account-dropdown');
    if (dropdown) dropdown.classList.add('hidden');
}

document.addEventListener('click', function(e) {
    if (!e.target.closest('.saas-topbar-profile') && !e.target.closest('#saas-sidebar-user-pill') && !e.target.closest('#saas-account-dropdown')) {
        closeSaasAccountMenu();
    }
});

function openSaasQuickSearch() {
    if (currentUser && currentUser.role === 'admin') {
        showAdminSection('users');
    } else {
        navigateTo('discover-screen');
        setTimeout(() => {
            const input = document.getElementById('discover-search') || document.querySelector('.discover-search-bar input');
            if (input) input.focus();
        }, 150);
    }
}

// Global Keyboard Shortcut: Cmd/Ctrl + K for quick search
document.addEventListener('keydown', function(e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        openSaasQuickSearch();
    }
});

const DARK_MODE_KEY = 'mentorconnect_dark_mode';

function applyDarkMode(enabled) {
    document.body.classList.toggle('dark-mode', !!enabled);
    document.documentElement.classList.toggle('dark-mode', !!enabled);
}

function toggleDarkMode(enabled) {
    try {
        localStorage.setItem(DARK_MODE_KEY, enabled ? 'true' : 'false');
    } catch (e) {}
    applyDarkMode(enabled);
    if (typeof showToast === 'function') {
        showToast(enabled ? 'Dark mode enabled' : 'Light mode enabled', 'info');
    }
}

function syncSettingsToggles() {
    const darkToggle = document.getElementById('dark-mode-toggle');
    if (darkToggle) {
        let isDark = false;
        try { isDark = localStorage.getItem(DARK_MODE_KEY) === 'true'; } catch (e) {}
        darkToggle.checked = isDark;
    }
    const notifToggle = document.getElementById('notifications-sound-toggle');
    if (notifToggle) {
        const isNotifOn = typeof isNotificationSoundEnabled === 'function'
            ? isNotificationSoundEnabled()
            : (localStorage.getItem('mentorconnect_notif_sound') !== 'false');
        notifToggle.checked = isNotifOn;
    }
}

(function initThemePreference() {
    try {
        if (localStorage.getItem(DARK_MODE_KEY) === 'true') {
            applyDarkMode(true);
        }
    } catch (e) {}
})();

// Hook into navigateTo
if (typeof navigateTo === 'function') {
    const originalNavigate = navigateTo;
    navigateTo = function(screenId, opts) {
        originalNavigate(screenId, opts);
        syncSaasNav(screenId);
        if (screenId === 'settings-screen') syncSettingsToggles();
    };
}

document.addEventListener('DOMContentLoaded', function() {
    try {
        applyDarkMode(localStorage.getItem(DARK_MODE_KEY) === 'true');
    } catch (e) {}
    syncSettingsToggles();
    const active = document.querySelector('.screen.active');
    const screenId = active ? active.id : '';
    syncSaasNav(screenId);
});
