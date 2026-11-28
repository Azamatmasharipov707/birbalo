// Shrink navbar on scroll
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close mobile menu when a link is clicked
document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
    menuToggle.classList.remove('active');
    navLinks.classList.remove('active');
}));

// Highlight the navigation link for the visible section
const navSectionLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('main[id], section[id]');

window.addEventListener('scroll', () => {
    let currentSection = '';

    sections.forEach(section => {
        if (window.scrollY >= section.offsetTop - 140) {
            currentSection = section.id;
        }
    });

    navSectionLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentSection}`);
    });
});

// Rotate the reviews in the Home hero
const heroReviews = document.querySelectorAll('.hero-review');
let activeReview = 0;

if (heroReviews.length > 1) {
    setInterval(() => {
        const currentReview = heroReviews[activeReview];
        currentReview.classList.remove('active');
        currentReview.classList.add('leaving');

        activeReview = (activeReview + 1) % heroReviews.length;
        heroReviews[activeReview].classList.remove('leaving');
        heroReviews[activeReview].classList.add('active');

        setTimeout(() => currentReview.classList.remove('leaving'), 700);
    }, 4000);
}

// Browser-only demo accounts. Client-side roles are not secure authentication.
const loginDialog = document.getElementById('login-dialog');
const loginForm = document.getElementById('login-form');
const loginName = document.getElementById('login-name');
const loginPassword = document.getElementById('login-password');
const loginMessage = document.getElementById('login-message');
const loginTitle = document.getElementById('login-title');
const loginDescription = document.getElementById('login-description');
const loginModeToggle = document.getElementById('login-mode-toggle');
const loginSubmit = loginForm.querySelector('.login-submit');
const accountSummary = document.getElementById('account-summary');
const accountAvatar = document.getElementById('account-avatar');
const accountName = document.getElementById('account-name');
const accountTitle = document.getElementById('account-title');
const accountFeedback = document.getElementById('account-feedback');
const adminNavLink = document.getElementById('admin-nav-link');
const adminPanel = document.getElementById('admin-panel');
const adminMessage = document.getElementById('admin-message');
const adminUsersBody = document.getElementById('admin-users-body');
const usersStorageKey = 'ecoDonateDemoUsers';
const sessionStorageKey = 'ecoDonateDemoSession';
const adminUsername = 'adminbest';
const adminPassword = 'adminbest';
const passwordIterations = 120000;
let users = loadUsers();
let currentUser = loadCurrentUser();
let isRegisterMode = false;

function loadUsers() {
    const savedUsers = localStorage.getItem(usersStorageKey);
    if (!savedUsers) {
        return [];
    }

    const parsedUsers = JSON.parse(savedUsers);
    if (!Array.isArray(parsedUsers)) {
        throw new Error('Saved demo users are not in the expected format.');
    }
    return parsedUsers;
}

function saveUsers() {
    localStorage.setItem(usersStorageKey, JSON.stringify(users));
}

function ensureAdminAccount() {
    let admin = users.find(user => user.username.toLowerCase() === adminUsername);
    if (!admin) {
        admin = {
            id: crypto.randomUUID(),
            username: 'ADMINBEST',
            role: 'admin',
            title: 'Administrator',
            registeredAt: new Date().toISOString()
        };
        users.push(admin);
        saveUsers();
    }
}

function loadCurrentUser() {
    const username = localStorage.getItem(sessionStorageKey);
    return users.find(user => user.username.toLowerCase() === username) || null;
}

ensureAdminAccount();
currentUser = loadCurrentUser();

async function hashPassword(password, salt) {
    if (!crypto.subtle) {
        throw new Error('Password hashing is unavailable in this browser. Open the page in a modern browser.');
    }

    const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(password),
        'PBKDF2',
        false,
        ['deriveBits']
    );
    const derivedBits = await crypto.subtle.deriveBits({
        name: 'PBKDF2',
        salt,
        iterations: passwordIterations,
        hash: 'SHA-256'
    }, key, 256);
    return Array.from(new Uint8Array(derivedBits), byte => byte.toString(16).padStart(2, '0')).join('');
}

function createSalt() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
    return new Uint8Array(hex.match(/.{2}/g).map(byte => parseInt(byte, 16)));
}

function setSession(user) {
    currentUser = user;
    localStorage.setItem(sessionStorageKey, user.username.toLowerCase());
    renderAccount();
}

function renderAccount() {
    const isAdmin = currentUser && currentUser.role === 'admin';
    adminNavLink.hidden = !isAdmin;
    if (!isAdmin) {
        adminPanel.hidden = true;
    }

    if (!currentUser) {
        accountSummary.hidden = true;
        return;
    }

    accountName.textContent = currentUser.username;
    accountAvatar.textContent = currentUser.username
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join('');
    accountTitle.textContent = currentUser.role === 'admin'
        ? `Administrator · ${currentUser.title || 'Member'}`
        : currentUser.title || 'Member';
    accountSummary.hidden = false;
}

renderAccount();

document.querySelectorAll('.contribution-trigger').forEach(button => {
    button.addEventListener('click', () => {
        if (currentUser) {
            accountFeedback.textContent = 'Demo impact only — no real donation was made.';
            accountFeedback.hidden = false;
            return;
        }

        setLoginMode(false);
        loginMessage.textContent = '';
        loginDialog.showModal();
        loginName.focus();
    });
});

document.getElementById('login-close').addEventListener('click', () => {
    loginDialog.close();
});

loginDialog.addEventListener('click', event => {
    if (event.target === loginDialog) {
        loginDialog.close();
    }
});

function setLoginMode(registerMode) {
    isRegisterMode = registerMode;
    loginTitle.textContent = isRegisterMode ? 'Create your account' : 'Sign in to ecoDonate';
    loginDescription.textContent = isRegisterMode
        ? 'Create a local demo account. Choose a username and a password of at least 8 characters.'
        : 'Sign in or create a supporter account to continue.';
    loginSubmit.textContent = isRegisterMode ? 'Create account' : 'Continue';
    loginModeToggle.textContent = isRegisterMode ? 'Back to sign in' : 'Create an account';
    loginPassword.autocomplete = isRegisterMode ? 'new-password' : 'current-password';
    loginMessage.textContent = '';
}

loginModeToggle.addEventListener('click', () => {
    setLoginMode(!isRegisterMode);
});

loginForm.addEventListener('submit', async event => {
    event.preventDefault();

    const username = loginName.value.trim();
    const enteredPassword = loginPassword.value;
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(username)) {
        loginMessage.textContent = 'Use 3–40 letters, numbers, dots, underscores, or hyphens for your username.';
        return;
    }

    if (enteredPassword.length < 8) {
        loginMessage.textContent = 'Password must be at least 8 characters.';
        return;
    }

    loginSubmit.disabled = true;
    loginMessage.textContent = '';

    try {
        if (isRegisterMode) {
            if (username.toLowerCase() === adminUsername
                || users.some(user => user.username.toLowerCase() === username.toLowerCase())) {
                loginMessage.textContent = 'That username is already registered.';
                return;
            }

            const salt = createSalt();
            users.push({
                id: crypto.randomUUID(),
                username,
                role: 'user',
                title: 'Member',
                registeredAt: new Date().toISOString(),
                passwordSalt: salt,
                passwordHash: await hashPassword(enteredPassword, hexToBytes(salt))
            });
            saveUsers();
            const newUser = users[users.length - 1];
            setSession(newUser);
        } else if (username.toLowerCase() === adminUsername
            && enteredPassword.toLowerCase() === adminPassword) {
            setSession(users.find(user => user.username.toLowerCase() === adminUsername));
        } else {
            const user = users.find(item => item.username.toLowerCase() === username.toLowerCase());
            if (!user || !user.passwordSalt || !user.passwordHash
                || await hashPassword(enteredPassword, hexToBytes(user.passwordSalt)) !== user.passwordHash) {
                loginMessage.textContent = 'Incorrect username or password.';
                return;
            }
            setSession(user);
        }

        accountFeedback.textContent = 'Demo impact only — no real donation was made.';
        accountFeedback.hidden = false;
        setLoginMode(false);
        loginForm.reset();
        loginDialog.close();
    } catch (error) {
        console.error('Unable to complete local demo sign-in.', error);
        loginMessage.textContent = error.message || 'Unable to sign in.';
    } finally {
        loginSubmit.disabled = false;
    }
});

document.getElementById('account-signout').addEventListener('click', () => {
    localStorage.removeItem(sessionStorageKey);
    currentUser = null;
    accountFeedback.hidden = true;
    renderAccount();
});

adminNavLink.addEventListener('click', event => {
    event.preventDefault();
    if (!currentUser || currentUser.role !== 'admin') {
        adminPanel.hidden = true;
        return;
    }
    adminPanel.hidden = false;
    renderAdminUsers();
    adminPanel.scrollIntoView({ behavior: 'smooth' });
});

function renderAdminUsers() {
    if (!currentUser || currentUser.role !== 'admin') {
        adminPanel.hidden = true;
        return;
    }

    adminUsersBody.replaceChildren();
    users.forEach(user => {
        const row = document.createElement('tr');
        const usernameCell = document.createElement('td');
        usernameCell.textContent = user.username;
        const roleCell = document.createElement('td');
        roleCell.textContent = user.role;
        const titleCell = document.createElement('td');
        const titleInput = document.createElement('input');
        titleInput.className = 'admin-title-input';
        titleInput.type = 'text';
        titleInput.maxLength = 50;
        titleInput.value = user.title || '';
        titleInput.setAttribute('aria-label', `Title for ${user.username}`);
        titleCell.append(titleInput);
        const dateCell = document.createElement('td');
        const registeredDate = new Date(user.registeredAt);
        dateCell.textContent = Number.isNaN(registeredDate.getTime())
            ? 'Unknown'
            : registeredDate.toLocaleString();
        const actionsCell = document.createElement('td');
        const actions = document.createElement('div');
        actions.className = 'admin-user-actions';
        const saveButton = document.createElement('button');
        saveButton.className = 'admin-save-title';
        saveButton.type = 'button';
        saveButton.textContent = 'Save';
        saveButton.addEventListener('click', () => saveUserTitle(user.id, titleInput.value));
        const resetButton = document.createElement('button');
        resetButton.type = 'button';
        resetButton.textContent = 'Reset';
        resetButton.setAttribute('aria-label', `Reset ${user.username} title`);
        resetButton.addEventListener('click', () => saveUserTitle(user.id, 'Member'));
        actions.append(saveButton, resetButton);
        actionsCell.append(actions);
        row.append(usernameCell, roleCell, titleCell, dateCell, actionsCell);
        adminUsersBody.append(row);
    });
}

function saveUserTitle(userId, title) {
    if (!currentUser || currentUser.role !== 'admin') {
        adminPanel.hidden = true;
        adminMessage.textContent = 'Forbidden: only administrators can manage titles.';
        return;
    }

    const normalizedTitle = title.trim() || 'Member';
    if (normalizedTitle.length > 50) {
        adminMessage.textContent = 'Titles must be 50 characters or fewer.';
        return;
    }

    const user = users.find(item => item.id === userId);
    if (!user) {
        adminMessage.textContent = 'User not found. Refresh the list and try again.';
        return;
    }

    user.title = normalizedTitle;
    saveUsers();
    if (currentUser.id === user.id) {
        currentUser = user;
        renderAccount();
    }
    adminMessage.textContent = `Saved title for ${user.username}.`;
    renderAdminUsers();
}

document.getElementById('refresh-users').addEventListener('click', () => {
    if (!currentUser || currentUser.role !== 'admin') {
        adminPanel.hidden = true;
        adminMessage.textContent = 'Forbidden: only administrators can manage users.';
        return;
    }
    users = loadUsers();
    renderAdminUsers();
    adminMessage.textContent = 'User list refreshed.';
});
