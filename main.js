// setup board
const board = document.getElementById("board");
const ROWS = 6;
const COLS = 5;

function buildBoard() {
  const fragment = document.createDocumentFragment();

  for (let r = 0; r < ROWS; r++) {
    const row = document.createElement("div");
    row.className = "row";

    for (let c = 0; c < COLS; c++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "letter";
      row.appendChild(btn);
    }

    fragment.appendChild(row);
  }

  board.insertBefore(fragment, board.querySelector(".controls"));
}

buildBoard();

// Get words from json
let allWords = [];
let possibleWords = [];
const possibleWordsList = document.getElementById("word-list");

function getWordFeedback(guess, target) {
    guess = guess.toUpperCase();
    target = target.toUpperCase();
    let feedback = ["0", "0", "0", "0", "0"];
    let letter_counts = new Map();

    for (const letter of target) {
        if (letter_counts.has(letter)) {
            letter_counts.set(letter, letter_counts.get(letter) + 1);
        } else {
            letter_counts.set(letter, 1);
        }
    }

    for (let i = 0; i < 5; i++) {
        if (guess[i] == target[i]) {
            feedback[i] = "2";
            letter_counts.set(guess[i], letter_counts.get(guess[i]) - 1);
        }
    }

    for (let i = 0; i < 5; i++) {
        if (feedback[i] == "0" && letter_counts.has(guess[i]) && letter_counts.get(guess[i]) > 0) {
            feedback[i] = "1";
            letter_counts.set(guess[i], letter_counts.get(guess[i]) - 1);
        }
    }

    return feedback.join("");
}

function eliminateWords(words, guess, feedback) {
    let remaining = [];
    for (const word of words) {
        if (getWordFeedback(guess, word) == feedback) {
            remaining.push(word);
        }
    }
    return remaining;
}

function placeWordOnNextRow(word) {
  const totalRows = Math.floor(buttons.length / 5);
  let targetRow = -1;

  for (let r = 0; r < totalRows; r++) {
    const rowButtons = buttons.slice(r * 5, r * 5 + 5);
    if (rowButtons.every(btn => btn.textContent.trim() === "")) {
      targetRow = r;
      break;
    }
  }

  if (targetRow === -1) {
    suggestNextButton.classList.add("hide");
    return;
  }

  const rowStart = targetRow * 5;
  const formattedWord = word.toUpperCase();

  for (let i = 0; i < 5; i++) {
    const btn = buttons[rowStart + i];
    btn.textContent = formattedWord[i];
    btn.classList.remove(...colors);
    btn.classList.add("gray");
  }

  if (rowStart + 5 >= buttons.length) {
    selectButton(rowStart + 4);
  } else {
    selectButton(rowStart + 5);
  }

  updateFeedbackButton.classList.add("show");
}

function displayWords() {
    possibleWordsList.innerHTML = "";
    possibleWords.forEach((item) => {
        const li = document.createElement("li");

        const btn = document.createElement("button")
        btn.type = "button"
        btn.textContent = item;

        btn.addEventListener("click", () => {
            updateList();
            placeWordOnNextRow(item);
        });

        li.append(btn);
        possibleWordsList.append(li);
    });
}

async function loadWords() {
    try {
        const response = await fetch("./wordle_approved_words.json");
        allWords = await response.json();
        possibleWords = [...allWords];

        displayWords();
    } catch (error) {
        console.error("Error loading JSON:", error);
    }
}
loadWords();

// letter click and board and word filtering logic
let guesses = [];
let feedback = [];
const buttons = Array.from(document.querySelectorAll(".letter"));
const colors = ["gray", "yellow", "green"];
let activeIndex = -1;

const updateFeedbackButton = document.getElementById("update-btn");

updateFeedbackButton.addEventListener("click", () => {
    updateList();
});

function cycleColor(button) {
    const color = colors.find(c => button.classList.contains(c));
    const nextIndex = (colors.indexOf(color) + 1) % colors.length;
    if (color) {
        button.classList.remove(color);
    }
    button.classList.add(colors[nextIndex]);
}

function getRowFeedback(rowIndex) {
    const rowStart = rowIndex * 5;
    const rowButtons = buttons.slice(rowStart, rowStart + 5);
    return rowButtons.map(btn => {
        const color = colors.find(c => btn.classList.contains(c));
        return color ? colors.indexOf(color) : 0;
    }).join("");
}

function selectButton(index) {
    buttons.forEach(btn => btn.classList.remove("selected"));
    if (index >= 0 && index < buttons.length) {
        activeIndex = index;
        buttons[activeIndex].classList.add("selected");
    } else {
        activeIndex = -1;
    }
}

selectButton(0);

buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
        if (button.textContent !== "" && button.classList.contains("selected")) {
            cycleColor(button);
            updateFeedbackButton.classList.add("show");
        }
        selectButton(index);
    });
});

document.addEventListener("keydown", (event) => {
    if (activeIndex == -1) { return; }
    const currentRow = Math.floor(activeIndex / 5);
    const rowStart = currentRow * 5;
    const rowEnd = rowStart + 4;

    if (/^[a-zA-Z]$/.test(event.key)) {
        if (buttons[activeIndex].textContent == "") {
            buttons[activeIndex].textContent = event.key.toUpperCase();
            buttons[activeIndex].classList.add("gray");
            updateFeedbackButton.classList.add("show");
        }
        if (activeIndex < rowEnd) {
            selectButton(activeIndex + 1);
            updateFeedbackButton.classList.add("show");
        }
    }

    if (event.key === "Backspace") {
        if (buttons[activeIndex].textContent !== "") {
            buttons[activeIndex].textContent = "";
            buttons[activeIndex].classList.remove(...colors);
            updateFeedbackButton.classList.add("show");
        } else if (activeIndex == rowStart) {
            if (currentRow > 0) {
                selectButton(activeIndex - 1);
                updateFeedbackButton.classList.add("show");
            }
        } else {
            buttons[activeIndex - 1].textContent = "";
            buttons[activeIndex - 1].classList.remove(...colors);
            selectButton(activeIndex - 1);
            updateFeedbackButton.classList.add("show");
        }
    }

    if (event.key == "Enter") {
        event.preventDefault();
        const rowButtons = buttons.slice(rowStart, rowEnd + 1);
        if (rowButtons.every(btn => btn.textContent.trim() !== "")) {
            const nextRowStart = rowEnd + 1;
            if (nextRowStart < buttons.length) {
                selectButton(nextRowStart);
            } else {
                selectButton(-1);
            }
        }
    }
});

// list update logic

function updateList() {
    guesses = [];
    feedback = [];
    possibleWords = [...allWords];

    const totalRows = Math.floor(buttons.length / 5);
    for (let r = 0; r < totalRows; r++) {
        const rowButtons = buttons.slice(r * 5, r * 5 + 5);
        if (rowButtons.every(btn => btn.textContent.trim() !== "")) {
            const word = rowButtons.map(btn => btn.textContent.trim()).join("");
            const rowFeedback = getRowFeedback(r);
            guesses.push(word);
            feedback.push(rowFeedback);
            possibleWords = eliminateWords(possibleWords, word, rowFeedback);
        }
    }

    displayWords();
    updateFeedbackButton.classList.remove("show");
}

updateFeedbackButton.addEventListener("click", () => {
    updateList
});

// suggest next logic

const suggestNextButton = document.getElementById("suggest-btn");

suggestNextButton.addEventListener("click", () => {
  updateList();
  if (possibleWords.length === 0) {
    return;
  }
  let bestWord = possibleWords[Math.floor(Math.random() * (Math.floor(possibleWords.length / 30) + 1))];
  placeWordOnNextRow(bestWord);
});



const resetButton = document.getElementById("reset-btn");

resetButton.addEventListener("click", () => {
    guesses = [];
    feedback = [];

    possibleWords = [...allWords];
    displayWords();

    buttons.forEach(btn => {
        btn.textContent = "";
        btn.classList.remove(...colors);
    });

    selectButton(0);
    updateFeedbackButton.classList.remove("show");
    suggestNextButton.classList.remove("hide");
});


