import { registerDevelopmentCases } from "./search-cases.mjs";
import { answerLeaveQuestion } from "../app/search.mjs";
import * as service from "../app/search-service.mjs";

registerDevelopmentCases(answerLeaveQuestion, service);
