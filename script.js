// ---------- settings ----------
// background video for each page (all videos live in the videos/ folder)
const videos = {
    welcome:   'videos/bg7.mp4',
    login:     'videos/bg7.mp4',
    signup:    'videos/bg7.mp4',
    dashboard: 'videos/bg5.mp4',
    user:      'videos/bg7.mp4',
    organizer: 'videos/bg7.mp4',
    about:     'videos/bg6.mp4'
};
const ROLL_VIDEO = 'videos/roll.mp4';

// pages you can see without logging in
const publicPages = ['welcome', 'login', 'signup', 'roll'];
const allPages = ['welcome', 'login', 'signup', 'dashboard', 'user', 'organizer', 'about', 'roll'];

// ---------- login / signup ----------
function login() {
    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value.trim();

    const savedUsername = localStorage.getItem('savedUsername');
    const savedPassword = localStorage.getItem('savedPassword');

    if (username === savedUsername && password === savedPassword) {
        localStorage.setItem('username', username);
        location.hash = '#dashboard';
    } else {
        alert('Invalid username or password.');
        location.hash = '#roll';
    }
}

function signup() {
    const username = document.getElementById('NewUsername').value.trim();
    const password = document.getElementById('NewPassword').value.trim();

    if (username === '' || password === '') {
        alert('Please fill in all fields.');
        return;
    }

    localStorage.setItem('savedUsername', username);
    localStorage.setItem('savedPassword', password);

    alert('Account created successfully! Please log in.');
    location.hash = '#login';
}

function logout() {
    localStorage.removeItem('username');
    location.hash = '#login';
}

// ---------- sidebar ----------
function ToggleMenu() {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('openmenubutton').classList.toggle('hide');
}

function closeMenu() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('openmenubutton').classList.remove('hide');
}

// ---------- page switching ----------
function setBackgroundVideo(file) {
    const v = document.getElementById('bgVideo');
    if (!file) {
        v.pause();
        v.removeAttribute('src');
        v.load();
        return;
    }
    if (v.getAttribute('src') !== file) {
        v.setAttribute('src', file);
        v.load();
    }
    v.play().catch(function () {});
}

function route() {
    let page = location.hash.replace('#', '') || 'welcome';
    if (!allPages.includes(page)) page = 'welcome';

    const loggedIn = !!localStorage.getItem('username');

    // not logged in? send to login
    if (!publicPages.includes(page) && !loggedIn) {
        location.hash = '#login';
        return;
    }

    // show only the current page
    document.querySelectorAll('.page').forEach(function (p) {
        p.classList.toggle('active', p.id === 'page-' + page);
    });

    // sidebar only on logged-in pages
    document.body.classList.toggle('authed', !publicPages.includes(page));
    document.querySelectorAll('#sidebar a[data-page]').forEach(function (a) {
        a.classList.toggle('active', a.dataset.page === page);
    });
    closeMenu();

    // videos
    const roll = document.getElementById('rollVideo');
    if (page === 'roll') {
        setBackgroundVideo(null);
        if (roll) {
            roll.setAttribute('src', ROLL_VIDEO);
            roll.play().catch(function () {});
        }
    } else {
        if (roll) {
            roll.pause();
            roll.removeAttribute('src');
        }
        setBackgroundVideo(videos[page]);
    }

    // dashboard welcome message
    if (page === 'dashboard') {
        const username = localStorage.getItem('username');
        document.getElementById('username').textContent =
            username ? `welcome, ${username}!` : 'welcome, guest!';
    }

    window.scrollTo(0, 0);
}

// press Enter to log in / sign up
const loginPass = document.getElementById('loginPass');
if (loginPass) {
    loginPass.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') login();
    });
}
const newPass = document.getElementById('NewPassword');
if (newPass) {
    newPass.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') signup();
    });
}

// tells you in the console (F12) if a video file can't be found or played
['bgVideo', 'rollVideo'].forEach(function (id) {
    const el = document.getElementById(id);
    if (!el) {
        console.warn('Missing element in index.html: #' + id);
        return;
    }
    el.addEventListener('error', function () {
        console.error('Video failed to load:', this.getAttribute('src'));
    });
});

window.addEventListener('hashchange', route);
route();

//shows and control contact form
function sendMessage(e) {
    e.preventDefault();
    alert('Message sent! Thank you for contacting us.');
    e.target.reset();
}
//shows and control contact form
function sendMessage(e) {
    e.preventDefault();
    alert('Message sent! Thank you for contacting us.');
    e.target.reset();
}

// ---------- panels & modal ----------
function togglePanel(btn) {
    var panel = btn.nextElementSibling;
    panel.style.display = (panel.style.display === "block") ? "none" : "block";
}

function openModal() {
    document.getElementById("myModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("myModal").style.display = "none";
}

window.addEventListener("click", function (e) {
    var m = document.getElementById("myModal");
    if (m && e.target === m) { m.style.display = "none"; }
});