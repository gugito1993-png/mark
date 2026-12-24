(() => {
  const letters = ["ა", "ბ", "გ", "დ"];
  const sections = [
    { title: "უძველესი დროიდან IV საუკუნემდე", from: 1, to: 24 },
    { title: "IV–X საუკუნეები", from: 25, to: 64 },
    { title: "XI–XV საუკუნეები", from: 65, to: 117 },
    { title: "XVI–XVIII საუკუნეები", from: 118, to: 150 },
    { title: "XIX საუკუნე", from: 151, to: 166 },
    { title: "1900–1921 წლები", from: 167, to: 179 },
    { title: "1921 წლიდან", from: 180, to: 200 }
  ];
  const questions = window.QUIZ_ROWS.trim().split("\n").map((row, index) => {
    const [question, ...parts] = row.split("|");
    const correct = parts.pop();
    return { id: index + 1, question, options: parts, correct: letters.indexOf(correct), section: sections.find(section => index + 1 >= section.from && index + 1 <= section.to) };
  });

  const periodFilter = document.querySelector("#period-filter");
  const questionCard = document.querySelector("#question-card");
  const completeCard = document.querySelector("#complete-card");
  const optionsList = document.querySelector("#options-list");
  const nextButton = document.querySelector("#next-button");
  let activeQuestions = questions;
  let position = 0;
  let score = 0;
  let answered = false;

  const optionLabel = (index, text) => `${letters[index]}) ${text}`;

  function populatePeriods() {
    periodFilter.innerHTML = `<option value="all">ყველა პერიოდი · 200 კითხვა</option>` +
      sections.map(section => `<option value="${section.from}">${section.title} · ${section.to - section.from + 1} კითხვა</option>`).join("");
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
    document.querySelector("#period-label").textContent = current.section.title;
    document.querySelector("#question-number").textContent = `№ ${current.id}`;
    document.querySelector("#question-text").textContent = current.question;
    document.querySelector("#answered-label").textContent = "აირჩიე ერთი პასუხი";
    const feedback = document.querySelector("#feedback");
    feedback.className = "feedback";
    feedback.textContent = "";
    nextButton.disabled = true;
    nextButton.innerHTML = position === activeQuestions.length - 1 ? `შედეგის ნახვა <span aria-hidden="true">→</span>` : `შემდეგი კითხვა <span aria-hidden="true">→</span>`;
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

  function finishQuiz() {
    questionCard.hidden = true;
    completeCard.hidden = false;
    document.querySelector("#question-count").textContent = "ტესტი დასრულებულია";
    document.querySelector("#score-label").textContent = `ქულა: ${score} / ${activeQuestions.length}`;
    document.querySelector("#progress-bar").style.width = "100%";
    const percentage = activeQuestions.length ? Math.round((score / activeQuestions.length) * 100) : 0;
    document.querySelector("#final-score").textContent = `სწორი პასუხი: ${score} / ${activeQuestions.length} (${percentage}%)`;
  }

  function restart() {
    const sectionStart = periodFilter.value;
    activeQuestions = sectionStart === "all" ? questions : questions.filter(question => question.section.from === Number(sectionStart));
    position = 0;
    score = 0;
    renderQuestion();
  }

  periodFilter.addEventListener("change", restart);
  document.querySelector("#restart-button").addEventListener("click", restart);
  document.querySelector("#again-button").addEventListener("click", restart);
  nextButton.addEventListener("click", () => {
    if (!answered) return;
    position++;
    renderQuestion();
  });

  populatePeriods();
  renderQuestion();
})();
