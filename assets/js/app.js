(function () {
  "use strict";

  const STORAGE_KEY = "madrasati-unit-one-lesson-three-v1";
  const activities = window.SOURCE_ACTIVITIES || [];
  const sourceMeta = window.SOURCE_METADATA || {};
  const app = document.getElementById("app");

  const defaultState = () => ({
    version: 1,
    view: "home",
    started: false,
    submitted: false,
    current: 0,
    student: { name: "", school: "", branch: "علمي" },
    timer: { minutes: 0, endAt: null, expired: false },
    answers: {},
    checked: {},
    theme: "light",
    submittedAt: ""
  });

  let state = loadState();
  let clockHandle = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === 1) {
        return {
          ...defaultState(),
          ...saved,
          student: { ...defaultState().student, ...(saved.student || {}) },
          timer: { ...defaultState().timer, ...(saved.timer || {}) },
          answers: saved.answers || {},
          checked: saved.checked || {}
        };
      }
    } catch (error) {
      console.warn("Unable to restore the saved attempt.", error);
    }
    return defaultState();
  }

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function clearClock() {
    if (clockHandle) window.clearInterval(clockHandle);
    clockHandle = null;
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[‐‑–—]/g, "-")
      .replace(/[.,!?;:]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function western(value, decimals = 0) {
    return Number(value).toFixed(decimals);
  }

  function currentActivity() {
    return activities[state.current] || activities[0];
  }

  function allComponents() {
    return activities.flatMap((activity) => activity.components || []);
  }

  function componentInfo(componentId) {
    for (const activity of activities) {
      for (const item of activity.items) {
        const component = item.inputs.find((input) => input.id === componentId);
        if (component) return { activity, item, component };
      }
    }
    return null;
  }

  function isCorrect(component) {
    return normalize(state.answers[component.id]) === normalize(component.answer);
  }

  function activityAnswered(activity) {
    return activity.components.filter((component) => normalize(state.answers[component.id])).length;
  }

  function isActivityComplete(activity) {
    return activity.components.every((component) => normalize(state.answers[component.id]));
  }

  function answeredCount() {
    return allComponents().filter((component) => normalize(state.answers[component.id])).length;
  }

  function completion() {
    const total = allComponents().length;
    return total ? Math.round((answeredCount() / total) * 100) : 0;
  }

  function allComplete() {
    return activities.every(isActivityComplete);
  }

  function remainingSeconds() {
    if (!state.timer.endAt || state.submitted) return 0;
    return Math.max(0, Math.ceil((state.timer.endAt - Date.now()) / 1000));
  }

  function timeText(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainder = seconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
  }

  function scoreSummary() {
    let score = 0;
    let maximum = 0;
    const byActivity = activities.map((activity) => {
      const components = activity.components.map((component) => {
        const correct = isCorrect(component);
        const earned = correct ? component.maxMarks : 0;
        score += earned;
        maximum += component.maxMarks;
        return { component, correct, earned };
      });
      return { activity, components };
    });
    score = Number(score.toFixed(2));
    maximum = Number(maximum.toFixed(2));
    return {
      score,
      maximum,
      percentage: maximum ? Number(((score / maximum) * 100).toFixed(2)) : 0,
      byActivity
    };
  }

  function gradeFor(score) {
    if (score < 50) return "Fail";
    if (score < 60) return "Acceptable";
    if (score < 70) return "Average";
    if (score < 80) return "Good";
    if (score < 90) return "Very Good";
    return "Excellent";
  }

  function sourceLabel(activity) {
    return escapeHtml(activity.sourceExerciseLabel || "");
  }

  function sourceBookPageHtml(activity, extraClass = "") {
    if (!activity.sourceBookPage) return "";
    return `<span class="source-book-page ${extraClass}"><span>صفحة</span><bdi class="numeric" dir="ltr">${escapeHtml(activity.sourceBookPage)}</bdi></span>`;
  }

  function sourceTitleHtml(activity, extraClass = "") {
    return `<span class="source-title ${extraClass}" dir="rtl">${sourceLabel(activity)}</span>${sourceBookPageHtml(activity)}`;
  }

  function topBar() {
    return `
      <header class="site-header">
        <button type="button" class="brand" data-action="home" aria-label="العودة إلى الرئيسية">
          <span class="brand-emblem" aria-hidden="true">م</span>
          <span class="brand-words">
            <strong>منصة مدرسي</strong>
            <small dir="ltr">Source Activity Studio</small>
          </span>
        </button>
        <div class="header-actions">
          ${state.started && !state.submitted ? `<button type="button" class="header-home" data-action="home">الرئيسية</button>` : ""}
          <button type="button" class="theme-toggle" data-action="theme" aria-label="تبديل المظهر">
            <span aria-hidden="true">${state.theme === "dark" ? "☀" : "◐"}</span>
            <span>${state.theme === "dark" ? "Light" : "Dark"}</span>
          </button>
        </div>
      </header>
    `;
  }

  function sourceBadge() {
    return `
      <div class="source-chip" aria-label="بيانات المصدر">
        <span class="chip-label">الوحدة</span>
        <bdi class="chip-value english" dir="ltr">${escapeHtml(sourceMeta.unit || "")}</bdi>
        <span class="chip-divider" aria-hidden="true"></span>
        <span class="chip-label">الدرس</span>
        <bdi class="chip-value english" dir="ltr">${escapeHtml(sourceMeta.lesson || "")}</bdi>
      </div>
    `;
  }

  function renderHome() {
    clearClock();
    state.view = "home";
    saveState();
    const resumable = state.started && !state.submitted;
    const savedCount = answeredCount();

    app.innerHTML = `
      ${topBar()}
      <main class="home-layout">
        <section class="welcome-panel">
          <div class="welcome-topline">
            ${sourceBadge()}
            <span class="source-only">Source-only</span>
          </div>
          <div class="welcome-content">
            <span class="welcome-kicker">Interactive English Activities</span>
            <h1><span class="english" dir="ltr">Unit One</span><br><span class="english" dir="ltr">Lesson 3</span></h1>
            <p>اختبار تفاعلي مستقل مبني على الأنشطة الظاهرة في المصدر المرفق فقط.</p>
          </div>
          <div class="source-stats" aria-label="إحصاءات المصدر">
            <div><span>Pages</span><bdi class="numeric" dir="ltr">${western(sourceMeta.totalPages || 0)}</bdi></div>
            <div><span>Activities</span><bdi class="numeric" dir="ltr">${western(sourceMeta.totalActivities || 0)}</bdi></div>
            <div><span>Total Marks</span><bdi class="numeric" dir="ltr">${western(sourceMeta.totalMarks || 100, 2)}</bdi></div>
          </div>
          <div class="graphic-orbit" aria-hidden="true"><span></span><i></i><b></b></div>
        </section>

        <section class="launch-panel">
          <div class="panel-heading">
            <div>
              <span class="eyebrow">Student Setup</span>
              <h2>${resumable ? "استئناف المحاولة" : "بيانات الطالب"}</h2>
            </div>
            ${resumable ? `<span class="resume-pill"><bdi class="numeric" dir="ltr">${western(savedCount)} / ${western(allComponents().length)}</bdi></span>` : ""}
          </div>

          <div class="student-form">
            <label class="field-block">
              <span>اسم الطالب</span>
              <input id="student-name" type="text" value="${escapeHtml(state.student.name)}" autocomplete="name" placeholder="اكتب الاسم">
            </label>
            <label class="field-block">
              <span>اسم المدرسة</span>
              <input id="school-name" type="text" value="${escapeHtml(state.student.school)}" placeholder="اكتب اسم المدرسة">
            </label>
          </div>

          <div class="home-choice-row">
            <div class="choice-block">
              <span>الفرع</span>
              <div class="choice-buttons" role="group" aria-label="الفرع">
                <button type="button" data-branch="علمي" class="${state.student.branch === "علمي" ? "selected" : ""}">علمي</button>
                <button type="button" data-branch="أدبي" class="${state.student.branch === "أدبي" ? "selected" : ""}">أدبي</button>
              </div>
            </div>
            <div class="choice-block">
              <span>المؤقت</span>
              <div class="choice-buttons timer-buttons" role="group" aria-label="المؤقت">
                ${[["0", "بدون مؤقت"], ["10", "10 دقائق"], ["20", "20 دقيقة"], ["30", "30 دقيقة"], ["45", "45 دقيقة"], ["60", "60 دقيقة"]].map(([value, label]) => `<button type="button" data-timer="${value}" class="${String(state.timer.minutes) === value ? "selected" : ""}">${label}</button>`).join("")}
              </div>
            </div>
          </div>

          <p id="home-error" class="form-error" hidden></p>

          <div class="launch-actions">
            ${resumable
              ? `<button type="button" class="main-action" data-action="continue">استئناف الاختبار <span aria-hidden="true">←</span></button>
                 <button type="button" class="secondary-action" data-action="new-attempt">بدء محاولة جديدة</button>`
              : `<button type="button" class="main-action" data-action="start">ابدأ الاختبار <span aria-hidden="true">←</span></button>`}
          </div>

          <div class="activity-preview" aria-label="تسلسل أنشطة المصدر">
            ${activities.map((activity, index) => `
              <div class="preview-row">
                <span class="preview-number numeric" dir="ltr">${western(index + 1)}</span>
                <div><div class="preview-title">${sourceTitleHtml(activity)}</div><span>Source PDF Page <bdi class="numeric" dir="ltr">${escapeHtml(activity.sourcePage)}</bdi></span></div>
              </div>
            `).join("")}
          </div>
        </section>
      </main>
    `;
  }

  function activityStatus(activity) {
    if (isActivityComplete(activity)) return "complete";
    if (activityAnswered(activity) > 0) return "partial";
    return "empty";
  }

  function navRail() {
    return `
      <aside class="exam-rail">
        <section class="progress-card">
          <div class="rail-label">Progress</div>
          <div class="progress-number"><bdi class="numeric" dir="ltr">${western(completion())}</bdi><span>%</span></div>
          <div class="progress-line"><i style="width:${completion()}%"></i></div>
          <div class="progress-summary"><span>Answered</span><bdi class="numeric" dir="ltr">${western(answeredCount())} / ${western(allComponents().length)}</bdi></div>
          ${state.timer.endAt ? `<div class="timer-box"><span>Time</span><bdi class="numeric" dir="ltr">${timeText(remainingSeconds())}</bdi></div>` : ""}
        </section>
        <section class="rail-nav">
          <div class="rail-title"><span>Activities</span><bdi class="numeric" dir="ltr">${western(activities.length)}</bdi></div>
          <div class="activity-switches">
            ${activities.map((activity, index) => `<button type="button" class="activity-switch ${index === state.current ? "active" : ""} ${activityStatus(activity)}" data-action="go" data-index="${index}"><span class="numeric" dir="ltr">${western(index + 1)}</span><small>${sourceTitleHtml(activity)}</small></button>`).join("")}
          </div>
        </section>
        <button type="button" class="rail-review" data-action="review">مراجعة الإجابات</button>
      </aside>
    `;
  }

  function itemChecked(item) {
    return Boolean(state.checked[item.inputs[0]?.id]);
  }

  function itemCorrect(item) {
    return item.inputs.every(isCorrect);
  }

  function textInput(input) {
    const checked = Boolean(state.checked[input.id]);
    const stateClass = checked ? (isCorrect(input) ? "correct" : "wrong") : "";
    return `
      <div class="written-answer ${stateClass}">
        <input class="english answer-input written-input" dir="ltr" data-answer-id="${escapeHtml(input.id)}" value="${escapeHtml(state.answers[input.id] || "")}" aria-label="Answer" ${state.submitted ? "disabled" : ""}>
        ${checked && !isCorrect(input) ? `<div class="source-answer-reveal" dir="ltr"><span>Correct answer</span><bdi>${escapeHtml(input.answer)}</bdi></div>` : ""}
      </div>
    `;
  }

  function choiceButtons(item, component, inline) {
    const checked = Boolean(state.checked[component.id]);
    const selected = state.answers[component.id] || "";
    const label = inline ? "inline-choice" : "block-choice";
    return `
      <span class="choice-group ${inline ? "choice-group-inline" : "choice-group-block"}" dir="ltr">
        ${inline ? "(" : ""}
        ${item.options.map((option, index) => {
          const optionId = typeof option === "string" ? option : option.id;
          const optionText = typeof option === "string" ? option : option.text;
          const active = selected === optionId;
          const correctOption = component.answer === optionId;
          const verdict = checked ? (correctOption ? " is-correct" : active ? " is-wrong" : "") : "";
          return `<button type="button" class="${label}${active ? " is-selected" : ""}${verdict}" data-action="choose" data-answer-id="${escapeHtml(component.id)}" data-choice="${escapeHtml(optionId)}" ${state.submitted ? "disabled" : ""}>${!inline && typeof option !== "string" ? `<span class="choice-letter">${escapeHtml(option.id)}.</span>` : ""}<span>${escapeHtml(optionText)}</span></button>${inline && index < item.options.length - 1 ? `<span class="choice-divider"> / </span>` : ""}`;
        }).join("")}
        ${inline ? ")" : ""}
      </span>
    `;
  }

  function writtenItem(item) {
    const checked = itemChecked(item);
    return `
      <article class="source-item written-source-item ${checked ? "checked" : ""}">
        <div class="item-number numeric" dir="ltr">${western(item.number)}</div>
        <div class="sentence-content">
          <div class="source-prompt">${escapeHtml(item.prompt)}</div>
          ${textInput(item.inputs[0])}
        </div>
      </article>
    `;
  }

  function blockChoiceItem(item) {
    const component = item.inputs[0];
    const checked = itemChecked(item);
    return `
      <article class="source-item choice-source-item ${checked ? "checked" : ""}">
        <div class="item-number numeric" dir="ltr">${western(item.number)}</div>
        <div class="sentence-content">
          <div class="source-prompt">${escapeHtml(item.prompt)}</div>
          ${choiceButtons(item, component, false)}
        </div>
      </article>
    `;
  }

  function inlineChoiceItem(item) {
    const component = item.inputs[0];
    const checked = itemChecked(item);
    return `
      <article class="source-item inline-source-item ${checked ? "checked" : ""}">
        <div class="item-number numeric" dir="ltr">${western(item.number)}</div>
        <div class="sentence-content inline-sentence">${escapeHtml(item.before)}${choiceButtons(item, component, true)}${escapeHtml(item.after)}</div>
      </article>
    `;
  }

  function activityFeedback(activity) {
    const isChecked = Boolean(state.checked[activity.id]);
    if (!isChecked) return "";
    const correctCount = activity.components.filter(isCorrect).length;
    return `<div class="activity-feedback ${correctCount === activity.components.length ? "all-correct" : "has-errors"}">
      <span>${correctCount === activity.components.length ? "Correct" : "Check the highlighted answers."}</span>
      <bdi class="numeric" dir="ltr">${western(correctCount)} / ${western(activity.components.length)}</bdi>
    </div>`;
  }

  function renderActivityItems(activity) {
    if (activity.type === "written") return activity.items.map(writtenItem).join("");
    if (activity.type === "choices") return activity.items.map(blockChoiceItem).join("");
    return activity.items.map(inlineChoiceItem).join("");
  }

  function renderActivity(activity) {
    return `
      <section class="activity-surface">
        <div class="activity-hero">
          <div class="activity-source">
            <span class="source-label">Source</span>
            <div class="source-name">${sourceTitleHtml(activity)}</div>
          </div>
          <div class="page-meta"><span>Page</span><bdi class="numeric" dir="ltr">${escapeHtml(activity.sourcePage)}</bdi></div>
        </div>

        ${activity.sourceInstruction ? `<div class="instruction-ribbon english" dir="ltr">${escapeHtml(activity.sourceInstruction)}</div>` : ""}

        ${activity.sourceImage ? `<div class="source-image-wrap"><img src="${escapeHtml(activity.sourceImage)}" alt="Source illustration" class="source-image"></div>` : ""}

        <div class="activity-list english ${activity.type === "choices" ? "block-activity-list" : ""}" dir="ltr">
          ${renderActivityItems(activity)}
        </div>

        <div class="activity-footer">
          ${activityFeedback(activity)}
          <button type="button" class="check-button" data-action="check-activity">تحقق من الإجابة</button>
        </div>
      </section>
    `;
  }

  function renderExam() {
    const activity = currentActivity();
    if (!activity) return renderHome();
    state.view = "exam";
    saveState();

    app.innerHTML = `
      ${topBar()}
      <main class="exam-layout">
        <section class="exam-main">
          <div class="exam-context">
            <div>${sourceBadge()}</div>
            <div class="exam-counter"><span>Activity</span><bdi class="numeric" dir="ltr">${western(state.current + 1)} / ${western(activities.length)}</bdi></div>
          </div>
          ${renderActivity(activity)}
          <div class="exam-navigation">
            <button type="button" class="back-button" data-action="previous" ${state.current === 0 ? "disabled" : ""}>السابق</button>
            <button type="button" class="next-button" data-action="next" ${state.current === activities.length - 1 ? "disabled" : ""}>التالي</button>
          </div>
        </section>
        ${navRail()}
      </main>
    `;
    startClock();
  }

  function renderReview() {
    state.view = "review";
    saveState();
    app.innerHTML = `
      ${topBar()}
      <main class="review-layout">
        <section class="review-surface">
          <div class="review-top">
            <div>
              <span class="eyebrow">Review</span>
              <h1>مراجعة الإجابات</h1>
            </div>
            <div class="review-count"><span>Completed</span><bdi class="numeric" dir="ltr">${western(answeredCount())} / ${western(allComponents().length)}</bdi></div>
          </div>
          <div class="review-items">
            ${activities.map((activity, index) => {
              const answered = activityAnswered(activity);
              const complete = isActivityComplete(activity);
              return `<article class="review-row">
                <div class="review-source"><span class="review-no numeric" dir="ltr">${western(index + 1)}</span><div><div class="review-label-source">${sourceTitleHtml(activity)}</div><small>Source PDF Page <bdi class="numeric" dir="ltr">${escapeHtml(activity.sourcePage)}</bdi></small></div></div>
                <div class="review-side"><span class="review-state ${complete ? "done" : answered ? "partial" : "open"}">${complete ? "Completed" : "Incomplete"}</span><button type="button" data-action="go" data-index="${index}">فتح</button></div>
              </article>`;
            }).join("")}
          </div>
          <div class="review-bottom">
            <p class="review-note ${allComplete() ? "ready" : ""}">${allComplete() ? "All required answers are complete." : "أكمل جميع الإجابات المطلوبة قبل تسليم الاختبار."}</p>
            <div><button type="button" class="back-button" data-action="back-to-exam">السابق</button><button type="button" class="submit-button" data-action="submit" ${allComplete() ? "" : "disabled"}>تسليم الاختبار</button></div>
          </div>
        </section>
      </main>
    `;
    startClock();
  }

  function answerText(component) {
    const info = componentInfo(component.id);
    if (!info) return state.answers[component.id] || "—";
    const value = state.answers[component.id];
    if (!value) return "—";
    if (info.item.options) {
      const match = info.item.options.find((option) => (typeof option === "string" ? option : option.id) === value);
      return typeof match === "string" ? match : match?.text || value;
    }
    return value;
  }

  function correctAnswerText(component) {
    const info = componentInfo(component.id);
    if (!info || !info.item.options) return component.answer;
    const match = info.item.options.find((option) => (typeof option === "string" ? option : option.id) === component.answer);
    return typeof match === "string" ? match : match?.text || component.answer;
  }

  function certificate(result, grade, status) {
    if (result.score < 50) return "";
    const date = new Date(state.submittedAt || Date.now());
    const codeSeed = `${state.student.name}|${state.student.school}|${result.score}|${state.submittedAt}`;
    let code = 0;
    for (let index = 0; index < codeSeed.length; index += 1) code = (code * 31 + codeSeed.charCodeAt(index)) >>> 0;
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const issueDate = `${String(date.getDate()).padStart(2, "0")} ${months[date.getMonth()]} ${date.getFullYear()}`;
    return `
      <section id="certificate" class="certificate">
        <div class="certificate-header"><div><p>جمهورية العراق</p><p>وزارة التربية</p><p>منصة مدرسي</p></div><span>Achievement</span></div>
        <div class="certificate-content">
          <span class="certificate-overline">Certificate of Learning</span>
          <h2>شهادة إنجاز تعليمية</h2>
          <p>تُمنح إلى</p>
          <h3>${escapeHtml(state.student.name || "—")}</h3>
          <div class="certificate-score"><span>Score</span><bdi class="numeric" dir="ltr">${western(result.score, 2)} / 100.00</bdi></div>
          <div class="certificate-data">
            <div><span>School Name</span><bdi>${escapeHtml(state.student.school || "—")}</bdi></div>
            <div><span>Grade Level</span><bdi>${escapeHtml(sourceMeta.gradeLevel || "")}</bdi></div>
            <div><span>Branch</span><bdi>${escapeHtml(state.student.branch)}</bdi></div>
            <div><span>Unit</span><bdi class="english" dir="ltr">${escapeHtml(sourceMeta.unit || "")}</bdi></div>
            <div><span>Lesson</span><bdi class="english" dir="ltr">${escapeHtml(sourceMeta.lesson || "")}</bdi></div>
            <div><span>Percentage</span><bdi class="numeric" dir="ltr">${western(result.percentage, 2)}%</bdi></div>
            <div><span>Grade</span><bdi class="english" dir="ltr">${grade}</bdi></div>
            <div><span>Status</span><bdi class="english" dir="ltr">${status}</bdi></div>
            <div><span>Issue Date</span><bdi class="english" dir="ltr">${issueDate}</bdi></div>
            <div><span>Verification Code</span><bdi class="numeric" dir="ltr">MD-${date.getFullYear()}-${code.toString(36).toUpperCase().slice(-5).padStart(5, "0")}</bdi></div>
          </div>
          <small>وثيقة تعليمية صادرة من منصة مدرسي وليست وثيقة حكومية رسمية.</small>
        </div>
      </section>
    `;
  }

  function renderResults() {
    clearClock();
    const result = scoreSummary();
    const grade = gradeFor(result.score);
    const status = result.score >= 50 ? "Pass" : "Fail";

    app.innerHTML = `
      ${topBar()}
      <main class="results-layout">
        <section class="results-hero">
          <div><span class="eyebrow">Results</span><h1>نتيجة الاختبار</h1><p>تم التصحيح بالاعتماد على الإجابات المعلّمة داخل المصدر.</p></div>
          <div class="score-ring"><span>Score</span><strong class="numeric" dir="ltr">${western(result.score, 2)}</strong><small class="numeric" dir="ltr">/ 100.00</small></div>
        </section>
        <section class="metric-row">
          <div><span>Score</span><bdi class="numeric" dir="ltr">${western(result.score, 2)} / ${western(result.maximum, 2)}</bdi></div>
          <div><span>Percentage</span><bdi class="numeric" dir="ltr">${western(result.percentage, 2)}%</bdi></div>
          <div><span>Grade</span><bdi class="english" dir="ltr">${grade}</bdi></div>
          <div><span>Status</span><bdi class="english" dir="ltr">${status}</bdi></div>
        </section>
        ${certificate(result, grade, status)}
        ${result.score >= 50 ? `<div class="certificate-actions no-print"><button type="button" class="secondary-action" data-action="print">طباعة الشهادة</button><button type="button" class="main-action" data-action="save-pdf">حفظ الشهادة PDF</button></div>` : ""}
        <section class="analysis-surface">
          <div class="analysis-heading"><div><span class="eyebrow">Source Activity Analysis</span><h2>تفصيل الإجابات</h2></div><bdi class="numeric" dir="ltr">${western(activities.length)} Activities</bdi></div>
          ${result.byActivity.map(({ activity, components }, activityIndex) => {
            const earned = Number(components.reduce((total, entry) => total + entry.earned, 0).toFixed(2));
            const maximum = Number(components.reduce((total, entry) => total + entry.component.maxMarks, 0).toFixed(2));
            return `<article class="analysis-activity"><header><div><bdi class="analysis-no numeric" dir="ltr">${western(activityIndex + 1)}</bdi><div class="analysis-source-title">${sourceTitleHtml(activity)}</div></div><span><bdi class="numeric" dir="ltr">${western(earned, 2)} / ${western(maximum, 2)}</bdi></span></header><div class="analysis-components">${components.map(({ component, correct, earned }) => `<div class="analysis-component ${correct ? "correct" : "wrong"}"><span>${correct ? "Correct" : "Incorrect"}</span><div><small>Your answer</small><bdi>${escapeHtml(answerText(component))}</bdi></div>${!correct ? `<div><small>Correct answer</small><bdi>${escapeHtml(correctAnswerText(component))}</bdi></div>` : ""}<strong class="numeric" dir="ltr">${western(earned, 2)} / ${western(component.maxMarks, 2)}</strong></div>`).join("")}</div></article>`;
          }).join("")}
        </section>
        <div class="results-bottom no-print"><button type="button" class="secondary-action" data-action="home">العودة إلى الرئيسية</button></div>
      </main>
    `;
  }

  function updateLiveProgress() {
    document.querySelectorAll(".progress-number bdi").forEach((node) => { node.textContent = western(completion()); });
    document.querySelectorAll(".progress-line i").forEach((node) => { node.style.width = `${completion()}%`; });
    document.querySelectorAll(".progress-summary bdi").forEach((node) => { node.textContent = `${western(answeredCount())} / ${western(allComponents().length)}`; });
    document.querySelectorAll(".activity-switch").forEach((node, index) => {
      node.classList.remove("complete", "partial", "empty");
      node.classList.add(activityStatus(activities[index]));
    });
  }

  function updateTimer() {
    const seconds = remainingSeconds();
    document.querySelectorAll(".timer-box bdi").forEach((node) => { node.textContent = timeText(seconds); });
    if (state.timer.endAt && seconds <= 0 && !state.submitted && !state.timer.expired) {
      state.timer.expired = true;
      saveState();
      submit(true);
    }
  }

  function startClock() {
    clearClock();
    updateTimer();
    if (!state.timer.endAt || state.submitted) return;
    clockHandle = window.setInterval(updateTimer, 1000);
  }

  function begin(newAttempt) {
    const name = document.getElementById("student-name")?.value.trim() || "";
    const school = document.getElementById("school-name")?.value.trim() || "";
    const error = document.getElementById("home-error");

    if (!name || !school) {
      if (error) {
        error.hidden = false;
        error.textContent = "يرجى كتابة اسم الطالب واسم المدرسة.";
      }
      return;
    }

    state.student.name = name;
    state.student.school = school;
    if (newAttempt) {
      state.answers = {};
      state.checked = {};
      state.current = 0;
      state.submitted = false;
      state.submittedAt = "";
    }
    state.started = true;
    state.submitted = false;
    state.timer.expired = false;
    state.timer.endAt = state.timer.minutes > 0 ? Date.now() + state.timer.minutes * 60 * 1000 : null;
    state.view = "exam";
    saveState();
    renderExam();
  }

  function resetChecked(componentId) {
    const info = componentInfo(componentId);
    if (!info) return;
    delete state.checked[componentId];
    delete state.checked[info.activity.id];
  }

  function checkCurrentActivity() {
    const activity = currentActivity();
    if (!activity || state.submitted) return;
    state.checked[activity.id] = true;
    activity.components.forEach((component) => { state.checked[component.id] = true; });
    saveState();
    renderExam();
  }

  function chooseAnswer(componentId, choice) {
    if (state.submitted) return;
    state.answers[componentId] = choice;
    resetChecked(componentId);
    saveState();
    renderExam();
  }

  function submit(force) {
    if (!force && !allComplete()) {
      renderReview();
      return;
    }
    state.submitted = true;
    state.submittedAt = new Date().toISOString();
    allComponents().forEach((component) => { state.checked[component.id] = true; });
    saveState();
    renderResults();
  }

  function handleClick(event) {
    const target = event.target.closest("[data-action], [data-branch], [data-timer]");
    if (!target) return;

    if (target.dataset.branch) {
      state.student.branch = target.dataset.branch;
      saveState();
      renderHome();
      return;
    }

    if (target.dataset.timer !== undefined) {
      state.timer.minutes = Number(target.dataset.timer);
      state.timer.endAt = null;
      state.timer.expired = false;
      saveState();
      renderHome();
      return;
    }

    const action = target.dataset.action;
    if (!action) return;

    if (action === "home") {
      renderHome();
      return;
    }
    if (action === "theme") {
      state.theme = state.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = state.theme;
      saveState();
      if (state.submitted) renderResults();
      else if (state.view === "review") renderReview();
      else if (state.view === "exam" && state.started) renderExam();
      else renderHome();
      return;
    }
    if (action === "start") {
      begin(false);
      return;
    }
    if (action === "new-attempt") {
      begin(true);
      return;
    }
    if (action === "continue") {
      state.view = "exam";
      saveState();
      renderExam();
      return;
    }
    if (action === "go") {
      state.current = Number(target.dataset.index);
      state.view = "exam";
      saveState();
      renderExam();
      return;
    }
    if (action === "previous") {
      state.current = Math.max(0, state.current - 1);
      saveState();
      renderExam();
      return;
    }
    if (action === "next") {
      state.current = Math.min(activities.length - 1, state.current + 1);
      saveState();
      renderExam();
      return;
    }
    if (action === "choose") {
      chooseAnswer(target.dataset.answerId, target.dataset.choice);
      return;
    }
    if (action === "check-activity") {
      checkCurrentActivity();
      return;
    }
    if (action === "review") {
      renderReview();
      return;
    }
    if (action === "back-to-exam") {
      state.view = "exam";
      saveState();
      renderExam();
      return;
    }
    if (action === "submit") {
      submit(false);
      return;
    }
    if (action === "print" || action === "save-pdf") {
      window.print();
    }
  }

  function handleInput(event) {
    const input = event.target.closest("[data-answer-id]");
    if (!input || state.submitted) return;
    state.answers[input.dataset.answerId] = input.value;
    resetChecked(input.dataset.answerId);
    saveState();
    updateLiveProgress();
  }

  function initialize() {
    document.documentElement.dataset.theme = state.theme;
    document.addEventListener("click", handleClick);
    document.addEventListener("input", handleInput);
    renderHome();
  }

  initialize();
}());
