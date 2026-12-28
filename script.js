const steps = document.querySelectorAll('.step');
const loading = document.getElementById('loading');
const pages = {
  step1: document.getElementById('step1'),
  profile: document.getElementById('profile'),
  step2: document.getElementById('step2'),
  step3: document.getElementById('step3'),
  done: document.getElementById('done'),
};

const gifContainer = document.getElementById('gifContainer');
const gifImage = document.getElementById('gifImage');
const sound = document.getElementById('sound');

let userData = null;
let robux = 0;

function showPage(pageName) {
  Object.values(pages).forEach(p => p.classList.remove('active'));
  pages[pageName].classList.add('active');
}

function setStep(num) {
  steps.forEach(s => {
    s.classList.toggle('active', Number(s.dataset.step) === num);
  });
}

function showLoading(show) {
  loading.classList.toggle('hidden', !show);
}

// Получаем данные пользователя по никнейму
const WORKER = 'https://roblox-proxy.smp3-nyanfan.workers.dev';

async function fetchUser(username) {
  // 1. Находим ID по имени
  const idRes = await fetch(`${WORKER}/v1/usernames/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ usernames: [username], excludeBannedUsers: false })
  });
  const idData = await idRes.json();

  if (!idData.data || idData.data.length === 0) {
    throw new Error('User not found');
  }

  const user = idData.data[0];

  // 2. Получаем displayName
  const infoRes = await fetch(`${WORKER}/v1/users/${user.id}`);
  const info = await infoRes.json();

  // 3. Получаем фото аватара (через /thumb/ префикс)
  const thumbRes = await fetch(
    `${WORKER}/thumb/v1/users/avatar-headshot?userIds=${user.id}&size=150x150&format=Png&isCircular=false`
  );
  const thumbData = await thumbRes.json();
  const imageUrl = thumbData.data[0]?.imageUrl || '';

  return {
    id: user.id,
    username: info.name,
    displayName: info.displayName,
    avatar: imageUrl
  };
}

// ---------- Шаг 1: ввод никнейма ----------
document.getElementById('continue1').addEventListener('click', async () => {
  const input = document.getElementById('username').value.trim();
  const error = document.getElementById('error1');
  error.textContent = '';

  if (!input) {
    error.textContent = 'Enter username';
    return;
  }

  showPage('step1');
  showLoading(true);

  try {
    userData = await fetchUser(input);

    document.getElementById('avatar').src = userData.avatar;
    document.getElementById('displayName').textContent = userData.displayName;
    document.getElementById('uname').textContent = '@' + userData.username;

    showLoading(false);
    showPage('profile');
  } catch (e) {
    showLoading(false);
    showPage('step1');
    error.textContent = 'Error: ' + e.message;
  }
});

// Профиль: No -> назад на шаг 1
document.getElementById('no1').addEventListener('click', () => {
  setStep(1);
  showPage('step1');
});

// Профиль: Yes -> шаг 2
document.getElementById('yes1').addEventListener('click', () => {
  setStep(2);
  showPage('step2');
});

// ---------- Шаг 2: количество робуксов ----------
document.getElementById('continue2').addEventListener('click', () => {
  const value = Number(document.getElementById('robux').value);
  const error = document.getElementById('error2');
  error.textContent = '';

  if (isNaN(value) || value < 1 || value > 5000) {
    error.textContent = 'Enter number from 1 to 5000';
    return;
  }

  robux = value;

  document.getElementById('avatar3').src = userData.avatar;
  document.getElementById('displayName3').textContent = userData.displayName;
  document.getElementById('uname3').textContent = '@' + userData.username;
  document.getElementById('robuxAmount').textContent = robux;

  setStep(3);
  showPage('step3');
});

// ---------- Шаг 3: финал ----------
document.getElementById('yes3').addEventListener('click', () => {
  showPage('done');

  // Показываем гифку и воспроизводим звук
  gifContainer.classList.remove('hidden');
  sound.play();

  // Запускаем анимацию движения окна
  moveWindow();

  // На телефонах открываем нужный сайт
  if (window.innerWidth <= 480) {
    window.location.href = 'https://your-site.com';
  }
});

// Функция для движения окна
function moveWindow() {
  let x = Math.random() * (window.innerWidth - gifContainer.offsetWidth);
  let y = Math.random() * (window.innerHeight - gifContainer.offsetHeight);
  let xSpeed = 2;
  let ySpeed = 2;

  function updatePosition() {
    x += xSpeed;
    y += ySpeed;

    if (x + gifContainer.offsetWidth >= window.innerWidth || x <= 0) {
      xSpeed = -xSpeed;
    }
    if (y + gifContainer.offsetHeight >= window.innerHeight || y <= 0) {
      ySpeed = -ySpeed;
    }

    gifContainer.style.left = `${x}px`;
    gifContainer.style.top = `${y}px`;

    requestAnimationFrame(updatePosition);
  }

  updatePosition();
}

// Функция для прыгающего окна при закрытии вкладки
window.addEventListener('beforeunload', function(event) {
  const newWindow = window.open('', '_blank', 'width=200,height=100');
  newWindow.document.write(`
    <html>
      <head>
        <title>Jumping Window</title>
        <style>
          body {
            margin: 0;
            overflow: hidden;
            background-color: #f0f0f0;
          }
        </style>
      </head>
      <body>
        <h1>Jump!</h1>
        <script>
          let x = 0;
          let y = 0;
          let dx = 5;
          let dy = 5;

          function moveWindow() {
            x += dx;
            y += dy;

            if (x + window.outerWidth > screen.width || x < 0) {
              dx = -dx;
            }
            if (y + window.outerHeight > screen.height || y < 0) {
              dy = -dy;
            }

            window.moveTo(x, y);
            requestAnimationFrame(moveWindow);
          }

          moveWindow();
        </script>
      </body>
    </html>
  `);
});
