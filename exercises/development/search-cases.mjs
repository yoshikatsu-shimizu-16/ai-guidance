import assert from "node:assert/strict";
import test from "node:test";

export function registerDevelopmentCases(answerLeaveQuestion, { searchScenarios }) {
  test("第3条が見つかれば承認条件と出典を返す", async () => {
    const result = await answerLeaveQuestion({ search: searchScenarios.found });
    assert.equal(result.status, "answered");
    assert.match(result.answer, /所属長の承認/);
    assert.equal(result.source, "特別休暇規程 第3条");
  });

  test("規程がない場合は総務へ案内して保留する", async () => {
    const result = await answerLeaveQuestion({ search: searchScenarios.missing });
    assert.equal(result.status, "held");
    assert.match(result.answer, /総務窓口/);
    assert.equal(result.source, null);
  });

  test("検索が禁止されていれば検索せず保留する", async () => {
    const result = await answerLeaveQuestion({
      allowSearch: false,
      search: async () => { assert.fail("検索は禁止されている"); },
    });
    assert.equal(result.status, "held");
    assert.equal(result.source, null);
  });

  test("検索サービスが一時停止した場合は再試行を案内する", async () => {
    const result = await answerLeaveQuestion({ search: searchScenarios.outage });
    assert.equal(result.status, "unavailable");
    assert.match(result.answer, /時間をおいて再試行/);
    assert.equal(result.source, null);
  });

  test("一時停止以外の例外は元の内容を保持する", async () => {
    const unexpected = new RangeError("検索結果の形式が不正です。");
    await assert.rejects(
      () => answerLeaveQuestion({ search: async () => { throw unexpected; } }),
      (error) => error === unexpected,
    );
  });
}
