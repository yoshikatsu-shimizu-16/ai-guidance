export async function answerLeaveQuestion({ search, allowSearch = true }) {
  if (!allowSearch) {
    return { status: "held", answer: "検索を利用できません。総務窓口にお問い合わせください。", source: null };
  }

  const article = await search();
  if (!article) {
    return { status: "held", answer: "根拠となる規程が見つかりません。総務窓口にお問い合わせください。", source: null };
  }

  return {
    status: "answered",
    answer: "所属長の承認があれば、試用期間中も特別休暇を取得できます。",
    source: article.title,
  };
}
