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

const form = document.querySelector("#lab-form");
const initialDocument = document.querySelector("#initial-doc");
const allowSearch = document.querySelector("#allow-search");
const maxSearches = document.querySelector("#max-searches");
const resultTitle = document.querySelector("#result-title");
const resultAnswer = document.querySelector("#result-answer");
const resultTrace = document.querySelector("#result-trace");

function updateSearchControl() {
  maxSearches.disabled = allowSearch.value !== "yes";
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

allowSearch.addEventListener("change", updateSearchControl);
updateSearchControl();
