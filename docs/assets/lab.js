"use strict";

const rules = {
  general: {
    title: "就業規則 総則",
    text: "この規則は全社員に適用する。",
  },
  leave: {
    title: "特別休暇規程 第3条",
    text: "試用期間中の社員も、所属長の承認を得て特別休暇を取得できる。",
  },
};

const steps = [...document.querySelectorAll(".lab-step")];
const stepLinks = [...document.querySelectorAll(".lab-toc a")];
const progress = document.querySelector("#lab-progress");
const pager = document.querySelector("#lab-pager");
const previous = document.querySelector("#lab-previous");
const next = document.querySelector("#lab-next");
const workbench = document.querySelector("#lab-workbench");
const options = document.querySelector("#lab-options");
const conditions = document.querySelector("#lab-conditions");
const form = document.querySelector("#lab-form");
const initialDocument = document.querySelector("#initial-doc");
const allowSearch = document.querySelector("#allow-search");
const maxSearches = document.querySelector("#max-searches");
const resultTitle = document.querySelector("#result-title");
const resultAnswer = document.querySelector("#result-answer");
const resultTrace = document.querySelector("#result-trace");

function updateConditions() {
  const searchAllowed = allowSearch.value === "yes";
  maxSearches.disabled = !searchAllowed;

  const searchLabel = searchAllowed
    ? `検索は${maxSearches.selectedOptions[0].textContent}まで`
    : "検索は許可しない";
  conditions.textContent = `最初に渡す規程は「${initialDocument.selectedOptions[0].textContent}」、${searchLabel}。`;

  resultTitle.textContent = "実行結果";
  resultAnswer.textContent = "実行すると、回答または保留の理由が表示されます。";
  resultTrace.replaceChildren();
  resultTrace.hidden = true;
}

function updatePagerLink(link, step) {
  link.hidden = !step;
  if (step) link.hash = step.id;
}

function showStep(step) {
  const index = steps.indexOf(step);
  steps.forEach((entry, position) => {
    const active = entry === step;
    entry.hidden = !active;
    if (active) stepLinks[position].setAttribute("aria-current", "step");
    else stepLinks[position].removeAttribute("aria-current");
  });

  progress.textContent = `手順 ${index + 1} / ${steps.length}`;
  progress.hidden = false;
  updatePagerLink(previous, steps[index - 1]);
  updatePagerLink(next, steps[index + 1]);
  pager.hidden = false;

  const searchLimit = Number(step.dataset.searches);
  workbench.hidden = !step.hasAttribute("data-searches");
  if (!workbench.hidden) {
    initialDocument.value = step.dataset.document;
    allowSearch.value = searchLimit > 0 ? "yes" : "no";
    maxSearches.value = String(searchLimit || 1);
    options.open = false;
    updateConditions();
  }
}

function stepFromHash() {
  return steps.find((step) => window.location.hash === `#${step.id}`);
}

function simulate(initialKey, searchLimit) {
  const searchResults = ["general", "leave"];
  let documentKey = initialKey;
  const trace = [
    documentKey === "none"
      ? "初期文書はありません。"
      : `初期文書として「${rules[documentKey].title}」を受け取りました。`,
  ];

  for (let searches = 0; ; searches += 1) {
    if (documentKey === "leave") {
      trace.push("試用期間中の特別休暇を扱う条文が見つかりました。");
      return {
        title: "回答と出典",
        answer: `はい。所属長の承認を得れば取得できます。出典は「${rules.leave.title}」です。`,
        trace,
      };
    }

    if (documentKey === "general") {
      trace.push(`総則「${rules.general.text}」には取得条件の記載がありません。`);
    }

    if (searches >= searchLimit) {
      trace.push(searchLimit === 0 ? "検索ツールは許可されていません。" : "検索の上限に達しました。");
      return {
        title: "回答を保留",
        answer: "この資料からは判断できません。総務窓口にお問い合わせください。",
        trace,
      };
    }

    documentKey = searchResults[searches];
    trace.push(`検索 ${searches + 1} 回目で「${rules[documentKey].title}」を取得しました。`);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const searchLimit = maxSearches.disabled ? 0 : Number(maxSearches.value);
  const result = simulate(initialDocument.value, searchLimit);
  const traceItems = result.trace.map((step) => {
    const item = document.createElement("li");
    item.textContent = step;
    return item;
  });

  resultTitle.textContent = result.title;
  resultAnswer.textContent = result.answer;
  resultTrace.replaceChildren(...traceItems);
  resultTrace.hidden = false;
});

form.addEventListener("change", updateConditions);

window.addEventListener("hashchange", () => {
  const step = stepFromHash();
  if (!step) return;

  showStep(step);
  step.querySelector("h2").focus({ preventScroll: true });
  progress.scrollIntoView({ block: "start" });
});

showStep(stepFromHash() ?? steps[0]);
