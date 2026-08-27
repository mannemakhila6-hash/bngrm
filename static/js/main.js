/**
 * Personal Portfolio Application - Interactive Client JavaScript
 * Full-Stack integration with Python Flask REST API
 */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initTypewriter();
    initMobileNav();
    initScrollSpy();
    initContactForm();
    initProjectSearchAndFilter();
    initSkillFilters();
    initModal();

    // Fetch initial data from backend API
    loadProfile();
    loadStats();
    loadSkills();
    loadProjects();
    loadTimeline();
});

/* ==========================================================================
   1. Theme Engine (Dark / Light Mode)
   ========================================================================== */
function initTheme() {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    const savedTheme = localStorage.getItem('portfolio-theme') || 'dark';

    applyTheme(savedTheme);

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(newTheme);
            localStorage.setItem('portfolio-theme', newTheme);
        });
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (themeIcon) {
            if (theme === 'dark') {
                themeIcon.className = 'fas fa-moon';
            } else {
                themeIcon.className = 'fas fa-sun';
            }
        }
    }
}

/* ==========================================================================
   2. Dynamic Typewriter Banner
   ========================================================================== */
function initTypewriter() {
    const typewriterEl = document.getElementById('typewriter-text');
    if (!typewriterEl) return;

    const words = [
        'Full-Stack Software Engineer',
        'Python & Flask Specialist',
        'Modern Frontend Creator',
        'Database & API Architect',
        'Problem Solver & Builder'
    ];

    let wordIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    const typingSpeed = 100;
    const pauseDuration = 2000;

    function type() {
        const currentWord = words[wordIdx];
        if (isDeleting) {
            typewriterEl.textContent = currentWord.substring(0, charIdx - 1);
            charIdx--;
        } else {
            typewriterEl.textContent = currentWord.substring(0, charIdx + 1);
            charIdx++;
        }

        let speed = isDeleting ? 50 : typingSpeed;

        if (!isDeleting && charIdx === currentWord.length) {
            speed = pauseDuration;
            isDeleting = true;
        } else if (isDeleting && charIdx === 0) {
            isDeleting = false;
            wordIdx = (wordIdx + 1) % words.length;
            speed = 400;
        }

        setTimeout(type, speed);
    }

    type();
}

/* ==========================================================================
   3. Mobile Navigation & Scrollspy
   ========================================================================== */
function initMobileNav() {
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
            const icon = mobileToggle.querySelector('i');
            if (navMenu.classList.contains('active')) {
                icon.className = 'fas fa-times';
            } else {
                icon.className = 'fas fa-bars';
            }
        });

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                const icon = mobileToggle.querySelector('i');
                if (icon) icon.className = 'fas fa-bars';
            });
        });
    }
}

function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.pageYOffset + 120;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

/* ==========================================================================
   4. API Data Loaders (Profile, Stats, Skills, Projects, Timeline)
   ========================================================================== */

let allProjectsData = [];
let allSkillsData = [];

// Profile Loader
async function loadProfile() {
    try {
        const response = await fetch('/api/profile');
        if (!response.ok) return;
        const profile = await response.json();

        // Populate DOM
        document.title = `${profile.name} | ${profile.title}`;
        
        const heroName = document.getElementById('hero-name');
        if (heroName) heroName.textContent = profile.name;

        const navBrandName = document.getElementById('nav-brand-name');
        if (navBrandName) navBrandName.textContent = profile.name.split(' ')[0] || 'Akhila';

        const heroTagline = document.getElementById('hero-tagline');
        if (heroTagline && profile.tagline) heroTagline.textContent = profile.tagline;

        const aboutName = document.getElementById('about-name');
        if (aboutName) aboutName.textContent = profile.name;

        const aboutTitleBadge = document.getElementById('about-title-badge');
        if (aboutTitleBadge) aboutTitleBadge.textContent = profile.title;

        const aboutLocation = document.getElementById('about-location-text');
        if (aboutLocation) aboutLocation.textContent = profile.location;

        const aboutBio = document.getElementById('about-bio');
        if (aboutBio && profile.bio) aboutBio.textContent = profile.bio;

        const aboutExtended = document.getElementById('about-extended');
        if (aboutExtended && profile.about) aboutExtended.textContent = profile.about;

        const resumeLink = document.getElementById('resume-link');
        if (resumeLink && profile.resume_url) resumeLink.href = profile.resume_url;

        // Contact values
        const contactEmailVal = document.getElementById('contact-email-val');
        if (contactEmailVal) {
            contactEmailVal.textContent = profile.email;
            contactEmailVal.href = `mailto:${profile.email}`;
        }

        const contactLocationVal = document.getElementById('contact-location-val');
        if (contactLocationVal) contactLocationVal.textContent = profile.location;

        // Social Links
        const socialGithub = document.getElementById('social-github');
        if (socialGithub && profile.github_url) socialGithub.href = profile.github_url;

        const socialLinkedin = document.getElementById('social-linkedin');
        if (socialLinkedin && profile.linkedin_url) socialLinkedin.href = profile.linkedin_url;

        const socialTwitter = document.getElementById('social-twitter');
        if (socialTwitter && profile.twitter_url) socialTwitter.href = profile.twitter_url;

        const socialEmail = document.getElementById('social-email');
        if (socialEmail && profile.email) socialEmail.href = `mailto:${profile.email}`;

    } catch (err) {
        console.warn('Using default profile configuration:', err);
    }
}

// Stats Loader
async function loadStats() {
    try {
        const response = await fetch('/api/stats');
        if (!response.ok) return;
        const stats = await response.json();

        const statProjects = document.getElementById('stat-projects');
        if (statProjects) statProjects.textContent = `${stats.projects_count || 1}+`;

        const statSkills = document.getElementById('stat-skills');
        if (statSkills) statSkills.textContent = `${stats.skills_count || 8}+`;

        const statYears = document.getElementById('stat-years');
        if (statYears) statYears.textContent = stats.years_experience || '3+';
    } catch (err) {
        console.warn('Using default statistics:', err);
    }
}

// Skills Loader
async function loadSkills() {
    const container = document.getElementById('skills-container');
    if (!container) return;

    try {
        const response = await fetch('/api/skills');
        if (!response.ok) throw new Error('Failed to fetch skills');
        const data = await response.json();
        allSkillsData = data.all || [];
        renderSkills(allSkillsData);
    } catch (err) {
        container.innerHTML = `
            <div class="loading-state">
                <p style="color: var(--error);"><i class="fas fa-exclamation-triangle"></i> Failed to load skills. Please ensure the backend is running.</p>
            </div>
        `;
    }
}

function renderSkills(skills) {
    const container = document.getElementById('skills-container');
    if (!container) return;

    if (!skills || skills.length === 0) {
        container.innerHTML = `<div class="loading-state"><p>No skills found in this category.</p></div>`;
        return;
    }

    container.innerHTML = skills.map(skill => `
        <div class="skill-card">
            <div class="skill-header">
                <div class="skill-icon-wrapper">
                    <i class="${escapeHtml(skill.icon || 'fas fa-code')}"></i>
                </div>
                <div class="skill-info">
                    <h4>${escapeHtml(skill.name)}</h4>
                    <span class="skill-category-badge">${escapeHtml(skill.category)}</span>
                </div>
            </div>
            <div class="skill-progress-bar">
                <div class="skill-progress-fill" style="width: ${skill.proficiency}%;"></div>
            </div>
            <div class="skill-percentage-row">
                <span>Proficiency</span>
                <span><strong>${skill.proficiency}%</strong></span>
            </div>
        </div>
    `).join('');
}

function initSkillFilters() {
    const tabs = document.querySelectorAll('.skill-tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const category = tab.getAttribute('data-category');

            if (category === 'all') {
                renderSkills(allSkillsData);
            } else {
                const filtered = allSkillsData.filter(s => s.category.toLowerCase() === category.toLowerCase());
                renderSkills(filtered);
            }
        });
    });
}

// Projects Loader
async function loadProjects(category = '', search = '') {
    const container = document.getElementById('projects-container');
    if (!container) return;

    try {
        let url = '/api/projects';
        const params = new URLSearchParams();
        if (category && category.toLowerCase() !== 'all') params.append('category', category);
        if (search) params.append('search', search);

        if (params.toString()) {
            url += `?${params.toString()}`;
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error('Failed to fetch projects');
        const projects = await response.json();
        
        if (!category && !search) {
            allProjectsData = projects;
        }

        renderProjects(projects);
    } catch (err) {
        container.innerHTML = `
            <div class="loading-state">
                <p style="color: var(--error);"><i class="fas fa-exclamation-triangle"></i> Failed to load projects. Please verify backend connection.</p>
            </div>
        `;
    }
}

function renderProjects(projects) {
    const container = document.getElementById('projects-container');
    if (!container) return;

    if (!projects || projects.length === 0) {
        container.innerHTML = `
            <div class="loading-state">
                <div style="font-size: 2.5rem; margin-bottom: 0.5rem; color: var(--text-dim);"><i class="fas fa-folder-open"></i></div>
                <p>No matching projects found. Try different search keywords or filters.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = projects.map(proj => {
        const defaultImg = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80';
        const imgSrc = proj.image_url || defaultImg;
        const tagsHtml = (proj.tags || []).map(t => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('');

        return `
            <div class="project-card" data-id="${proj.id}">
                <div class="project-thumbnail-wrapper">
                    <img src="${imgSrc}" alt="${escapeHtml(proj.title)}" class="project-thumbnail" loading="lazy" onerror="this.src='${defaultImg}'">
                    <span class="project-badge-top">${escapeHtml(proj.category)}</span>
                    ${proj.featured ? `<span class="featured-star"><i class="fas fa-star"></i> Featured</span>` : ''}
                </div>
                <div class="project-content">
                    <h3 class="project-title">${escapeHtml(proj.title)}</h3>
                    <p class="project-description">${escapeHtml(proj.short_description)}</p>
                    
                    <div class="project-tags">
                        ${tagsHtml}
                    </div>

                    <div class="project-footer">
                        <button class="btn btn-outline btn-sm view-details-btn" data-project-id="${proj.id}">
                            <i class="fas fa-circle-info"></i> Architecture
                        </button>
                        <div class="project-links">
                            ${proj.github_url ? `<a href="${proj.github_url}" target="_blank" class="icon-link" title="GitHub Code"><i class="fab fa-github"></i></a>` : ''}
                            ${proj.live_url ? `<a href="${proj.live_url}" target="_blank" class="icon-link" title="Live Preview"><i class="fas fa-arrow-up-right-from-square"></i></a>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Attach click listeners to "Architecture / Details" buttons
    container.querySelectorAll('.view-details-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const projId = btn.getAttribute('data-project-id');
            openProjectModal(projId);
        });
    });
}

function initProjectSearchAndFilter() {
    const searchInput = document.getElementById('project-search');
    const searchClearBtn = document.getElementById('search-clear');
    const filterButtons = document.querySelectorAll('.filter-btn');

    let activeFilter = 'all';
    let debounceTimer;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.getAttribute('data-filter');
            loadProjects(activeFilter, searchInput ? searchInput.value.trim() : '');
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim();
            if (searchClearBtn) {
                searchClearBtn.style.display = query ? 'block' : 'none';
            }
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => {
                loadProjects(activeFilter, query);
            }, 300);
        });

        if (searchClearBtn) {
            searchClearBtn.addEventListener('click', () => {
                searchInput.value = '';
                searchClearBtn.style.display = 'none';
                loadProjects(activeFilter, '');
            });
        }
    }
}

// Timeline Loader
async function loadTimeline() {
    const expContainer = document.getElementById('experience-timeline');
    const eduContainer = document.getElementById('education-timeline');
    if (!expContainer || !eduContainer) return;

    try {
        const response = await fetch('/api/timeline');
        if (!response.ok) return;
        const data = await response.json();

        // Experience
        if (data.experience && data.experience.length > 0) {
            expContainer.innerHTML = data.experience.map(item => `
                <div class="timeline-item">
                    <span class="timeline-dot"></span>
                    <div class="timeline-card glass-card">
                        <span class="timeline-period"><i class="fas fa-calendar-alt"></i> ${escapeHtml(item.period)}</span>
                        <h4 class="timeline-role">${escapeHtml(item.title)}</h4>
                        <div class="timeline-org">${escapeHtml(item.organization)} ${item.location ? `• <span>${escapeHtml(item.location)}</span>` : ''}</div>
                        <p class="timeline-desc">${escapeHtml(item.description)}</p>
                    </div>
                </div>
            `).join('');
        } else {
            expContainer.innerHTML = '<p style="color: var(--text-muted);">No experience entries found.</p>';
        }

        // Education
        if (data.education && data.education.length > 0) {
            eduContainer.innerHTML = data.education.map(item => `
                <div class="timeline-item">
                    <span class="timeline-dot"></span>
                    <div class="timeline-card glass-card">
                        <span class="timeline-period"><i class="fas fa-calendar-alt"></i> ${escapeHtml(item.period)}</span>
                        <h4 class="timeline-role">${escapeHtml(item.title)}</h4>
                        <div class="timeline-org">${escapeHtml(item.organization)} ${item.location ? `• <span>${escapeHtml(item.location)}</span>` : ''}</div>
                        <p class="timeline-desc">${escapeHtml(item.description)}</p>
                    </div>
                </div>
            `).join('');
        } else {
            eduContainer.innerHTML = '<p style="color: var(--text-muted);">No education entries found.</p>';
        }

    } catch (err) {
        console.warn('Error loading timeline:', err);
    }
}

/* ==========================================================================
   5. Project Modal Preview
   ========================================================================== */
function initModal() {
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close-btn');

    if (!modal) return;

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('active');
        });
    }

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            modal.classList.remove('active');
        }
    });
}

async function openProjectModal(projectId) {
    const modal = document.getElementById('project-modal');
    const modalBody = document.getElementById('modal-body');
    if (!modal || !modalBody) return;

    modalBody.innerHTML = `<div class="loading-state"><div class="spinner"></div><p>Loading project architecture...</p></div>`;
    modal.classList.add('active');

    try {
        const response = await fetch(`/api/projects/${projectId}`);
        if (!response.ok) throw new Error('Project not found');
        const proj = await response.json();

        const defaultImg = 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=900&q=80';
        const tagsHtml = (proj.tags || []).map(t => `<span class="tag-pill">${escapeHtml(t)}</span>`).join('');

        modalBody.innerHTML = `
            <div style="margin-bottom: 1.5rem;">
                <span class="project-badge-top" style="position: static; display: inline-block; margin-bottom: 0.75rem;">${escapeHtml(proj.category)}</span>
                <h2 style="font-size: 1.8rem; margin-bottom: 0.5rem;">${escapeHtml(proj.title)}</h2>
                <div class="project-tags" style="margin-bottom: 1rem;">
                    ${tagsHtml}
                </div>
            </div>

            <div style="max-height: 280px; overflow: hidden; border-radius: var(--radius-sm); margin-bottom: 1.5rem;">
                <img src="${proj.image_url || defaultImg}" alt="${escapeHtml(proj.title)}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='${defaultImg}'">
            </div>

            <div style="margin-bottom: 1.5rem;">
                <h4 style="font-size: 1.1rem; margin-bottom: 0.5rem; color: var(--primary-light);"><i class="fas fa-layer-group"></i> Architectural Overview</h4>
                <p style="color: var(--text-color); line-height: 1.7; font-size: 0.98rem; white-space: pre-line;">${escapeHtml(proj.full_description)}</p>
            </div>

            <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--border-color);">
                ${proj.live_url ? `<a href="${proj.live_url}" target="_blank" class="btn btn-primary"><i class="fas fa-rocket"></i> Live Demo Preview</a>` : ''}
                ${proj.github_url ? `<a href="${proj.github_url}" target="_blank" class="btn btn-secondary"><i class="fab fa-github"></i> View GitHub Source</a>` : ''}
            </div>
        `;
    } catch (err) {
        modalBody.innerHTML = `<p style="color: var(--error);">Failed to load project details.</p>`;
    }
}

/* ==========================================================================
   6. Contact Form Submission (REST AJAX with validation)
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('contact-name');
    const emailInput = document.getElementById('contact-email');
    const subjectInput = document.getElementById('contact-subject');
    const messageInput = document.getElementById('contact-message');
    const submitBtn = document.getElementById('contact-submit-btn');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Clear previous error states
        clearErrors();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const subject = subjectInput.value.trim();
        const message = messageInput.value.trim();

        // Validate client side
        let hasErrors = false;
        if (!name || name.length < 2) {
            showFieldError('name-error', nameInput, 'Please enter your name (min 2 characters).');
            hasErrors = true;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            showFieldError('email-error', emailInput, 'Please enter a valid email address.');
            hasErrors = true;
        }

        if (!message || message.length < 10) {
            showFieldError('message-error', messageInput, 'Message must be at least 10 characters long.');
            hasErrors = true;
        }

        if (hasErrors) return;

        // Button loading state
        setBtnLoading(submitBtn, true);

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ name, email, subject, message })
            });

            const result = await response.json();

            if (response.ok && result.success) {
                showToast('Success! Your message has been sent successfully.', 'success');
                form.reset();
            } else {
                const errorMsg = result.error || 'Failed to submit message.';
                showToast(errorMsg, 'error');
            }
        } catch (err) {
            showToast('Network error: Unable to connect to backend server.', 'error');
        } finally {
            setBtnLoading(submitBtn, false);
        }
    });

    function showFieldError(errorElId, inputEl, message) {
        const errorEl = document.getElementById(errorElId);
        if (errorEl) errorEl.textContent = message;
        if (inputEl) inputEl.classList.add('error');
    }

    function clearErrors() {
        document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
        document.querySelectorAll('.contact-form input, .contact-form textarea').forEach(el => el.classList.remove('error'));
    }

    function setBtnLoading(btn, isLoading) {
        if (!btn) return;
        const textSpan = btn.querySelector('.btn-text');
        const spinnerSpan = btn.querySelector('.btn-spinner');

        btn.disabled = isLoading;
        if (isLoading) {
            if (textSpan) textSpan.style.display = 'none';
            if (spinnerSpan) spinnerSpan.style.display = 'inline-block';
        } else {
            if (textSpan) textSpan.style.display = 'inline-block';
            if (spinnerSpan) spinnerSpan.style.display = 'none';
        }
    }
}

/* ==========================================================================
   7. Toast Notification Utility
   ========================================================================== */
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
    }, 4500);
}

/* ==========================================================================
   8. Security & Utility Helper (XSS Protection)
   ========================================================================== */
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
