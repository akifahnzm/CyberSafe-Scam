const themeBtn = document.getElementById("theme-btn");
const themeMenu = document.getElementById("theme-menu");
const themeLabel = document.getElementById("theme-label");

if (themeBtn && themeMenu) {
  themeBtn.addEventListener("click", function () {
    const isExpanded = themeBtn.getAttribute("aria-expanded") === "true";
    themeBtn.setAttribute("aria-expanded", !isExpanded);
    themeMenu.hidden = isExpanded;
  });

  const themeOptions = themeMenu.querySelectorAll("button[data-theme]");
  themeOptions.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const selectedTheme = btn.getAttribute("data-theme");
      applyTheme(selectedTheme);
      localStorage.setItem("cybersafe_theme", selectedTheme);
      themeMenu.hidden = true;
      themeBtn.setAttribute("aria-expanded", "false");
    });
  });
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeLabel) {
    if (theme === "dark") themeLabel.innerText = "Dark";
    else if (theme === "contrast") themeLabel.innerText = "High contrast";
    else themeLabel.innerText = "Light";
  }

  if (themeMenu) {
    const buttons = themeMenu.querySelectorAll("button[data-theme]");
    buttons.forEach(function (b) {
      b.setAttribute("aria-checked", b.getAttribute("data-theme") === theme);
    });
  }
}

const menuBtn = document.getElementById("menu-btn");
const mainNav = document.getElementById("main-nav");
if (menuBtn && mainNav) {
  menuBtn.addEventListener("click", function () {
    const expanded = menuBtn.getAttribute("aria-expanded") === "true";
    menuBtn.setAttribute("aria-expanded", !expanded);
    mainNav.classList.toggle("open");
  });
}

const answerKey = {
  S007: {
    q1: "Suspicious",
    cues: ["A", "B", "C", "D"],
    q3: "block",
    reason: "Legitimate employers never ask for a registration deposit to earn money. Blocking and reporting is the safest action."
  },
  S008: {
    q1: "Suspicious",
    cues: ["A", "B"],
    q3: "verify",
    reason: "Real employers never ask for your IC photos or bank account details before an interview. Always verify through official channels first."
  },
  S009: {
    q1: "Routine",
    cues: ["A", "B", "C", "D"],
    q3: "confirm",
    reason: "This matches a job you genuinely applied for, comes from a legitimate company domain, and asks for no sensitive documents or payment."
  }
};

function saveDraft() {
  const form = document.getElementById("quizForm");
  if (!form) return;

  const scenarioId = form.getAttribute("data-scenario") || "S007";
  const q1Selected = document.querySelector('input[name="q1"]:checked');
  const q3Selected = document.querySelector('input[name="q3"]:checked');

  const q2Checked = [];
  const checkboxes = document.querySelectorAll('input[name="q2"]:checked');
  for (let i = 0; i < checkboxes.length; i++) {
    q2Checked.push(checkboxes[i].value);
  }

  if (q3Selected && document.getElementById("q3Error")) {
    document.getElementById("q3Error").classList.remove("visible");
  }

  const draftData = {
    status: "draft",
    q1: q1Selected ? q1Selected.value : null,
    q2: q2Checked,
    q3: q3Selected ? q3Selected.value : null
  };

  localStorage.setItem("cybersafe_" + scenarioId, JSON.stringify(draftData));
  document.getElementById("statusText").innerText = "Status: Draft saved";
}

function handleSubmit(event) {
  event.preventDefault();

  const form = document.getElementById("quizForm");
  const scenarioId = form.getAttribute("data-scenario") || "S007";
  const q1 = document.querySelector('input[name="q1"]:checked');
  const q3 = document.querySelector('input[name="q3"]:checked');
  const q1Error = document.getElementById("q1Error");
  const q3Error = document.getElementById("q3Error");

  let isValid = true;

  if (!q1) {
    q1Error.classList.add("visible");
    isValid = false;
  } else {
    q1Error.classList.remove("visible");
  }

  if (!q3) {
    q3Error.classList.add("visible");
    isValid = false;
  } else {
    q3Error.classList.remove("visible");
  }

  if (!isValid) {
    document.getElementById("statusText").innerText = "Status: Submission blocked (missing required answer)";
    return;
  }

  const q2Checked = [];
  document.querySelectorAll('input[name="q2"]:checked').forEach(function (cb) {
    q2Checked.push(cb.value);
  });

  lockForm();
  const key = answerKey[scenarioId] || answerKey.S007;
  let points = 0;
  if (q1.value === key.q1) points += 4;
  if (q3.value === key.q3) points += 2;

  const sortedSelected = q2Checked.slice().sort().join(",");
  const sortedExpected = key.cues.slice().sort().join(",");
  if (sortedSelected === sortedExpected) points += 4;

  const isCorrect = (q1.value === key.q1 && q3.value === key.q3);

  const submittedData = {
    status: "submitted",
    correct: isCorrect,
    points: points,
    q1: q1.value,
    q2: q2Checked,
    q3: q3.value
  };
  localStorage.setItem("cybersafe_" + scenarioId, JSON.stringify(submittedData));
  localStorage.removeItem("cybersafe_demo_reset");

  showFeedback(isCorrect, points, key.reason);
}

function lockForm() {
  const allInputs = document.querySelectorAll("#quizForm input");
  for (let i = 0; i < allInputs.length; i++) {
    allInputs[i].disabled = true;
  }
  const submitBtn = document.getElementById("submitBtn");
  if (submitBtn) submitBtn.disabled = true;
  const statusText = document.getElementById("statusText");
  if (statusText) statusText.innerText = "Status: Submitted (Form locked)";
}

function showFeedback(isCorrect, points, reason) {
  const feedbackBox = document.getElementById("feedbackBox");
  if (!feedbackBox) return;
  feedbackBox.style.display = "block";

  if (isCorrect) {
    feedbackBox.innerHTML = "<strong>Great job! (" + points + "/10 points)</strong> " + reason;
  } else {
    feedbackBox.style.backgroundColor = "#fef2f2";
    feedbackBox.style.borderColor = "#ef4444";
    feedbackBox.style.color = "#991b1b";
    feedbackBox.innerHTML = "<strong>Review Needed (" + points + "/10 points):</strong> " + reason;
  }
}

function restoreSavedState() {
  const form = document.getElementById("quizForm");
  if (!form) return;

  const scenarioId = form.getAttribute("data-scenario");
  const raw = localStorage.getItem("cybersafe_" + scenarioId);
  if (!raw) return;

  try {
    const data = JSON.parse(raw);
    if (data.q1) {
      const r1 = document.querySelector('input[name="q1"][value="' + data.q1 + '"]');
      if (r1) r1.checked = true;
    }
    if (Array.isArray(data.q2)) {
      document.querySelectorAll('input[name="q2"]').forEach(function (cb) {
        cb.checked = data.q2.includes(cb.value);
      });
    }
    if (data.q3) {
      const r3 = document.querySelector('input[name="q3"][value="' + data.q3 + '"]');
      if (r3) r3.checked = true;
      const q3Error = document.getElementById("q3Error");
      if (q3Error) q3Error.classList.remove("visible");
    }

    if (data.status === "submitted") {
      lockForm();
      const key = answerKey[scenarioId] || answerKey.S007;
      showFeedback(data.correct, data.points || 0, key.reason);
    }
  } catch (e) {}
}

window.onload = function () {
  const savedTheme = localStorage.getItem("cybersafe_theme") || "light";
  applyTheme(savedTheme);
  restoreSavedState();
};