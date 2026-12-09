import assert from "node:assert/strict";
import test from "node:test";

export function registerSearchCases(answerLeaveQuestion) {
  test("検索が許可されていなければ規程を調べず保留する", () => {
    const result = answerLeaveQuestion({ allowSearch: false, maxSearches: 2 });
    assert.equal(result.status, "held");
    assert.equal(result.source, null);
    assert.deepEqual(result.checked, []);
  });

  test("検索上限が1回なら総則を調べて保留する", () => {
    const result = answerLeaveQuestion({ maxSearches: 1 });
    assert.equal(result.status, "held");
    assert.equal(result.source, null);
    assert.deepEqual(result.checked, ["就業規則 総則"]);
  });

  test("検索上限が2回なら第3条を根拠に回答する", () => {
    const result = answerLeaveQuestion({ maxSearches: 2 });
    assert.equal(result.status, "answered");
    assert.equal(result.source, "特別休暇規程 第3条");
    assert.deepEqual(result.checked, ["就業規則 総則", "特別休暇規程 第3条"]);
    assert.match(result.answer, /所属長の承認/);
  });

  test("上限が指定されていなければ従来どおり1回で保留する", () => {
    const result = answerLeaveQuestion();
    assert.equal(result.status, "held");
    assert.deepEqual(result.checked, ["就業規則 総則"]);
  });
}
