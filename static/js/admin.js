/**
 * Portfolio Admin Portal JavaScript
 * Manages authentication, contact messages, projects CRUD, and profile settings.
 */

let currentAdminKey = sessionStorage.getItem('portfolio_admin_key') || '';
let editingProjectId = null;

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initAuth();
    initTabNavigation();
    initProjectForm();
    initProfileForm();

    if (currentAdminKey) {
        verifyAndLoadDashboard(currentAdminKey);
    }
});

/* --- Theme Support for Admin --- */
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';

    document.documentElement.setAttribute('data-theme', savedTheme);
    if (themeIcon) {
        themeIcon.className = savedTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('portfolio-theme', newTheme);
            if (themeIcon) {
                themeIcon.className = newTheme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
            }
        });
    }
}

/* --- Authentication Handling --- */
function initAuth() {
    const loginForm = document.getElementById('admin-login-form');
    const keyInput = document.getElementById('admin-key-input');
    const logoutBtn = document.getElementById('logout-btn');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const key = keyInput.value.trim();
            if (!key) return;

            await verifyAndLoadDashboard(key);
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            sessionStorage.removeItem('portfolio_admin_key');
            currentAdminKey = '';
            document.getElementById('dashboard-section').style.display = 'none';
            document.getElementById('auth-section').style.display = 'block';
            logoutBtn.style.display = 'none';
            showToast('Logged out of admin session.', 'info');
        });
    }
}

async function verifyAndLoadDashboard(key) {
    const authStatus = document.getElementById('auth-status');
    const loginBtn = document.getElementById('login-btn');

    try {
        if (loginBtn) loginBtn.disabled = true;
        const response = await fetch('/api/admin/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ admin_key: key })
        });

        const data = await response.json();

        if (response.ok && data.valid) {
            currentAdminKey = key;
            sessionStorage.setItem('portfolio_admin_key', key);
            
            document.getElementById('auth-section').style.display = 'none';
            document.getElementById('dashboard-section').style.display = 'block';
            document.getElementById('logout-btn').style.display = 'inline-flex';

            showToast('Admin access granted!', 'success');
            loadAdminData();
        } else {
            if (authStatus) {
                authStatus.innerHTML = `<p style="color: var(--error);"><i class="fas fa-times-circle"></i> Invalid secret key. Please try again.</p>`;
            }
            showToast('Authentication failed: Invalid key', 'error');
        }
    } catch (err) {
        showToast('Server connection error during authentication.', 'error');
    } finally {
        if (loginBtn) loginBtn.disabled = false;
    }
}

/* --- Tab Switching --- */
function initTabNavigation() {
    const tabButtons = document.querySelectorAll('.admin-tab-btn');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            switchAdminTab(targetTab);
        });
    });

    const refreshBtn = document.getElementById('refresh-messages-btn');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
            loadMessages();
            showToast('Inquiries refreshed', 'info');
        });
    }
}

function switchAdminTab(tabName) {
    document.querySelectorAll('.admin-tab-btn').forEach(b => {
        if (b.getAttribute('data-tab') === tabName) {
            b.classList.add('active');
        } else {
            b.classList.remove('active');
        }
    });

    document.querySelectorAll('.admin-tab-pane').forEach(pane => {
        if (pane.id === `tab-${tabName}`) {
            pane.style.display = 'block';
        } else {
            pane.style.display = 'none';
        }
    });

    if (tabName === 'projects') loadAdminProjects();
    if (tabName === 'messages') loadMessages();
    if (tabName === 'profile') loadAdminProfile();
}

/* --- Data Loaders & Refreshers --- */
function loadAdminData() {
    loadMessages();
    loadAdminProjects();
    loadAdminStats();
    loadAdminProfile();
}

async function loadAdminStats() {
    try {
        const response = await fetch('/api/stats');
        if (!response.ok) return;
        const data = await response.json();
        
        const projEl = document.getElementById('stat-total-projects');
        if (projEl) projEl.textContent = data.projects_count || 0;

        const skillEl = document.getElementById('stat-total-skills');
        if (skillEl) skillEl.textContent = data.skills_count || 0;
    } catch (err) {
        console.warn('Stats fetch error:', err);
    }
}

/* --- Inquiries (Messages) Management --- */
async function loadMessages() {
    const container = document.getElementById('messages-list-container');
    if (!container) return;

    try {
        const response = await fetch('/api/admin/messages', {
            headers: { 'X-Admin-Key': currentAdminKey }
        });

        if (!response.ok) throw new Error('Unauthorized or failed to fetch messages');
        const data = await response.json();

        // Update stats
        const totalEl = document.getElementById('stat-total-messages');
        const unreadEl = document.getElementById('stat-unread-messages');
        const badgeUnread = document.getElementById('badge-unread');

        if (totalEl) totalEl.textContent = data.total || 0;
        if (unreadEl) unreadEl.textContent = data.unread_count || 0;
        if (badgeUnread) badgeUnread.textContent = data.unread_count || 0;

        if (!data.messages || data.messages.length === 0) {
            container.innerHTML = `
                <div class="glass-card" style="padding: 2.5rem; text-align: center; color: var(--text-muted);">
                    <i class="fas fa-inbox" style="font-size: 2.5rem; margin-bottom: 0.75rem;"></i>
                    <p>No messages received yet. Inbound inquiries will appear here.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = data.messages.map(msg => `
            <div class="message-card glass-card ${!msg.is_read ? 'unread' : ''}" id="msg-card-${msg.id}">
                <div class="message-header">
                    <div>
                        <span class="message-sender">${escapeHtml(msg.name)}</span>
                        <a href="mailto:${escapeHtml(msg.email)}" class="message-email"><i class="fas fa-envelope"></i> ${escapeHtml(msg.email)}</a>
                        ${!msg.is_read ? '<span style="margin-left: 0.5rem; background: var(--primary); color: #fff; font-size: 0.75rem; padding: 0.15rem 0.5rem; border-radius: 12px;">New</span>' : ''}
                    </div>
                    <span class="message-date"><i class="fas fa-clock"></i> ${escapeHtml(msg.created_at)}</span>
                </div>
                <div class="message-subject"><i class="fas fa-tag"></i> ${escapeHtml(msg.subject)}</div>
                <div class="message-body">${escapeHtml(msg.message)}</div>
                <div class="message-actions">
                    <button class="btn btn-outline btn-sm" onclick="toggleMessageRead(${msg.id}, ${msg.is_read})">
                        <i class="fas ${msg.is_read ? 'fa-envelope' : 'fa-envelope-open'}"></i>
                        Mark as ${msg.is_read ? 'Unread' : 'Read'}
                    </button>
                    <button class="btn btn-outline btn-sm" style="color: var(--error); border-color: var(--error);" onclick="deleteMessage(${msg.id})">
                        <i class="fas fa-trash-alt"></i> Delete
                    </button>
                </div>
            </div>
        `).join('');

    } catch (err) {
        container.innerHTML = `<p style="color: var(--error);">Error loading messages: ${err.message}</p>`;
    }
}

async function toggleMessageRead(msgId, currentStatus) {
    try {
        const response = await fetch(`/api/admin/messages/${msgId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-Admin-Key': currentAdminKey
            },
            body: JSON.stringify({ is_read: !currentStatus })
        });

        if (response.ok) {
            showToast(`Message marked as ${!currentStatus ? 'read' : 'unread'}`, 'info');
            loadMessages();
        }
    } catch (err) {
        showToast('Failed to update message status', 'error');
    }
}

async function deleteMessage(msgId) {
    if (!confirm('Are you sure you want to delete this message?')) return;

    try {
        const response = await fetch(`/api/admin/messages/${msgId}`, {
            method: 'DELETE',
            headers: { 'X-Admin-Key': currentAdminKey }
        });

        if (response.ok) {
            showToast('Message deleted successfully', 'success');
            loadMessages();
        }
    } catch (err) {
        showToast('Failed to delete message', 'error');
    }
}

/* --- Projects Management --- */
async function loadAdminProjects() {
    const tbody = document.getElementById('projects-table-body');
    if (!tbody) return;

    try {
        const response = await fetch('/api/projects');
        if (!response.ok) throw new Error('Failed to fetch projects');
        const projects = await response.json();

        if (!projects || projects.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 2rem;">No projects found. Add one above!</td></tr>`;
            return;
        }

        tbody.innerHTML = projects.map(proj => `
            <tr>
                <td>${proj.sort_order}</td>
                <td><strong>${escapeHtml(proj.title)}</strong></td>
                <td><span class="project-badge-top" style="position: static;">${escapeHtml(proj.category)}</span></td>
                <td><small>${escapeHtml(proj.tags_raw || (proj.tags || []).join(', '))}</small></td>
                <td>${proj.featured ? '<span style="color: #f59e0b;"><i class="fas fa-star"></i> Yes</span>' : 'No'}</td>
                <td>
                    <div style="display: flex; gap: 0.4rem;">
                        <button class="btn btn-outline btn-sm" onclick="editProject(${proj.id})"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-outline btn-sm" style="color: var(--error); border-color: var(--error);" onclick="deleteProject(${proj.id})"><i class="fas fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        tbody.innerHTML = `<tr><td colspan="6" style="color: var(--error);">Error loading projects</td></tr>`;
    }
}

function initProjectForm() {
    const form = document.getElementById('create-project-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const title = document.getElementById('proj-title').value.trim();
        const category = document.getElementById('proj-category').value;
        const tags = document.getElementById('proj-tags').value.trim();
        const short_description = document.getElementById('proj-short-desc').value.trim();
        const full_description = document.getElementById('proj-full-desc').value.trim();
        const github_url = document.getElementById('proj-github').value.trim();
        const live_url = document.getElementById('proj-live').value.trim();
        const image_url = document.getElementById('proj-image').value.trim();
        const featured = document.getElementById('proj-featured').checked;

        const payload = {
            title,
            category,
            tags,
            short_description,
            full_description,
            github_url,
            live_url,
            image_url,
            featured
        };

        const isEdit = !!editingProjectId;
        const url = isEdit ? `/api/admin/projects/${editingProjectId}` : '/api/admin/projects';
        const method = isEdit ? 'PUT' : 'POST';

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'X-Admin-Key': currentAdminKey
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                showToast(isEdit ? 'Project updated successfully!' : 'New project added!', 'success');
                resetProjectForm();
                switchAdminTab('projects');
                loadAdminStats();
            } else {
                const errData = await response.json();
                showToast(errData.error || 'Failed to save project', 'error');
            }
        } catch (err) {
            showToast('Network error while saving project', 'error');
        }
    });
}

async function editProject(projectId) {
    try {
        const response = await fetch(`/api/projects/${projectId}`);
        if (!response.ok) return;
        const proj = await response.json();

        editingProjectId = projectId;
        document.getElementById('project-form-title').textContent = 'Edit Project: ' + proj.title;
        document.getElementById('edit-project-id').value = proj.id;
        document.getElementById('proj-title').value = proj.title;
        document.getElementById('proj-category').value = proj.category;
        document.getElementById('proj-tags').value = proj.tags_raw || (proj.tags || []).join(', ');
        document.getElementById('proj-short-desc').value = proj.short_description;
        document.getElementById('proj-full-desc').value = proj.full_description;
        document.getElementById('proj-github').value = proj.github_url || '';
        document.getElementById('proj-live').value = proj.live_url || '';
        document.getElementById('proj-image').value = proj.image_url || '';
        document.getElementById('proj-featured').checked = !!proj.featured;

        document.getElementById('cancel-edit-btn').style.display = 'inline-flex';
        switchAdminTab('add-project');
    } catch (err) {
        showToast('Error loading project details', 'error');
    }
}

function resetProjectForm() {
    editingProjectId = null;
    document.getElementById('project-form-title').textContent = 'Add New Portfolio Project';
    document.getElementById('create-project-form').reset();
    document.getElementById('edit-project-id').value = '';
    document.getElementById('cancel-edit-btn').style.display = 'none';
}

async function deleteProject(projectId) {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
        const response = await fetch(`/api/admin/projects/${projectId}`, {
            method: 'DELETE',
            headers: { 'X-Admin-Key': currentAdminKey }
        });

        if (response.ok) {
            showToast('Project deleted successfully', 'success');
            loadAdminProjects();
            loadAdminStats();
        }
    } catch (err) {
        showToast('Failed to delete project', 'error');
    }
}

/* --- Profile Management --- */
async function loadAdminProfile() {
    try {
        const response = await fetch('/api/profile');
        if (!response.ok) return;
        const p = await response.json();

        document.getElementById('prof-name').value = p.name || '';
        document.getElementById('prof-title').value = p.title || '';
        document.getElementById('prof-tagline').value = p.tagline || '';
        document.getElementById('prof-bio').value = p.bio || '';
        document.getElementById('prof-about').value = p.about || '';
        document.getElementById('prof-email').value = p.email || '';
        document.getElementById('prof-location').value = p.location || '';
        document.getElementById('prof-github').value = p.github_url || '';
        document.getElementById('prof-linkedin').value = p.linkedin_url || '';
    } catch (err) {
        console.warn('Profile fetch error:', err);
    }
}

function initProfileForm() {
    const form = document.getElementById('edit-profile-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const payload = {
            name: document.getElementById('prof-name').value.trim(),
            title: document.getElementById('prof-title').value.trim(),
            tagline: document.getElementById('prof-tagline').value.trim(),
            bio: document.getElementById('prof-bio').value.trim(),
            about: document.getElementById('prof-about').value.trim(),
            email: document.getElementById('prof-email').value.trim(),
            location: document.getElementById('prof-location').value.trim(),
            github_url: document.getElementById('prof-github').value.trim(),
            linkedin_url: document.getElementById('prof-linkedin').value.trim()
        };

        try {
            const response = await fetch('/api/admin/profile', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Admin-Key': currentAdminKey
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                showToast('Profile updated successfully!', 'success');
            } else {
                showToast('Failed to update profile.', 'error');
            }
        } catch (err) {
            showToast('Network error while updating profile.', 'error');
        }
    });
}

/* --- Utilities --- */
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';

    toast.innerHTML = `<i class="fas ${icon}"></i> <span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
