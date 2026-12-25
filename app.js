(() => {
  const letters = ["ა", "ბ", "გ", "დ"];
  const historySections = [
    { title: "უძველესი დროიდან IV საუკუნემდე", from: 1, to: 24 },
    { title: "IV–X საუკუნეები", from: 25, to: 64 },
    { title: "XI–XV საუკუნეები", from: 65, to: 117 },
    { title: "XVI–XVIII საუკუნეები", from: 118, to: 150 },
    { title: "XIX საუკუნე", from: 151, to: 166 },
    { title: "1900–1921 წლები", from: 167, to: 179 },
    { title: "1921 წლიდან", from: 180, to: 200 }
  ];

  const historyQuestions = window.QUIZ_ROWS.trim().split("\n").map((row, index) => {
    const [question, ...parts] = row.split("|");
    const correct = parts.pop();
    return {
      id: index + 1,
      subject: "history",
      subjectTitle: "ისტორია",
      question,
      options: parts,
      correct: letters.indexOf(correct),
      section: historySections.find(section => index + 1 >= section.from && index + 1 <= section.to)
    };
  });

  const lawQuestions = window.LAW_ROWS.trim().split("\n").map((row, index) => {
    const [id, question, ...parts] = row.split("|");
    const correct = parts.pop();
    return {
      id: Number(id) || index + 1,
      subject: "law",
      subjectTitle: "სამართლის ძირითადი საფუძვლები",
      question,
      options: parts,
      correct: Number(correct),
      section: { title: "სამართლის ძირითადი საფუძვლები", from: 1, to: 200 }
    };
  });

  const languageQuestions = window.LANGUAGE_ROWS.trim().split("\n").map((row, index) => {
    const [question, ...parts] = row.split("|");
    const correct = parts.pop();
    return {
      id: index + 1,
      subject: "language",
      subjectTitle: "ქართული ენა",
      question,
      options: parts,
      correct: Number(correct),
      section: { title: "ქართული ენა", from: 1, to: 200 }
    };
  });

  const subjects = {
    history: historyQuestions,
    law: lawQuestions,
    language: languageQuestions
  };

  const periodFilter = document.querySelector("#period-filter");
  const questionCard = document.querySelector("#question-card");
  const completeCard = document.querySelector("#complete-card");
  const optionsList = document.querySelector("#options-list");
  const nextButton = document.querySelector("#next-button");
  let activeQuestions = historyQuestions;
  let position = 0;
  let score = 0;
  let answered = false;
  let mode = "all";
  let subject = "history";
  let examTimerId = null;
  let examSeconds = 30 * 60;

  function shuffle(items) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
    }
    return copy;
  }

  function stopExamTimer() {
    if (examTimerId) {
      window.clearInterval(examTimerId);
      examTimerId = null;
    }
  }

  function startExamTimer() {
    stopExamTimer();
    examSeconds = 30 * 60;
    const timer = document.querySelector("#exam-timer");
    timer.hidden = false;
    timer.textContent = "30:00";
    examTimerId = window.setInterval(() => {
      examSeconds--;
      const minutes = Math.floor(examSeconds / 60);
      const seconds = examSeconds % 60;
      timer.textContent = `${minutes}:${String(seconds).padStart(2, "0")}`;
      if (examSeconds <= 0) {
        stopExamTimer();
        finishQuiz(true);
      }
    }, 1000);
  }

  const optionLabel = (index, text) => `${letters[index]}) ${text}`;

  function populatePeriods() {
    if (subject === "history") {
      periodFilter.innerHTML = `<option value="all">ყველა პერიოდი · 200 კითხვა</option>` +
        historySections.map(section => `<option value="${section.from}">${section.title} · ${section.to - section.from + 1} კითხვა</option>`).join("");
    } else {
      const title = subject === "law" ? "სამართლის ძირითადი საფუძვლები" : "ქართული ენა";
      periodFilter.innerHTML = `<option value="all">${title} · 200 კითხვა</option>`;
    }
  }

  function updateStatus() {
    const status = document.querySelector("#mode-status");
    const selected = subjects[subject];
    document.querySelector("#subject-count").textContent = selected.length;
    document.querySelector("#subject-count-label").textContent = "კითხვა";
    document.querySelector("#subject-period-count").textContent = subject === "history" ? "7" : "1";
    document.querySelector("#subject-period-label").textContent = subject === "history" ? "ისტორიული პერიოდი" : "სასწავლო საკითხი";
    if (mode === "exam") {
      status.textContent = "გამოცდა · 30 კითხვა · 30 წთ";
    } else if (subject === "history") {
      const sectionStart = periodFilter.value;
      if (sectionStart === "all") {
        status.textContent = "ისტორია · 200 კითხვა";
      } else {
        const section = historySections.find(item => item.from === Number(sectionStart));
        status.textContent = section ? `ისტორია · ${section.title}` : "ისტორია";
      }
    } else {
      status.textContent = subject === "law"
        ? "სამართლის ძირითადი საფუძვლები · 200 კითხვა"
        : "ქართული ენა · 200 კითხვა";
    }
  }

  function renderQuestion() {
    const current = activeQuestions[position];
    if (!current) {
      finishQuiz();
      return;
    }
    answered = false;
    questionCard.hidden = false;
    completeCard.hidden = true;
    document.querySelector("#question-count").textContent = `კითხვა ${position + 1} / ${activeQuestions.length}`;
    document.querySelector("#score-label").textContent = `ქულა: ${score}`;
    document.querySelector("#progress-bar").style.width = `${(position / activeQuestions.length) * 100}%`;
    document.querySelector("#period-label").textContent = current.subjectTitle;
    document.querySelector("#question-number").textContent = `№ ${current.id}`;
    document.querySelector("#question-text").textContent = current.question;
    document.querySelector("#answered-label").textContent = "აირჩიე ერთი პასუხი";
    const feedback = document.querySelector("#feedback");
    feedback.className = "feedback";
    feedback.textContent = "";
    nextButton.disabled = true;
    nextButton.innerHTML = position === activeQuestions.length - 1
      ? `შედეგის ნახვა <span aria-hidden="true">→</span>`
      : `შემდეგი კითხვა <span aria-hidden="true">→</span>`;
    optionsList.innerHTML = "";
    current.options.forEach((text, index) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "option";
      option.innerHTML = `<span class="option-letter">${letters[index]}</span><span></span>`;
      option.lastElementChild.textContent = text;
      option.addEventListener("click", () => selectAnswer(index));
      optionsList.append(option);
    });
  }

  function selectAnswer(selected) {
    if (answered) return;
    answered = true;
    const current = activeQuestions[position];
    const buttons = [...optionsList.querySelectorAll(".option")];
    buttons.forEach((button, index) => {
      button.disabled = true;
      if (index === current.correct) button.classList.add("correct");
      if (index === selected && selected !== current.correct) button.classList.add("incorrect");
    });
    const right = selected === current.correct;
    if (right) score++;
    const feedback = document.querySelector("#feedback");
    feedback.className = `feedback visible ${right ? "is-correct" : "is-incorrect"}`;
    feedback.textContent = right
      ? "სწორია! შესანიშნავია."
      : `არასწორია. სწორი პასუხია ${optionLabel(current.correct, current.options[current.correct])}`;
    document.querySelector("#answered-label").textContent = right ? "პასუხი სწორია" : "სწორი პასუხი გამწვანებულია";
    document.querySelector("#score-label").textContent = `ქულა: ${score}`;
    nextButton.disabled = false;
    nextButton.focus();
  }

  function finishQuiz(timeExpired = false) {
    stopExamTimer();
    questionCard.hidden = true;
    completeCard.hidden = false;
    const examTimer = document.querySelector("#exam-timer");
    if (mode !== "exam") examTimer.hidden = true;
    if (timeExpired) {
      document.querySelector(".complete-kicker").textContent = "დრო ამოიწურა";
      document.querySelector(".complete-card h2").textContent = "გამოცდა დასრულებულია";
    } else {
      document.querySelector(".complete-kicker").textContent = "ტესტი დასრულებულია";
      document.querySelector(".complete-card h2").textContent = "ყოჩაღ, ბოლომდე მიხვედი!";
    }
    document.querySelector("#question-count").textContent = "ტესტი დასრულებულია";
    document.querySelector("#score-label").textContent = `ქულა: ${score} / ${activeQuestions.length}`;
    document.querySelector("#progress-bar").style.width = "100%";
    const percentage = activeQuestions.length ? Math.round((score / activeQuestions.length) * 100) : 0;
    document.querySelector("#final-score").textContent = `სწორი პასუხი: ${score} / ${activeQuestions.length} (${percentage}%)`;
  }

  function restart() {
    stopExamTimer();
    if (mode === "exam") {
      activeQuestions = [
        ...shuffle(historyQuestions).slice(0, 10),
        ...shuffle(lawQuestions).slice(0, 10),
        ...shuffle(languageQuestions).slice(0, 10)
      ];
      periodFilter.disabled = true;
      startExamTimer();
    } else {
      const sectionStart = periodFilter.value;
      activeQuestions = subject === "history" && sectionStart !== "all"
        ? historyQuestions.filter(question => question.section.from === Number(sectionStart))
        : subjects[subject];
      periodFilter.disabled = false;
      document.querySelector("#exam-timer").hidden = true;
    }
    position = 0;
    score = 0;
    updateStatus();
    renderQuestion();
  }

  periodFilter.addEventListener("change", restart);
  document.querySelector("#restart-button").addEventListener("click", restart);
  document.querySelector("#again-button").addEventListener("click", restart);

  document.querySelectorAll(".mode-button").forEach(button => {
    button.addEventListener("click", () => {
      mode = button.dataset.mode;
      document.querySelectorAll(".mode-button").forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      restart();
    });
  });

  document.querySelectorAll(".subject-button").forEach(button => {
    button.addEventListener("click", () => {
      mode = "all";
      document.querySelectorAll(".mode-button").forEach(item => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });
      subject = button.dataset.subject;
      document.querySelectorAll(".subject-button").forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      populatePeriods();
      restart();
    });
  });

  const themeOptions = [...document.querySelectorAll(".theme-option")];
  function applyTheme(theme) {
    const validTheme = ["ereader-light", "sepia", "ereader-dark", "eink"].includes(theme) ? theme : "ereader-light";
    document.documentElement.dataset.theme = validTheme;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const themeColors = {
        "ereader-light": "#F6F3EC",
        sepia: "#EFE5D1",
        "ereader-dark": "#181A1F",
        eink: "#EAEAEA"
      };
      themeMeta.setAttribute("content", themeColors[validTheme]);
    }
    themeOptions.forEach(option => {
      const active = option.dataset.themeOption === validTheme;
      option.setAttribute("aria-pressed", String(active));
    });
  }
  const savedTheme = window.localStorage.getItem("quiz-theme") || "ereader-light";
  applyTheme(savedTheme);
  themeOptions.forEach(option => {
    option.addEventListener("click", () => {
      const theme = option.dataset.themeOption;
      window.localStorage.setItem("quiz-theme", theme);
      applyTheme(theme);
    });
  });

  const surpriseButton = document.querySelector("#surprise-button");
  const surpriseContent = document.querySelector("#surprise-content");
  surpriseButton.addEventListener("click", () => {
    const opened = surpriseButton.getAttribute("aria-expanded") === "true";
    surpriseButton.setAttribute("aria-expanded", String(!opened));
    surpriseButton.classList.toggle("opened", !opened);
    surpriseContent.hidden = opened;
    surpriseButton.querySelector(".gift-label").textContent = opened ? "გააღე სიურპრიზი" : "სიურპრიზი გაიხსნა";
    if (!opened) surpriseContent.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  nextButton.addEventListener("click", () => {
    if (!answered) return;
    position++;
    renderQuestion();
  });

  populatePeriods();
  updateStatus();
  renderQuestion();
})();
