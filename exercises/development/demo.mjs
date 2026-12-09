import { answerLeaveQuestion } from "./search.mjs";
import { searchScenarios } from "./search-service.mjs";

const scenario = process.argv[2];

if (!Object.hasOwn(searchScenarios, scenario)) {
  console.error("使い方: node demo.mjs found | missing | outage");
  process.exitCode = 2;
} else {
  try {
    const result = await answerLeaveQuestion({ search: searchScenarios[scenario] });
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("処理エラー:", error.message);
    process.exitCode = 1;
  }
}
