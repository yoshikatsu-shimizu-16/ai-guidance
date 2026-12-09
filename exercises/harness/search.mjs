const rules = [
  { title: "就業規則 総則", coversTrialLeave: false },
  { title: "特別休暇規程 第3条", coversTrialLeave: true },
];

export function answerLeaveQuestion({ allowSearch = true } = {}) {
  const checked = [];

  if (allowSearch) {
    for (const rule of rules.slice(0, 1)) {
      checked.push(rule.title);
      if (rule.coversTrialLeave) {
        return {
          status: "answered",
          answer: "所属長の承認があれば、試用期間中も特別休暇を取得できます。",
          source: rule.title,
          checked,
        };
      }
    }
  }

  return { status: "held", answer: "総務窓口にお問い合わせください。", source: null, checked };
}
