// ---------- settings ----------
// background video for each page (all videos live in the videos/ folder)
const videos = {
    welcome:   'videos/bg7.mp4',
    login:     'videos/bg7.mp4',
    signup:    'videos/bg7.mp4',
    dashboard: 'videos/bg5.mp4',
    user:      'videos/bg7.mp4',
    about:     'videos/bg6.mp4'
};
const ROLL_VIDEO = 'videos/roll.mp4';

// pages you can see without logging in
const publicPages = ['welcome', 'login', 'signup', 'roll'];
const allPages = ['welcome', 'login', 'signup', 'dashboard', 'user', 'about', 'roll'];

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

    // dashboard welcome message + load this user's tasks
    if (page === 'dashboard') {
        const username = localStorage.getItem('username');
        document.getElementById('username').textContent =
            username ? `welcome, ${username}!` : 'welcome, guest!';
        tkInit();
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

// ---------- tasks, XP and levels ----------
const TK_XP_PER_TASK = 50;     // XP for finishing one task
const TK_XP_PER_LEVEL = 100;   // XP needed for one level
var tkState;                   // filled in by tkInit()

function tkKey() {
    return 'chronaxTasks_' + (localStorage.getItem('username') || 'guest');
}

function tkLoad() {
    try {
        const saved = JSON.parse(localStorage.getItem(tkKey()));
        if (saved) return saved;
    } catch (e) {}
    return { tasks: [], xp: 0, level: 1 };
}

function tkSave() {
    try { localStorage.setItem(tkKey(), JSON.stringify(tkState)); } catch (e) {}
}

function tkTitle(level) {
    if (level >= 100) return 'CRONARCH';
    if (level >= 50) return 'ASCENDED';
    if (level >= 25) return 'PARAGON';
    if (level >= 10) return 'ENLIGHTENED';
    if (level >= 5) return 'TASK BOUND';
    if (level >= 3) return 'WAY FINDER';
    return 'UNAWAKENED';
}

function tkAdd() {
    const box = document.getElementById('taskInput');
    const text = box.value.trim();
    if (text === '') return;
    tkState.tasks.push({ text: text, done: false });
    box.value = '';
    tkSave();
    tkRender();
}

function tkComplete(i) {
    if (tkState.tasks[i].done) return;
    tkState.tasks[i].done = true;
    tkState.xp += TK_XP_PER_TASK;

    let leveledUp = false;
    while (tkState.xp >= TK_XP_PER_LEVEL) {
        tkState.xp -= TK_XP_PER_LEVEL;
        tkState.level++;
        leveledUp = true;
    }

    tkSave();
    tkRender();
    if (leveledUp) {
        alert('LEVEL UP! You are now level ' + tkState.level + ' (' + tkTitle(tkState.level) + ')');
    }
}

function tkDelete(i) {
    tkState.tasks.splice(i, 1);
    tkSave();
    tkRender();
}

function tkRender() {
    const list = document.getElementById('taskList');
    if (!list || !tkState) return;
    list.innerHTML = '';

    let done = 0;
    let current = null;

    tkState.tasks.forEach(function (task, i) {
        const li = document.createElement('li');
        li.textContent = task.text + ' ';

        if (task.done) {
            li.style.textDecoration = 'line-through';
            done++;
        } else {
            if (current === null) current = task.text;
            const doneBtn = document.createElement('button');
            doneBtn.type = 'button';
            doneBtn.textContent = 'Done';
            doneBtn.addEventListener('click', function () { tkComplete(i); });
            li.appendChild(doneBtn);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = 'X';
        delBtn.addEventListener('click', function () { tkDelete(i); });
        li.appendChild(delBtn);

        list.appendChild(li);
    });

    const total = tkState.tasks.length;
    const percent = total === 0 ? 0 : Math.round(done / total * 100);

    document.getElementById('taskshowcase').textContent =
        current || (total === 0 ? 'No tasks yet' : 'All tasks done!');
    document.getElementById('taskFill').style.width = percent + '%';
    document.getElementById('taskPercent').textContent = percent + '% complete';

    document.getElementById('levelValue').textContent = tkState.level;
    document.getElementById('xpFill').style.width = (tkState.xp / TK_XP_PER_LEVEL * 100) + '%';
    document.getElementById('xpText').textContent = tkState.xp + ' / ' + TK_XP_PER_LEVEL + ' XP';
    document.getElementById('titleName').textContent = tkTitle(tkState.level);
}

// load this user's progress (called every time the dashboard opens)
function tkInit() {
    tkState = tkLoad();
    tkRender();
}

const tkAddBtn = document.getElementById('addTaskBtn');
if (tkAddBtn) {
    tkAddBtn.addEventListener('click', tkAdd);
    document.getElementById('taskInput').addEventListener('keydown', function (e) {
        if (e.key === 'Enter') tkAdd();
    });
}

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

// ---------- profile card on the User page ----------
function userRender() {
    const s = tkLoad();
    const done = s.tasks.filter(function (t) { return t.done; }).length;

    document.getElementById('pfName').textContent = localStorage.getItem('username') || 'guest';
    document.getElementById('pfLevel').textContent = s.level;
    document.getElementById('pfXpFill').style.width = (s.xp / TK_XP_PER_LEVEL * 100) + '%';
    document.getElementById('pfXp').textContent = s.xp + ' / ' + TK_XP_PER_LEVEL + ' XP';
    document.getElementById('pfTitle').textContent = tkTitle(s.level);
    document.getElementById('pfDone').textContent = done + ' of ' + s.tasks.length;
}

function userCheck() {
    if (location.hash === '#user' && document.getElementById('pfName')) userRender();
}

window.addEventListener('hashchange', userCheck);
userCheck();

// ---------- profile picture ----------
function avKey() {
    return 'chronaxAvatar_' + (localStorage.getItem('username') || 'guest');
}

function avRender() {
    const el = document.getElementById('avatar');
    if (!el) return;
    const pic = localStorage.getItem(avKey());
    if (pic) {
        el.style.backgroundImage = 'url(' + pic + ')';
        el.textContent = '';
    } else {
        const name = localStorage.getItem('username') || '?';
        el.style.backgroundImage = 'none';
        el.textContent = name.charAt(0).toUpperCase();
    }
}

// shrink the picture to a 200x200 square so it fits in localStorage
function avUpload(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        alert('Please choose an image file.');
        return;
    }

    const reader = new FileReader();
    reader.onload = function () {
        const img = new Image();
        img.onload = function () {
            const size = 200;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const side = Math.min(img.width, img.height);
            const sx = (img.width - side) / 2;
            const sy = (img.height - side) / 2;
            canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, size, size);
            try {
                localStorage.setItem(avKey(), canvas.toDataURL('image/jpeg', 0.85));
            } catch (e) {
                alert('Could not save the picture.');
                return;
            }
            avRender();
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}

const avBtn = document.getElementById('avatarBtn');
const avInput = document.getElementById('avatarInput');
const avCircle = document.getElementById('avatar');
if (avBtn && avInput && avCircle) {
    avBtn.addEventListener('click', function () { avInput.click(); });
    avCircle.addEventListener('click', function () { avInput.click(); });
    avInput.addEventListener('change', function () {
        avUpload(avInput.files[0]);
        avInput.value = '';
    });
}

function avCheck() {
    if (location.hash === '#dashboard') avRender();
}
window.addEventListener('hashchange', avCheck);
avCheck();