import { registerSearchCases } from "./search-cases.mjs";

const target = process.argv[2];

if (target !== "A" && target !== "B") {
  console.error("使い方: node verify.mjs A または node verify.mjs B");
  process.exitCode = 2;
} else {
  const { answerLeaveQuestion } = await import(`./${target}/search.mjs`);
  registerSearchCases(answerLeaveQuestion);
}
