if (document.getElementById('start-btn')) {
  const startBtn = document.getElementById('start-btn');
  const userNameInput = document.getElementById('user-name');

  startBtn.addEventListener('click', () => {
    const name = userNameInput.value.trim();
    if (name) {
      localStorage.setItem('userName', name);
      window.location.href = 'subjects.html';
    } else {
      alert('Please enter your name!');
    }
  });
}

if (document.getElementById('subject-grid')) {
  const userGreet = document.getElementById('user-greet');
  const subjectGrid = document.getElementById('subject-grid');
  const backToHome = document.getElementById('back-to-home');

  userGreet.textContent = localStorage.getItem('userName') || 'Guest';

  subjectGrid.addEventListener('click', e => {
    const card = e.target.closest('.subject-card');
    if (card) {
      localStorage.setItem('selectedSubject', card.dataset.subject);
      window.location.href = 'difficulty.html';
    }
  });

  backToHome.addEventListener('click', () => {
    window.location.href = 'index.html';
  });
}

if (document.getElementById('difficulty')) {
  const chosenSubjectEl = document.getElementById('chosen-subject');
  const diffTitle = document.getElementById('diff-title');
  const backToSubjects = document.getElementById('back-to-subjects');

  const subject = localStorage.getItem('selectedSubject');
  if (subject) {
    chosenSubjectEl.textContent = subject.charAt(0).toUpperCase() + subject.slice(1);
    diffTitle.textContent = `Choose Difficulty for ${chosenSubjectEl.textContent}`;
  }

  document.querySelectorAll('.difficulty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      localStorage.setItem('selectedDifficulty', btn.dataset.diff);
      window.location.href = 'quiz.html';
    });
  });

  backToSubjects.addEventListener('click', () => {
    window.location.href = 'subjects.html';
  });
}

if (document.getElementById('quiz')) {
  const answersGrid = document.getElementById('answers');
  const questionTitle = document.getElementById('question-title');
  const quizSubject = document.getElementById('quiz-subject');
  const progressText = document.getElementById('progress-text');
  const timerText = document.getElementById('timer-text');
  const timerBar = document.getElementById('timer-bar');
  const explanationEl = document.getElementById('explanation');
  const quitBtn = document.getElementById('quit-btn');
  const nextBtn = document.getElementById('next-btn');
  const scoreDisplay = document.getElementById('score-display');
  const totalDisplay = document.getElementById('total-display');
  const resultScreen = document.getElementById('result');
  const finalScore = document.getElementById('final-score');
  const finalDetails = document.getElementById('final-details');
  const finalMessage = document.getElementById('final-message');
  const scorePercentage = document.getElementById('score-percentage');
  const retryBtn = document.getElementById('retry-btn');
  const newSubjectBtn = document.getElementById('new-subject-btn');
  const homeBtn = document.getElementById('home-btn');
  const resultUser = document.getElementById('result-user');

  let selectedSubject = localStorage.getItem('selectedSubject');
  let selectedDifficulty = localStorage.getItem('selectedDifficulty');
  let questions = [];
  let currentQuestionIndex = 0;
  let score = 0;
  let timer;
  let timerCount = 15;
  let answered = false;

  function loadQuiz() {
    if (!quizData[selectedSubject] || !quizData[selectedSubject][selectedDifficulty]) {
      alert('No questions found!');
      window.location.href = 'subjects.html';
      return;
    }
    questions = [...quizData[selectedSubject][selectedDifficulty]];
    currentQuestionIndex = 0;
    score = 0;
    quizSubject.textContent = selectedSubject.charAt(0).toUpperCase() + selectedSubject.slice(1);
    scoreDisplay.textContent = score;
    totalDisplay.textContent = questions.length;
    showQuestion();
  }

  function resetState() {
    clearInterval(timer);
    timerCount = 15;
    timerText.textContent = `${timerCount}s`;
    timerBar.style.width = '100%';
    answersGrid.innerHTML = '';
    explanationEl.classList.add('hide');
    explanationEl.textContent = '';
    nextBtn.classList.add('hide');
    answered = false;
  }

  function startTimer() {
    timer = setInterval(() => {
      timerCount--;
      timerText.textContent = `${timerCount}s`;
      timerBar.style.width = `${(timerCount / 15) * 100}%`;
      if (timerCount <= 0) {
        clearInterval(timer);
        disableOptions();
        showExplanation(false);
        nextBtn.classList.remove('hide');
      }
    }, 1000);
  }

  function showQuestion() {
    resetState();
    const q = questions[currentQuestionIndex];
    questionTitle.textContent = q.question;
    progressText.textContent = `Question ${currentQuestionIndex + 1} / ${questions.length}`;

    q.options.forEach(option => {
      const btn = document.createElement('button');
      btn.textContent = option;
      btn.addEventListener('click', () => selectAnswer(option));
      answersGrid.appendChild(btn);
    });

    startTimer();
  }

  function selectAnswer(selected) {
    if (answered) return;
    answered = true;
    clearInterval(timer);
    const correct = questions[currentQuestionIndex].answer;
    const buttons = answersGrid.querySelectorAll('button');
    buttons.forEach(btn => {
      btn.disabled = true;
      if (btn.textContent === correct) btn.classList.add('correct');
      if (btn.textContent === selected && selected !== correct) btn.classList.add('wrong');
    });

    const isCorrect = selected === correct;
    if (isCorrect) score++;
    scoreDisplay.textContent = score;

    showExplanation(isCorrect);
    nextBtn.classList.remove('hide');
  }

  function showExplanation(isCorrect) {
    const exp = questions[currentQuestionIndex].explanation;
    explanationEl.textContent = `${isCorrect ? 'Correct! ' : 'Incorrect. '}Explanation: ${exp}`;
    explanationEl.classList.remove('hide');
  }

  function disableOptions() {
    const buttons = answersGrid.querySelectorAll('button');
    buttons.forEach(btn => btn.disabled = true);
  }

  function showResult() {
    document.getElementById('quiz').classList.add('hide');
    resultScreen.classList.remove('hide');
    resultUser.textContent = localStorage.getItem('userName') || 'Guest';
    finalScore.textContent = score;
    const percentage = Math.round((score / questions.length) * 100);
    finalDetails.textContent = `${score} / ${questions.length} • ${percentage}%`;
    scorePercentage.textContent = `${percentage}%`;
    scorePercentage.parentElement.style.setProperty('--score-percentage', percentage);

    if (percentage === 100) finalMessage.textContent = 'Perfect Score! 🌟';
    else if (percentage >= 70) finalMessage.textContent = 'Great Job! 🚀';
    else if (percentage >= 50) finalMessage.textContent = 'Nice Effort! 💪';
    else finalMessage.textContent = 'Keep Practicing! 📚';
  }

  quitBtn.addEventListener('click', () => {
    clearInterval(timer);
    window.location.href = 'index.html';
  });

  nextBtn.addEventListener('click', () => {
    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
      showQuestion();
    } else {
      showResult();
    }
  });

  retryBtn.addEventListener('click', () => {
    resultScreen.classList.add('hide');
    document.getElementById('quiz').classList.remove('hide');
    loadQuiz();
  });

  newSubjectBtn.addEventListener('click', () => {
    window.location.href = 'subjects.html';
  });

  homeBtn.addEventListener('click', () => {
    window.location.href = 'index.html';
  });

  loadQuiz();
}