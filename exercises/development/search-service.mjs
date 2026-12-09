export class SearchUnavailableError extends Error {}

export const searchScenarios = {
  found: async () => ({ title: "特別休暇規程 第3条" }),
  missing: async () => null,
  outage: async () => { throw new SearchUnavailableError("規程検索サービスが一時停止しています。"); },
};
