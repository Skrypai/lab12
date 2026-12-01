$(document).ready(function () {
  const dictionaries = {
    beginner: [
      { word: "always", translations: ["завжди"] },
      { word: "never", translations: ["ніколи"] },
      { word: "apple", translations: ["яблуко"] },
      { word: "book", translations: ["книга", "книжка"] },
      { word: "water", translations: ["вода"] },
      { word: "house", translations: ["будинок", "дім"] },
      { word: "friend", translations: ["друг", "подруга"] },
      { word: "tomorrow", translations: ["завтра"] },
      { word: "yesterday", translations: ["вчора", "учора"] },
      { word: "sun", translations: ["сонце"] }
    ],
    intermediate: [
      { word: "knowledge", translations: ["знання"] },
      { word: "success", translations: ["успіх"] },
      { word: "freedom", translations: ["свобода"] },
      { word: "experience", translations: ["досвід"] },
      { word: "decision", translations: ["рішення"] },
      { word: "purpose", translations: ["мета", "ціль"] },
      { word: "confidence", translations: ["впевненість"] },
      { word: "opportunity", translations: ["можливість"] },
      { word: "behavior", translations: ["поведінка"] },
      { word: "challenge", translations: ["виклик"] }
    ],
    advanced: [
      { word: "ambiguity", translations: ["двозначність", "неоднозначність"] },
      { word: "resilience", translations: ["стійкість", "життєстійкість"] },
      { word: "inevitable", translations: ["неминучий", "невідворотний"] },
      { word: "perseverance", translations: ["наполегливість"] },
      { word: "consequence", translations: ["наслідок"] },
      { word: "comprehensive", translations: ["всебічний", "вичерпний"] },
      { word: "fluctuation", translations: ["коливання"] },
      { word: "reluctant", translations: ["неохочий"] },
      { word: "substantial", translations: ["суттєвий", "істотний"] },
      { word: "scrutiny", translations: ["пильна перевірка", "дослідження"] }
    ]
  };
  const difficultyNames = {
    beginner: "Початковий",
    intermediate: "Середній",
    advanced: "Високий"
  };
  let currentDifficulty = "beginner";
  let shuffledWords = [];
  let currentIndex = 0;
  let userAnswers = [];
  function shuffleArray(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function initGame() {
    const selected = $('input[name="difficulty"]:checked').val();
    currentDifficulty = dictionaries[selected] ? selected : "beginner";
    shuffledWords = shuffleArray(dictionaries[currentDifficulty]);
    currentIndex = 0;
    userAnswers = new Array(shuffledWords.length).fill(null);
    $("#correct-count").text("0");
    $("#wrong-count").text("0");
    $("#result-modal").addClass("hidden");
    renderCard();
  }
  function renderCard() {
    const currentItem = shuffledWords[currentIndex];
    const savedState = userAnswers[currentIndex];
    $("#word-card").children("span").text(currentItem.word);
    $("#step-counter").text(`${currentIndex + 1}/${shuffledWords.length}`);
    $("#error-msg").text("");
    $("#translation-input").removeClass("input-error");
    const navButtons = $(".navigation").find("button");
    navButtons.eq(0).prop("disabled", currentIndex === 0);
    navButtons.eq(1).prop("disabled", currentIndex === shuffledWords.length - 1);
    if (savedState !== null) {
      $("#translation-input").val(savedState.input).prop("disabled", true);
      $("#word-card")
        .removeClass("is-correct is-wrong")
        .addClass(savedState.isCorrect ? "is-correct" : "is-wrong");
    } else {
      $("#translation-input").val("").prop("disabled", false).focus();
      $("#word-card").removeClass("is-correct is-wrong");
    }
  }
  function updateStats() {
    const correct = userAnswers.filter(a => a && a.isCorrect).length;
    const wrong = userAnswers.filter(a => a && !a.isCorrect).length;
    $("#correct-count").text(correct);
    $("#wrong-count").text(wrong);
    return { correct, wrong };
  }
  function showFinalModal(correct, total) {
    const percent = Math.round((correct / total) * 100);
    let level = "";
    if (percent >= 90) {
      level = "Високий рівень";
    } else if (percent >= 70) {
      level = "Достатній рівень";
    } else if (percent >= 40) {
      level = "Середній рівень";
    } else {
      level = "Початковий рівень";
    }
    $("#modal-difficulty").text(`Рівень складності: ${difficultyNames[currentDifficulty]}`);
    $("#modal-score").text(`Вірних відповідей: ${correct} з ${total} (${percent}%)`);
    $("#modal-level").text(`Ваш результат: ${level}`);
    $("#result-modal").removeClass("hidden").hide().fadeIn(250);
  }
  $("#word-card").on("click", function () {
    if (userAnswers[currentIndex] !== null) return;
    const rawInput = $("#translation-input").val();
    const cleanedInput = rawInput.trim().toLowerCase();
    if (cleanedInput === "") {
      $("#error-msg").text("Введіть переклад перед перевіркою!");
      $("#translation-input").addClass("input-error").focus();
      return;
    }
    $("#error-msg").text("");
    $("#translation-input").removeClass("input-error");
    const validTranslations = shuffledWords[currentIndex].translations;
    const isCorrect = validTranslations.includes(cleanedInput);
    userAnswers[currentIndex] = {
      input: rawInput.trim(),
      isCorrect: isCorrect
    };
    $(this).addClass(isCorrect ? "is-correct" : "is-wrong");
    $("#translation-input").prop("disabled", true);
    const stats = updateStats();
    const answeredCount = userAnswers.filter(a => a !== null).length;
    if (answeredCount === shuffledWords.length || currentIndex === shuffledWords.length - 1) {
      setTimeout(() => {
        showFinalModal(stats.correct, shuffledWords.length);
      }, 450);
    } else {
      setTimeout(() => {
        $("#word-card").animate({ opacity: 0.3 }, 150, function () {
          currentIndex++;
          renderCard();
          $(this).animate({ opacity: 1 }, 150);
        });
      }, 500);
    }
  });
  $('input[name="difficulty"]').on("change", function () {
    initGame();
  });
  $("#translation-input").on("keydown", function (e) {
    if (e.key === "Enter") {
      $("#word-card").trigger("click");
    }
  });
  $("#prev-btn").on("click", function () {
    if (currentIndex > 0) {
      currentIndex--;
      renderCard();
    }
  });
  $("#next-btn").on("click", function () {
    if (currentIndex < shuffledWords.length - 1) {
      currentIndex++;
      renderCard();
    }
  });
  $("#restart-btn").on("click", function () {
    initGame();
  });
  initGame();
});