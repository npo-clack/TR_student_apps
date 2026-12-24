let correctPasscode = localStorage.getItem('quiz_passcode') || "1234";

const unlockBtn = document.getElementById('unlock-btn');
const passcodeInput = document.getElementById('passcode-input');
const lockScreen = document.getElementById('lock-screen');
const mainApp = document.getElementById('main-app');
const lockError = document.getElementById('lock-error');

function initApp() {
    loadSubjects(); 
    loadQuestions(); 
}

if (unlockBtn) {
    unlockBtn.addEventListener('click', () => {
        const userPass = passcodeInput.value.trim();

        if (userPass === correctPasscode) {
            lockScreen.style.display = 'none';
            mainApp.style.display = 'block';
            lockError.textContent = ""; 
            passcodeInput.value = "";   
            initApp();
        } else {
            lockError.textContent = "パスコードが違います。";
            passcodeInput.value = "";
        }
    });

    passcodeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            unlockBtn.click();
        }
    });
}

// タブ切り替え機能
const tabButtons = document.querySelectorAll('.tab-btn');
const appSections = document.querySelectorAll('.app-section');

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const targetId = btn.getAttribute('data-target');
        appSections.forEach(section => {
            if (section.id === targetId) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
    });
});

// パスコード変更関連
const currentPassInput = document.getElementById('current-pass-input');
const newPassInput = document.getElementById('new-pass-input');
const changePassBtn = document.getElementById('change-pass-btn');
const changeMsg = document.getElementById('change-msg');

if (changePassBtn) {
    changePassBtn.addEventListener('click', () => {
        const currentVal = currentPassInput.value.trim();
        const newVal = newPassInput.value.trim();

        if (currentVal !== correctPasscode) {
            changeMsg.style.color = "red";
            changeMsg.textContent = "現在のパスコードが間違っています。";
            return;
        }

        if (newVal === "") {
            changeMsg.style.color = "red";
            changeMsg.textContent = "新しいパスコードを入力してください。";
            return;
        }

        correctPasscode = newVal;
        localStorage.setItem('quiz_passcode', newVal);

        changeMsg.style.color = "green";
        changeMsg.textContent = "パスコードを正常に変更しました。";

        currentPassInput.value = "";
        newPassInput.value = "";
    });
}

// 教科の追加・選択機能
let subjectList = JSON.parse(localStorage.getItem('subject_list')) || ["数学", "英語", "国語", "理科", "社会"];

const subjectSelect = document.getElementById('subject-select');
const playSubjectSelect = document.getElementById('play-subject-select');
const newSubjectInput = document.getElementById('new-subject-input');
const addSubjectBtn = document.getElementById('add-subject-btn');
const subjectMsg = document.getElementById('subject-msg');

function loadSubjects() {
    const currentVal1 = subjectSelect ? subjectSelect.value : "";
    const currentVal2 = playSubjectSelect ? playSubjectSelect.value : "";

    if (subjectSelect) {
        subjectSelect.innerHTML = '<option value="">教科を選択してください</option>';
        subjectList.forEach(subject => {
            const opt = document.createElement('option');
            opt.value = subject;
            opt.textContent = subject;
            subjectSelect.appendChild(opt);
        });
        subjectSelect.value = currentVal1;
    }

    if (playSubjectSelect) {
        playSubjectSelect.innerHTML = '<option value="">教科を選択してください</option>';
        subjectList.forEach(subject => {
            const opt = document.createElement('option');
            opt.value = subject;
            opt.textContent = subject;
            playSubjectSelect.appendChild(opt);
        });
        playSubjectSelect.value = currentVal2;
    }
}

if (addSubjectBtn) {
    addSubjectBtn.addEventListener('click', () => {
        const newSub = newSubjectInput.value.trim();

        if (!newSub) {
            subjectMsg.style.color = "red";
            subjectMsg.textContent = "教科名を入力してください。";
            return;
        }

        if (subjectList.includes(newSub)) {
            subjectMsg.style.color = "red";
            subjectMsg.textContent = "すでに存在する教科です。";
            return;
        }

        subjectList.push(newSub);
        localStorage.setItem('subject_list', JSON.stringify(subjectList));

        loadSubjects();
        subjectMsg.style.color = "green";
        subjectMsg.textContent = `「${newSub}」を追加しました！`;
        newSubjectInput.value = "";
    });
}

// 問題の登録機能
let quizList = JSON.parse(localStorage.getItem('quiz_list')) || [];

const regSubject = document.getElementById('reg-subject');
const regQuestion = document.getElementById('reg-question');
const regAnswer = document.getElementById('reg-answer');
const saveQuizBtn = document.getElementById('save-quiz-btn');
const saveMsg = document.getElementById('save-msg');
const quizContainer = document.getElementById('quiz-container');

if (saveQuizBtn) {
    saveQuizBtn.addEventListener('click', () => {
        const subject = regSubject.value.trim();
        const question = regQuestion.value.trim();
        const answer = regAnswer.value.trim();

        if (!subject || !question || !answer) {
            saveMsg.style.color = "red";
            saveMsg.textContent = "すべての項目を入力してください。";
            return;
        }

        if (!subjectList.includes(subject)) {
            subjectList.push(subject);
            localStorage.setItem('subject_list', JSON.stringify(subjectList));
            loadSubjects();
        }

        const newQuiz = { subject, question, answer };
        quizList.push(newQuiz);

        localStorage.setItem('quiz_list', JSON.stringify(quizList));

        saveMsg.style.color = "green";
        saveMsg.textContent = "問題を登録しました！";

        regSubject.value = "";
        regQuestion.value = "";
        regAnswer.value = "";

        loadQuestions();
    });
}

function loadQuestions() {
    if (!subjectSelect || !quizContainer) return;

    const selectedSubject = subjectSelect.value;
    quizContainer.innerHTML = "";

    if (!selectedSubject) {
        quizContainer.innerHTML = "<p style='color: #777; font-size: 13px;'>教科を選択すると問題が表示されます。</p>";
        return;
    }

    const filteredQuizzes = quizList.filter(q => q.subject === selectedSubject);

    if (filteredQuizzes.length === 0) {
        quizContainer.innerHTML = `<p style='color: #777; font-size: 13px;'>「${selectedSubject}」の問題はまだ登録されていません。</p>`;
        return;
    }

    filteredQuizzes.forEach((q, index) => {
        const quizDiv = document.createElement('div');
        quizDiv.innerHTML = `
            <strong>Q${index + 1}: ${q.question}</strong><br>
            <span style="color: #666; font-size: 12px;">答え: ${q.answer}</span>
        `;
        quizContainer.appendChild(quizDiv);
    });
}

if (subjectSelect) {
    subjectSelect.addEventListener('change', loadQuestions);
}

// クイズを解く機能
const startQuizBtn = document.getElementById('start-quiz-btn');
const quizPlayScreen = document.getElementById('quiz-play-screen');
const quizProgress = document.getElementById('quiz-progress');
const quizQuestionText = document.getElementById('quiz-question-text');
const quizAnswerInput = document.getElementById('quiz-answer-input');
const submitAnswerBtn = document.getElementById('submit-answer-btn');
const quizFeedback = document.getElementById('quiz-feedback');
const nextQuizBtn = document.getElementById('next-quiz-btn');

let currentQuizQueue = [];
let currentIndex = 0;
let isAnswerState = false;

if (startQuizBtn) {
    startQuizBtn.addEventListener('click', () => {
        const selectedSub = playSubjectSelect.value;

        if (!selectedSub) {
            alert("クイズを解く教科を選択してください。");
            return;
        }

        currentQuizQueue = quizList.filter(q => q.subject === selectedSub);

        if (currentQuizQueue.length === 0) {
            alert(`「${selectedSub}」にはまだ問題が登録されていません。`);
            return;
        }

        currentIndex = 0;
        quizPlayScreen.style.display = 'block';
        showCurrentQuiz();
    });
}

function showCurrentQuiz() {
    const q = currentQuizQueue[currentIndex];
    quizProgress.textContent = `第 ${currentIndex + 1} 問 / 全 ${currentQuizQueue.length} 問`;
    quizQuestionText.textContent = q.question;
    quizAnswerInput.value = "";
    quizAnswerInput.disabled = false;
    quizFeedback.textContent = "";

    submitAnswerBtn.textContent = "解答する（Enter）";
    submitAnswerBtn.style.display = 'block';
    nextQuizBtn.style.display = 'none';

    isAnswerState = false;
    quizAnswerInput.focus();
}

function handleQuizAction(){
    const correctAnswer = currentQuizQueue[currentIndex].answer;

    if(!isAnswerState){
        const userAnswer = quizAnswerInput.value.trim();
        if(!userAnswer){
            quizFeedback.style.color = "red";
            quizFeedback.textContent = "答えを入力してください。";
            return;
        }

        quizAnswerInput.disabled = true;
        if(userAnswer === correctAnswer){
            quizFeedback.style.color ="green";
            quizFeedback.textContent ="〇　正解です";
        }else{
            quizFeedback.style.color = "red";
            quizFeedback.textContent = `✕　残念　答えは"${correctAnswer}"です`;
        }
        isAnswerState = true;
        if(currentIndex < currentQuizQueue.length -1){
            submitAnswerBtn.textContent = "次の問題へ（Enter）";
        }else{
            submitAnswerBtn.textContent = "クイズを終了（Enter）";
        }
    }else{
        currentIndex++;
        if(currentIndex < currentQuizQueue.length){
            showCurrentQuiz();
        }else{
            alert("お疲れさまでした！すべての問題が解き終わりました");
            quizPlayScreen.style.display = 'none';
        }
    }
}
if(quizAnswerInput){
    quizAnswerInput.addEventListener('keypress',(e) =>{
        if(e.key ==='Enter'){
            e.prevetDefault();
            handleQuizAction();
        }
    });
}

if(nextQuizBtn){
    nextQuizBtn.style.display = 'none';
}