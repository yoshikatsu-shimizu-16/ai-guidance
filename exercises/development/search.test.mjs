import { registerDevelopmentCases } from "./search-cases.mjs";
import { answerLeaveQuestion } from "./search.mjs";
import * as service from "./search-service.mjs";

registerDevelopmentCases(answerLeaveQuestion, service);
