const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const scrollProgress = document.getElementById('scroll-progress');

function updateScrollProgress() {
  if (!scrollProgress) return;
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  scrollProgress.style.width = `${progress}%`;
}

window.addEventListener('scroll', updateScrollProgress, { passive: true });
updateScrollProgress();

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* =========================================================
   01. CAESAR CIPHER
   ========================================================= */
const caesarKeyInput = document.getElementById('caesar-key');
const caesarKeyVal = document.getElementById('caesar-key-val');
const caesarMode = document.getElementById('caesar-mode');
const caesarInput = document.getElementById('caesar-input');
const caesarOutput = document.getElementById('caesar-output');
const caesarWheel = document.getElementById('caesar-wheel');
const caesarSteps = document.getElementById('caesar-steps');
const caesarSwapBtn = document.getElementById('caesar-swap');
const caesarBruteBtn = document.getElementById('caesar-bruteforce-btn');
const caesarBruteList = document.getElementById('caesar-bruteforce-list');

function caesarCipher(text, shift) {
  return text.toUpperCase().replace(/[A-Z]/g, (char) => {
    const idx = ALPHABET.indexOf(char);
    return ALPHABET[(idx + shift + 26) % 26];
  });
}

function renderCaesarWheel(k) {
  let svg =
    '<circle cx="160" cy="160" r="153" fill="#18314d" stroke="#2f5278" stroke-width="2"/>' +
    '<circle cx="160" cy="160" r="111" fill="#0d5b54" stroke="#5ef2c8" stroke-width="1.5"/>' +
    '<circle cx="160" cy="160" r="64" fill="#060e1a"/>';

  for (let i = 0; i < 26; i++) {
    const angle = (i * Math.PI * 2) / 26;
    const outerChar = ALPHABET[i];
    const innerChar = ALPHABET[(i + k) % 26];

    const ox = 160 + 132 * Math.sin(angle);
    const oy = 160 - 132 * Math.cos(angle);
    const ix = 160 + 88 * Math.sin(angle);
    const iy = 160 - 88 * Math.cos(angle);

    svg += `<text x="${ox}" y="${oy}" fill="#eaf4ff" font-size="13.5" font-weight="600" text-anchor="middle" dominant-baseline="central">${outerChar}</text>`;
    svg += `<text x="${ix}" y="${iy}" fill="#5ef2c8" font-size="13.5" font-weight="700" text-anchor="middle" dominant-baseline="central">${innerChar}</text>`;
  }

  svg += `<text x="160" y="165" fill="#5ef2c8" font-size="24" font-weight="700" text-anchor="middle">k = ${k}</text>`;
  caesarWheel.innerHTML = svg;
}

function updateCaesar() {
  const k = Number(caesarKeyInput.value);
  const mode = Number(caesarMode.value);
  const shift = k * mode;
  const raw = caesarInput.value;

  caesarKeyVal.textContent = k;
  caesarOutput.textContent = caesarCipher(raw, shift);
  renderCaesarWheel(k);

  const letters = raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 12);
  if (!letters) {
    caesarSteps.innerHTML = '<small class="muted">Латын әріптерін енгізіңіз...</small>';
  } else {
    const signLabel = mode === 1 ? `+${k}` : `−${k}`;
    caesarSteps.innerHTML = letters
      .split('')
      .map((ch) => {
        const res = caesarCipher(ch, shift);
        return `<span class="token-chip">${ch} <span>(${signLabel})</span> → <b>${res}</b></span>`;
      })
      .join('');
  }

  if (!caesarBruteList.hidden) {
    renderBruteForce();
  }
}

function renderBruteForce() {
  const target =
    Number(caesarMode.value) === 1 ? caesarOutput.textContent : caesarInput.value;
  if (!target.trim()) {
    caesarBruteList.innerHTML = '<div class="bf-item">Алдымен мәтін енгізіңіз.</div>';
    return;
  }
  const items = [];
  for (let k = 1; k <= 25; k++) {
    const decoded = caesarCipher(target, -k);
    items.push(`<div class="bf-item"><strong>k=${k}:</strong> ${escapeHtml(decoded)}</div>`);
  }
  caesarBruteList.innerHTML = items.join('');
}

for (const el of [caesarKeyInput, caesarMode, caesarInput]) {
  el.addEventListener('input', updateCaesar);
}

caesarSwapBtn.addEventListener('click', () => {
  caesarInput.value = caesarOutput.textContent;
  caesarMode.value = caesarMode.value === '1' ? '-1' : '1';
  updateCaesar();
});

caesarBruteBtn.addEventListener('click', () => {
  caesarBruteList.hidden = !caesarBruteList.hidden;
  if (!caesarBruteList.hidden) {
    renderBruteForce();
  }
});

updateCaesar();

/* =========================================================
   02. ATBASH CIPHER
   ========================================================= */
const atbashMapEl = document.getElementById('atbash-map');
const atbashInput = document.getElementById('atbash-input');
const atbashOutput = document.getElementById('atbash-output');
const atbashApplyBtn = document.getElementById('atbash-apply-again');

function atbashCipher(text) {
  return text.toUpperCase().replace(/[A-Z]/g, (char) => {
    const idx = ALPHABET.indexOf(char);
    return ALPHABET[25 - idx];
  });
}

function updateAtbash() {
  const raw = atbashInput.value.toUpperCase();
  const activeSet = new Set(raw.replace(/[^A-Z]/g, '').split(''));
  atbashOutput.textContent = atbashCipher(raw);

  atbashMapEl.innerHTML = ALPHABET.split('')
    .map((ch, idx) => {
      const mirror = ALPHABET[25 - idx];
      const activeClass = activeSet.has(ch) ? ' is-active' : '';
      return `<div class="alpha-pair${activeClass}"><span>${ch}</span><span class="pair-to">${mirror}</span></div>`;
    })
    .join('');
}

atbashInput.addEventListener('input', updateAtbash);
atbashApplyBtn.addEventListener('click', () => {
  atbashInput.value = atbashOutput.textContent;
  updateAtbash();
});

updateAtbash();

/* =========================================================
   03. VIGENERE CIPHER
   ========================================================= */
const vigInput = document.getElementById('vig-input');
const vigKeyInput = document.getElementById('vig-key');
const vigMode = document.getElementById('vig-mode');
const vigOutput = document.getElementById('vig-output');
const vigTableWrap = document.getElementById('vig-table-wrap');
const toggleTabulaBtn = document.getElementById('toggle-tabula-btn');
const tabulaWrap = document.getElementById('tabula-wrap');

function vigenereCipher(text, keyword, mode) {
  const cleanKey = keyword.toUpperCase().replace(/[^A-Z]/g, '') || 'A';
  let keyPos = 0;
  const steps = [];

  const result = text
    .toUpperCase()
    .split('')
    .map((ch) => {
      const idx = ALPHABET.indexOf(ch);
      if (idx === -1) return ch;

      const kChar = cleanKey[keyPos % cleanKey.length];
      const shift = ALPHABET.indexOf(kChar);
      const outChar = ALPHABET[(idx + shift * mode + 26) % 26];
      keyPos += 1;

      if (steps.length < 12) {
        steps.push({ ch, kChar, shift, outChar, mode });
      }
      return outChar;
    })
    .join('');

  return { result, steps, cleanKey };
}

function renderTabulaRecta(highlightRowChar, highlightColChar) {
  const rIdx = ALPHABET.indexOf(highlightRowChar);
  const cIdx = ALPHABET.indexOf(highlightColChar);

  let html = '<table class="tabula-table"><thead><tr><th></th>';
  for (let c = 0; c < 26; c++) {
    html += `<th class="${c === cIdx ? 'hl-col' : ''}">${ALPHABET[c]}</th>`;
  }
  html += '</tr></thead><tbody>';

  for (let r = 0; r < 26; r++) {
    html += `<tr><th class="${r === rIdx ? 'hl-row' : ''}">${ALPHABET[r]}</th>`;
    for (let c = 0; c < 26; c++) {
      const letter = ALPHABET[(r + c) % 26];
      let cls = '';
      if (r === rIdx && c === cIdx) cls = 'hl-cell';
      else if (r === rIdx) cls = 'hl-row';
      else if (c === cIdx) cls = 'hl-col';
      html += `<td class="${cls}">${letter}</td>`;
    }
    html += '</tr>';
  }
  html += '</tbody></table>';
  tabulaWrap.innerHTML = html;
}

function updateVigenere() {
  const mode = Number(vigMode.value);
  const { result, steps } = vigenereCipher(vigInput.value, vigKeyInput.value, mode);
  vigOutput.textContent = result;

  if (steps.length === 0) {
    vigTableWrap.innerHTML = '<small class="muted">Латын әріптерін енгізіңіз...</small>';
  } else {
    const sign = mode === 1 ? '+' : '−';
    vigTableWrap.innerHTML = `
      <table class="vig-step-table">
        <tr><td class="row-label">Мәтін</td>${steps.map((s) => `<td>${s.ch}</td>`).join('')}</tr>
        <tr><td class="row-label">Кілт</td>${steps.map((s) => `<td>${s.kChar}</td>`).join('')}</tr>
        <tr><td class="row-label">Ығысу</td>${steps.map((s) => `<td>${sign}${s.shift}</td>`).join('')}</tr>
        <tr><td class="row-label">Нәтиже</td>${steps.map((s) => `<th>${s.outChar}</th>`).join('')}</tr>
      </table>
    `;
  }

  if (!tabulaWrap.hidden) {
    const firstStep = steps[0];
    if (firstStep) {
      const colChar = mode === 1 ? firstStep.ch : firstStep.outChar;
      renderTabulaRecta(firstStep.kChar, colChar);
    } else {
      renderTabulaRecta('', '');
    }
  }
}

for (const el of [vigInput, vigKeyInput, vigMode]) {
  el.addEventListener('input', updateVigenere);
}

toggleTabulaBtn.addEventListener('click', () => {
  tabulaWrap.hidden = !tabulaWrap.hidden;
  updateVigenere();
});

updateVigenere();

/* =========================================================
   05. PRACTICE QUIZ
   ========================================================= */
const QUIZ_QUESTIONS = [
  {
    type: 'choice',
    question: '1. Бастапқы хабарламаны құпия кілт арқылы жабық түрге айналдыру процесі қалай аталады?',
    options: ['Шифрлау', 'Форматтау', 'Мұрағаттау', 'Сұрыптау'],
    answer: 'Шифрлау',
    explain: 'Шифрлау — ашық мәтінді шифрмәтінге айналдыру процесі.',
  },
  {
    type: 'input',
    question: '2. Цезарь шифрымен CAT сөзін k = 3 кілтімен шифрлаңыз (латын әріптерімен жазыңыз):',
    answer: 'FDW',
    placeholder: 'Мысалы: ABC',
    explain: 'C(+3)=F, A(+3)=D, T(+3)=W → FDW.',
  },
  {
    type: 'choice',
    question: '3. Атбаш (айна) шифрында A әрпі қай әріпке ауысады?',
    options: ['Z', 'B', 'M', 'Y'],
    answer: 'Z',
    explain: 'Атбаш шифрында әліпби толық айна ретінде аударылады: A ↔ Z.',
  },
  {
    type: 'choice',
    question: '4. Неліктен Цезарь шифры қазіргі нақты құпиясөздерді қорғауға жарамайды?',
    options: [
      'Тек 25 ықтимал кілт бар, барлығын оңай тексеруге болады',
      'Тек сандарды ғана шифрлай алады',
      'Дешифрлау мүмкін емес',
      'Ол тек орын ауыстыруды қолданады',
    ],
    answer: 'Тек 25 ықтимал кілт бар, барлығын оңай тексеруге болады',
    explain: 'Бар болғаны 25 ықтимал кілт болғандықтан, Brute-Force шабуылымен бірден ашылады.',
  },
  {
    type: 'choice',
    question: '5. Виженер шифрын Цезарь шифрынан ерекшелендіретін басты қасиет қандай?',
    options: [
      'Кілт сөзге байланысты әр әріпке әртүрлі ығысу қолданылады',
      'Әріптерді кері ретпен жазады',
      'Мүлде кілт қолданылмайды',
      'Тек 1 ғана кілтпен жұмыс істейді',
    ],
    answer: 'Кілт сөзге байланысты әр әріпке әртүрлі ығысу қолданылады',
    explain: 'Виженер — көпәріпті алмастыру шифры, сондықтан бірдей әріп әртүрлі шифрланады.',
  },
  { type: 'choice', question: '6. Хэш функциясының негізгі қасиеті?', options: ['Бір бағытты тексеру және әсерлеу детекторы', 'Мәтінді ашу', 'Кілт алмасу', 'Реттеу'], answer: 'Бір бағытты тексеру және әсерлеу детекторы', explain: 'Хэш бастапқы мәтіннен қысқа тұрақты дайджест жасайды және оны қайта ашу міндетті емес.' },
  { type: 'choice', question: '7. AES қандай шифрға жатады?', options: ['Симметриялы', 'Аффинный', 'Орналастыру', 'Қызметтік'], answer: 'Симметриялы', explain: 'AES шифрлау және дешифрлау үшін бір құпия кілтті қолданады.' },
  { type: 'choice', question: '8. RSA неге асимметриялы?', options: ['Екі түрлі кілт қолданылады', 'Кілт жоқ', 'Тек мәтінді ауыстырады', 'Тек хэш жасайды'], answer: 'Екі түрлі кілт қолданылады', explain: 'RSA ашық кілтпен шифрлайды және жабық кілтпен дешифрлайды.' },
  { type: 'choice', question: '9. Rail Fence қандай шифр түрі?', options: ['Орнын ауыстыру', 'Ауыстыру', 'Хэш', 'Кілт алмасу'], answer: 'Орнын ауыстыру', explain: 'Rail Fence әріптердің мәнін өзгертпей, тек орналасу ретін ауыстырады.' },
  { type: 'choice', question: '10. Қай шифр теоретикалық тұрғыдан бір рет қолданылған кездейсоқ кілтпен ең мықты?', options: ['One-Time Pad', 'Цезарь', 'Атбаш', 'Rail Fence'], answer: 'One-Time Pad', explain: 'Кілт мүлдем кездейсоқ және мәтін ұзындығындай болуы керек.' },
  { type: 'choice', question: '11. Частотный анализге ең осал шифр?', options: ['Цезарь', 'AES', 'RSA', 'SHA-256'], answer: 'Цезарь', explain: 'Цезарь бір тұрақты ығысу қолданады, сондықтан жиілік профилі сақталады.' },
  { type: 'choice', question: '12. IC нені бағалайды?', options: ['Әріптердің тең келу ықтималын', 'Кілт ұзындығын ғана емес', 'Хэш ұзындығын', 'Портты'], answer: 'Әріптердің тең келу ықтималын', explain: 'Index of Coincidence бір мәтіндегі әріптердің кездейсоқ сәйкес келу өлшемі.' },
  { type: 'choice', question: '13. HTTPS қандай хаттаманы пайдаланады?', options: ['TLS', 'FTP', 'POP', 'DNS'], answer: 'TLS', explain: 'HTTPS HTTP байланысына TLS кврғанысын қосады.' },
  { type: 'choice', question: '14. Парольдерді ашық мәтінмен сақтау дұрыс па?', options: ['Жоқ', 'Иә', 'Тек админ көрсе', 'Тек қысқа болса'], answer: 'Жоқ', explain: 'Қауіпсіз жүйелер төзімді хэш/туынды кілт схемасын қолданады.' },
  { type: 'choice', question: '15. Аффинный шифрдің E(x) формуласы?', options: ['ax+b mod 26', 'x mod a', 'a-b+x', 'x⊕a'], answer: 'ax+b mod 26', explain: 'Аффинный шифрде көбейткіш пен ығысу модуль 26 бойынша қолданылады.' },
  { type: 'input', question: '16. Цезарь k=1: B қандай әріпке ауысады?', answer: 'C', placeholder: 'Бір әріп', explain: 'B әрпіне бір ығысу жасасаң C шығады.' },
  { type: 'input', question: '17. Атбашпен A қандай әріпке ауысады?', answer: 'Z', placeholder: 'Бір әріп', explain: 'Атбаштағы сәйкестік A ↔ Z.' },
  { type: 'choice', question: '18. Қайталанған шифртекст тізбегін зерттейтін тест?', options: ['Казиски', 'Гудман', 'Лавиналық', 'DH'], answer: 'Казиски', explain: 'Казиски тесті қайталанулардың қашықтығын кілт ұзындығын бағалау үшін пайдаланады.' },
  { type: 'choice', question: '19. Қажетті cыпайы кілт құпиялылығын қандай әдіс береді?', options: ['Асимметриялы кілт алмасу', 'Бір статикалық пароли', 'SHA керілеуі', 'ROT13'], answer: 'Асимметриялы кілт алмасу', explain: 'Диффи-Хеллман және RSA кілт алмасудың қауіпсіз әдістеріне мысал.' },
  { type: 'choice', question: '20. Хэшке бір символ өзгерсе не болады?', options: ['Дайджест көп бөлігі өзгереді', 'Тек соңғы символ өзгереді', 'Хэш өзгермейді', 'Қате шығады'], answer: 'Дайджест көп бөлігі өзгереді', explain: 'Лавина эффектісі мәтіннің тіпті бір біті өзгергенде хэштің көптеген бөлігін өзгертіп жібереді.' },
];

const quizContainer = document.getElementById('quiz-container');
const quizScoreBadge = document.getElementById('quiz-score-badge');
const quizResetBtn = document.getElementById('quiz-reset-btn');
const quizResults = new Array(QUIZ_QUESTIONS.length).fill(null);

function updateQuizScore() {
  const correctCount = quizResults.filter((v) => v === true).length;
  quizScoreBadge.textContent = `Нәтиже: ${correctCount} / ${QUIZ_QUESTIONS.length}`;
}

function renderQuiz() {
  quizResults.fill(null);
  updateQuizScore();
  quizContainer.innerHTML = '';

  const randomizedQuestions = QUIZ_QUESTIONS
    .map((item) => ({ item, sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
    .slice(0, 5)
    .map(({ item }) => item);

  randomizedQuestions.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'quiz-item';

    const qEl = document.createElement('p');
    qEl.className = 'quiz-question';
    qEl.textContent = item.question;
    card.append(qEl);

    const hintButton = document.createElement('button');
    hintButton.type = 'button';
    hintButton.className = 'btn-secondary quiz-hint-button';
    hintButton.textContent = 'Подсказка';
    const hint = document.createElement('p');
    hint.className = 'muted quiz-hint';
    hint.hidden = true;
    hint.textContent = item.explain;
    hintButton.addEventListener('click', () => {
      hint.hidden = !hint.hidden;
    });
    card.append(hintButton, hint);

    const feedback = document.createElement('div');
    feedback.className = 'quiz-feedback';

    if (item.type === 'choice') {
      const opts = document.createElement('div');
      opts.className = 'quiz-options';

      item.options.forEach((optText) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quiz-opt';
        btn.textContent = optText;

        btn.addEventListener('click', () => {
          const allBtns = opts.querySelectorAll('button');
          allBtns.forEach((b) => {
            b.disabled = true;
            if (b.textContent === item.answer) {
              b.classList.add('is-correct');
            }
          });

          const isRight = optText === item.answer;
          if (!isRight) {
            btn.classList.add('is-wrong');
          }
          quizResults[index] = isRight;
          feedback.innerHTML = `<span class="${isRight ? 'ok' : 'bad'}">${isRight ? 'Дұрыс!' : 'Қате.'}</span> ${escapeHtml(item.explain)}`;
          updateQuizScore();
        });

        opts.append(btn);
      });

      card.append(opts);
    } else {
      const row = document.createElement('div');
      row.className = 'quiz-input-row';

      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = item.placeholder || 'Жауабыңыз';
      input.ariaLabel = item.question;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Тексеру';

      const check = () => {
        const val = input.value.trim().toUpperCase().replace(/\s+/g, ' ');
        if (!val) return;
        const isRight = val === item.answer;
        quizResults[index] = isRight;
        feedback.innerHTML = `<span class="${isRight ? 'ok' : 'bad'}">${isRight ? 'Дұрыс!' : 'Қайта тексеріңіз.'}</span> ${isRight ? escapeHtml(item.explain) : ''}`;
        updateQuizScore();
      };

      btn.addEventListener('click', check);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') check();
      });

      row.append(input, btn);
      card.append(row);
    }

    card.append(feedback);
    quizContainer.append(card);
  });
}

quizResetBtn.addEventListener('click', renderQuiz);
renderQuiz();

const navLinks = document.querySelectorAll('.main-nav a');
const observedSections = document.querySelectorAll('main section[id]');

if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visible) return;
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${visible.target.id}`);
    });
  }, {
    rootMargin: '-20% 0px -65% 0px',
    threshold: [0.01, 0.25, 0.5],
  });

  observedSections.forEach((section) => navObserver.observe(section));
}

/* =========================================================
   06. CRYPTOANALYSIS LAB
   ========================================================= */
const frequencyProfiles = {
  en: { alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', values: [8.2,1.5,2.8,4.3,12.7,2.2,2.0,6.1,7.0,0.15,0.77,4.0,2.4,6.7,7.5,1.9,0.095,6.0,6.3,9.1,2.8,0.98,2.4,0.15,2.0,0.074] },
  ru: { alphabet: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ', values: [8.0,1.5,4.5,1.7,2.9,8.5,0.04,1.0,1.7,7.4,1.2,3.5,4.8,5.4,2.0,6.0,9.8,5.5,6.4,3.2,2.6,2.8,1.2,1.1,0.3,0.1,0.2,1.9,1.1,1.5,0.8,0.01] },
  kk: { alphabet: 'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫЬЭЮЯ', values: [5.1,1.9,2.1,2.2,2.8,0.8,3.4,1.6,0.4,1.2,5.1,2.5,5.1,3.8,1.9,7.0,2.7,1.2,2.4,4.5,4.0,1.7,2.1,2.8,3.3,2.6,0.5,3.2,0.1,0.7,0.4,0.1,0.2,2.4,0.8,0.2,0.1,0.4,0.4,0.1,0.2,0.1] },
};

function normalizeLetters(text, alphabet) {
  const upper = text.toUpperCase();
  return Array.from(upper).filter((char) => alphabet.includes(char));
}

function getFrequency(text, alphabet) {
  const counts = new Array(alphabet.length).fill(0);
  normalizeLetters(text, alphabet).forEach((char) => {
    const index = alphabet.indexOf(char);
    if (index >= 0) counts[index]++;
  });
  const total = counts.reduce((sum, value) => sum + value, 0) || 1;
  return counts.map((count) => (count / total) * 100);
}

function renderFrequency() {
  const language = document.getElementById('frequency-language').value;
  const profile = frequencyProfiles[language];
  const alphabet = profile.alphabet;
  const input = document.getElementById('frequency-input').value;
  const shift = Number(document.getElementById('frequency-shift').value);
  document.getElementById('frequency-shift-value').textContent = shift;

  const decoded = Array.from(input).map((char) => {
    const upper = char.toUpperCase();
    const index = alphabet.indexOf(upper);
    if (index < 0) return char;
    return alphabet[(index - shift + alphabet.length) % alphabet.length];
  }).join('');
  document.getElementById('frequency-output').textContent = decoded;

  const cipherFreq = getFrequency(input, alphabet);
  const max = Math.max(...profile.values, ...cipherFreq, 1);
  const chart = document.getElementById('frequency-chart');
  chart.innerHTML = alphabet.split('').map((letter, index) => {
    const referenceHeight = (profile.values[index] / max) * 140;
    const actualHeight = (cipherFreq[index] / max) * 140;
    return `<div class="freq-column"><div class="freq-bars"><i class="freq-bar" style="height:${referenceHeight}px"></i><i class="freq-bar actual" style="height:${actualHeight}px"></i></div><span>${letter}</span></div>`;
  }).join('');
}

document.getElementById('frequency-language').addEventListener('change', () => {
  document.getElementById('frequency-shift').max = frequencyProfiles[document.getElementById('frequency-language').value].alphabet.length - 1;
  renderFrequency();
});
document.getElementById('frequency-input').addEventListener('input', renderFrequency);
document.getElementById('frequency-shift').addEventListener('input', renderFrequency);
renderFrequency();

function coincidenceIndex(text, alphabet) {
  const letters = normalizeLetters(text, alphabet);
  const counts = new Array(alphabet.length).fill(0);
  letters.forEach((letter) => counts[alphabet.indexOf(letter)]++);
  const n = letters.length;
  if (n < 2) return 0;
  return counts.reduce((sum, count) => sum + count * (count - 1), 0) / (n * (n - 1));
}

function repeatedSequences(text, alphabet, minLength = 3) {
  const clean = normalizeLetters(text, alphabet).join('');
  const found = [];
  for (let length = minLength; length <= 5; length++) {
    for (let i = 0; i <= clean.length - length; i++) {
      const sequence = clean.slice(i, i + length);
      const from = clean.indexOf(sequence, i + length);
      if (from >= 0) found.push({ sequence, distance: from - i });
    }
  }
  return found.slice(0, 12);
}

function probableKeyLength(text, alphabet) {
  const scores = [];
  for (let length = 1; length <= Math.min(12, Math.floor(text.length / 4)); length++) {
    let total = 0;
    for (let column = 0; column < length; column++) {
      const columnText = Array.from(normalizeLetters(text, alphabet))
        .filter((_, index) => index % length === column)
        .join('');
      total += coincidenceIndex(columnText, alphabet);
    }
    scores.push({ length, score: total / length });
  }
  scores.sort((a, b) => b.score - a.score);
  return scores[0]?.length || 1;
}

function crackVigenere(text, alphabet) {
  const cleanKeyLength = probableKeyLength(text, alphabet);
  const letters = normalizeLetters(text, alphabet);
  const key = [];
  for (let column = 0; column < cleanKeyLength; column++) {
    const columnLetters = letters.filter((_, index) => index % cleanKeyLength === column);
    let best = { shift: 0, chi: Infinity };
    for (let shift = 0; shift < alphabet.length; shift++) {
      const counts = new Array(alphabet.length).fill(0);
      columnLetters.forEach((letter) => {
        const index = alphabet.indexOf(letter);
        counts[(index - shift + alphabet.length) % alphabet.length]++;
      });
      const n = columnLetters.length || 1;
      let chi = 0;
      for (let i = 0; i < alphabet.length; i++) {
        const englishLike = i === 0 ? 7.5 : 4;
        const expected = (n * englishLike) / 100;
        chi += ((counts[i] - expected) ** 2) / (expected || 1);
      }
      if (chi < best.chi) best = { shift, chi };
    }
    key.push(alphabet[best.shift]);
  }

  const keyText = key.join('');
  let keyIndex = 0;
  const decoded = Array.from(text).map((char) => {
    const index = alphabet.indexOf(char.toUpperCase());
    if (index < 0) return char;
    const out = alphabet[(index - alphabet.indexOf(keyText[keyIndex % keyText.length]) + alphabet.length) % alphabet.length];
    keyIndex++;
    return out;
  }).join('');
  return { keyText, decoded, keyLength: cleanKeyLength };
}

document.getElementById('vigenere-crack').addEventListener('click', () => {
  const language = document.getElementById('vigenere-language').value;
  const alphabet = frequencyProfiles[language].alphabet;
  const text = document.getElementById('vigenere-ciphertext').value;
  const result = crackVigenere(text, alphabet);
  document.getElementById('vigenere-crack-output').innerHTML =
    `<strong>Болжалды кілт:</strong> ${escapeHtml(result.keyText)}<br><strong>Мәтін:</strong> ${escapeHtml(result.decoded)}<br><strong>IC ұзындығы:</strong> ${result.keyLength}`;
  const repeats = repeatedSequences(text, alphabet);
  document.getElementById('kasiski-output').textContent = repeats.length
    ? `Казиски қайталанулары: ${repeats.map((item) => `${item.sequence} (${item.distance})`).join(', ')}`
    : 'Қайталанатын үш әріптік топ табылмады.';
});

function railFenceCipher(text, rails) {
  if (rails < 2) return text;
  const rows = Array.from({ length: rails }, () => []);
  let rail = 0;
  let direction = 1;
  Array.from(text.toUpperCase().replace(/[^A-Z]/g, '')).forEach((letter) => {
    rows[rail].push(letter);
    if (rail === 0) direction = 1;
    else if (rail === rails - 1) direction = -1;
    rail += direction;
  });
  return rows.map((row) => row.join('')).join('');
}

function updateRail() {
  const rails = Number(document.getElementById('rail-depth').value);
  document.getElementById('rail-depth-value').textContent = rails;
  document.getElementById('rail-output').textContent = railFenceCipher(document.getElementById('rail-input').value, rails);
}
document.getElementById('rail-input').addEventListener('input', updateRail);
document.getElementById('rail-depth').addEventListener('input', updateRail);
updateRail();

function modInverse(a, modulus) {
  for (let n = 1; n < modulus; n++) {
    if ((a * n) % modulus === 1) return n;
  }
  return null;
}

function updateAffine() {
  const a = Number(document.getElementById('affine-a').value);
  const b = Number(document.getElementById('affine-b').value);
  const inverse = modInverse(a, 26);
  document.getElementById('affine-output').textContent = inverse
    ? document.getElementById('affine-input').value.toUpperCase().replace(/[A-Z]/g, (char) => {
        const index = char.charCodeAt(0) - 65;
        return String.fromCharCode(65 + ((a * index + b) % 26));
      })
    : 'a саны 26-ға өзара жай болуы керек.';
}
['affine-a', 'affine-b', 'affine-input'].forEach((id) => document.getElementById(id).addEventListener('input', updateAffine));
updateAffine();

function updateOtp() {
  const text = document.getElementById('otp-text').value;
  const key = document.getElementById('otp-key').value.split(',').map((value) => Number(value.trim())).filter((value) => Number.isFinite(value));
  if (!key.length) {
    document.getElementById('otp-output').textContent = 'Кілт енгізіңіз.';
    return;
  }
  const values = Array.from(text).map((char, index) => char.charCodeAt(0) ^ (key[index % key.length] & 255));
  document.getElementById('otp-output').textContent = values.map((value) => value.toString(16).padStart(2, '0').toUpperCase()).join(' ');
}
['otp-text', 'otp-key'].forEach((id) => document.getElementById(id).addEventListener('input', updateOtp));
updateOtp();

/* =========================================================
   07. MISSIONS, XP AND PROFILE
   ========================================================= */
function loadProfile() {
  return JSON.parse(localStorage.getItem('cryptoLabProfile') || '{"xp":0,"streak":0,"lastVisit":"","badges":[]}');
}

function saveProfile(profile) {
  localStorage.setItem('cryptoLabProfile', JSON.stringify(profile));
}

function updateProfileUI(profile) {
  let rank = 'Новичок';
  if (profile.xp >= 200) rank = 'Криптоаналитик';
  else if (profile.xp >= 75) rank = 'Шифровальщик';
  document.getElementById('rank-badge').textContent = `${rank} · ${profile.xp} XP`;
  document.getElementById('mission-streak').textContent = profile.streak;
  document.getElementById('badge-newbie').classList.toggle('active', profile.xp >= 0);
  document.getElementById('badge-cipher').classList.toggle('active', profile.xp >= 75);
  document.getElementById('badge-analyst').classList.toggle('active', profile.xp >= 200);
}

let profile = loadProfile();
const today = new Date().toISOString().slice(0, 10);
if (profile.lastVisit !== today) {
  if (profile.lastVisit) {
    const previous = new Date(profile.lastVisit);
    const current = new Date(today);
    profile.streak = (current - previous) / 86400000 <= 1 ? profile.streak + 1 : 1;
  } else {
    profile.streak = 1;
  }
  profile.lastVisit = today;
  saveProfile(profile);
}
updateProfileUI(profile);

document.getElementById('mission-check').addEventListener('click', () => {
  const answer = document.getElementById('mission-answer').value.trim().toUpperCase();
  if (answer === 'HERE COMES AT DAWN') {
    if (!profile.badges.includes('mission1')) {
      profile.xp += 75;
      profile.badges.push('mission1');
      saveProfile(profile);
      updateProfileUI(profile);
    }
    document.getElementById('mission-result').innerHTML = '<span class="ok">Дұрыс! Миссия орындалды · +75 XP</span>';
  } else {
    document.getElementById('mission-result').innerHTML = '<span class="bad">Жауап әлі дұрыс емес. Кілт 3: әр әріпті үш орынға артқа жылжытып көр.</span>';
  }
});

/* =========================================================
   08. MODERN CRYPTOGRAPHY HASH DEMO
   ========================================================= */
async function sha256(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function updateHash() {
  const text = document.getElementById('hash-input').value;
  document.getElementById('hash-output').textContent = await sha256(text);
}
document.getElementById('hash-input').addEventListener('input', updateHash);
updateHash();

/* =========================================================
   09. THEME, ANIMATED TERMINAL AND PWA
   ========================================================= */
const themeToggle = document.getElementById('theme-toggle');
const savedTheme = localStorage.getItem('cryptoLabTheme');
if (savedTheme === 'light') document.body.classList.add('light-theme');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  const theme = document.body.classList.contains('light-theme') ? 'light' : 'dark';
  localStorage.setItem('cryptoLabTheme', theme);
  themeToggle.textContent = theme === 'light' ? '◐' : '☀';
});

function animateTerminal() {
  const result = document.querySelector('.terminal-result b');
  if (!result || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const words = ['VHFUHW', 'HQFDSH', 'NUBSWR'];
  let index = 0;
  setInterval(() => {
    result.textContent = words[index++ % words.length];
  }, 1800);
}
animateTerminal();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./service-worker.js').catch(() => {}));
}
