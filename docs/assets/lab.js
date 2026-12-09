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
const stepLinks = [...document.querySelectorAll(".lab-toc ol a")];
const progress = document.querySelector("#lab-progress");
const pager = document.querySelector("#lab-pager");
const previous = document.querySelector("#lab-previous");
const next = document.querySelector("#lab-next");
const workbench = document.querySelector("#lab-workbench");
const form = document.querySelector("#lab-form");
const initialDocument = document.querySelector("#initial-doc");
const allowSearch = document.querySelector("#allow-search");
const maxSearches = document.querySelector("#max-searches");
const corpus = document.querySelector("#search-corpus");
const resultTitle = document.querySelector("#result-title");
const resultAnswer = document.querySelector("#result-answer");
const resultPath = document.querySelector("#result-path");
const resultPathSection = document.querySelector("#result-path-section");
const resultTrace = document.querySelector("#result-trace");
const resultTraceSection = document.querySelector("#result-trace-section");
const saveRun = document.querySelector("#save-run");
const clearRun = document.querySelector("#clear-run");
const comparison = document.querySelector("#lab-comparison");
const comparisonColumns = document.querySelector("#comparison-columns");
const comparisonStatus = document.querySelector("#comparison-status");

let currentRun = null;
let baseline = null;

function updateConditions() {
  const searchDisabled = allowSearch.value !== "yes";
  maxSearches.disabled = searchDisabled;
  corpus.disabled = searchDisabled;

  currentRun = null;
  resultTitle.textContent = "実行結果";
  resultAnswer.textContent = "実行すると、回答とその経路が表示されます。";
  resultPath.replaceChildren();
  resultTrace.replaceChildren();
  resultPathSection.hidden = true;
  resultTraceSection.hidden = true;
  resultTrace.hidden = true;
  saveRun.hidden = true;
  renderComparison();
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
    corpus.value = "complete";
    updateConditions();
  }
}

function stepFromHash() {
  return steps.find((step) => window.location.hash === `#${step.id}`);
}

function simulate(initialKey, searchLimit, corpusKey) {
  const searchResults = corpusKey === "complete" ? ["general", "leave"] : ["general"];
  let documentKey = initialKey;
  const path = ["質問・初期文書", "条文を確認"];
  const trace = [
    documentKey === "none"
      ? "初期文書はありません。"
      : `初期文書として「${rules[documentKey].title}」を受け取りました。`,
  ];

  for (let searches = 0; ; searches += 1) {
    if (documentKey === "leave") {
      const reason = "試用期間中の特別休暇を扱う条文が見つかりました。";
      return {
        title: "回答と出典",
        answer: `はい。所属長の承認を得れば取得できます。出典は「${rules.leave.title}」です。`,
        searches, reason, path: [...path, "回答と出典を表示"], trace: [...trace, reason],
      };
    }

    if (documentKey === "general") {
      trace.push(`総則「${rules.general.text}」には取得条件の記載がありません。`);
    }

    if (searches >= searchLimit) {
      const reason = searchLimit === 0 ? "検索ツールは許可されていません。" : "検索の上限に達しました。";
      return {
        title: "回答を保留",
        answer: "この資料からは判断できません。総務窓口にお問い合わせください。",
        searches, reason, path: [...path, "回答を保留"], trace: [...trace, reason],
      };
    }

    documentKey = searchResults[searches];
    path.push(searches === 0 ? "規程を検索" : "規程を再検索", "条文を確認");
    const hit = documentKey ? `「${rules[documentKey].title}」を取得しました。` : "該当する条文は見つかりませんでした。";
    trace.push(`検索 ${searches + 1} 回目で${hit}`);
  }
}

function renderList(list, entries) {
  list.replaceChildren(...entries.map((entry) => {
    const item = document.createElement("li");
    item.textContent = entry;
    return item;
  }));
}

function comparisonCard(heading, run) {
  const card = document.createElement("div");
  const title = document.createElement("h4");
  title.textContent = heading;
  card.append(title);

  if (!run) {
    const hint = document.createElement("p");
    hint.textContent = "条件を選び、「模擬実行する」を押してください。";
    card.append(hint);
    return card;
  }

  const rows = document.createElement("dl");
  const values = {
    "最初に渡す規程": run.documentLabel,
    "規程検索ツール": run.searchLabel,
    "検索できる規程": run.corpusLabel,
    "実際の検索回数": `${run.result.searches}回`,
    "結果": run.result.title,
    "停止理由": run.result.reason,
  };

  for (const [label, value] of Object.entries(values)) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    rows.append(term, description);
  }
  card.append(rows);
  return card;
}

function renderComparison() {
  comparison.hidden = !baseline;
  saveRun.disabled = currentRun === baseline;
  saveRun.textContent = baseline && currentRun !== baseline ? "今回の結果を比較元にする" : "比較に残す";

  if (baseline) {
    comparisonColumns.replaceChildren(
      comparisonCard("比較元", baseline),
      comparisonCard("今回の実行", currentRun === baseline ? null : currentRun),
    );
  } else {
    comparisonColumns.replaceChildren();
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const searchLimit = maxSearches.disabled ? 0 : Number(maxSearches.value);
  const result = simulate(initialDocument.value, searchLimit, corpus.value);
  currentRun = {
    documentLabel: initialDocument.selectedOptions[0].textContent,
    searchLabel: searchLimit ? `許可（上限 ${searchLimit}回）` : "許可しない",
    corpusLabel: searchLimit ? corpus.selectedOptions[0].textContent : "検索なし",
    result,
  };

  resultTitle.textContent = result.title;
  resultAnswer.textContent = result.answer;
  renderList(resultPath, result.path);
  renderList(resultTrace, result.trace);
  resultPathSection.hidden = false;
  resultTraceSection.hidden = false;
  resultTrace.hidden = false;
  saveRun.hidden = false;
  comparisonStatus.textContent = "";
  renderComparison();
});

saveRun.addEventListener("click", () => {
  baseline = currentRun;
  renderComparison();
  comparisonStatus.textContent = "比較元に残しました。条件を選び、「模擬実行する」を押してください。";
});

clearRun.addEventListener("click", () => {
  baseline = null;
  comparisonStatus.textContent = "";
  renderComparison();
  (currentRun ? saveRun : form.querySelector("button")).focus();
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

const promptTemplate = document.querySelector("#prompt-template");
const promptCase = document.querySelector("#prompt-case");
const promptText = document.querySelector("#prompt-text");
const copyStatus = document.querySelector("#copy-status");

function loadPrompt() {
  const documentText = promptCase.value === "A" ? "" : `${rules.leave.title}。\n${rules.leave.text}`;
  const draft = promptTemplate.textContent.replace("［ここに規程を入れる。最初は空欄］", documentText);
  promptText.value = promptCase.value === "C"
    ? draft.replace("根拠がある場合は、出典の規程名と条番号を添えてください。\n", "")
    : draft;
  copyStatus.textContent = "";
}

promptCase.addEventListener("change", loadPrompt);
promptText.addEventListener("input", () => { copyStatus.textContent = ""; });

document.querySelector("#copy-prompt").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(promptText.value);
    copyStatus.textContent = "入力をコピーしました。";
  } catch {
    promptText.focus();
    promptText.select();
    copyStatus.textContent = "文章を選択しました。コピー操作で取り出してください。";
  }
});

loadPrompt();
document.querySelector("#prompt-editor").hidden = false;
promptTemplate.hidden = true;
document.querySelector("#prompt-fallback").hidden = true;
