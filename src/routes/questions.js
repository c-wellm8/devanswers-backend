//Imports
import express from "express";
import authenticate from "../middleware/authHandler.js";
import * as questionController from "../controllers/questionController.js";
import * as answerController from "../controllers/answerController.js";

const router = express.Router();

// 5-a) Question Routes: define endpoints and connect them to the controller functions
// a-1) Public routes
router.get("/", questionController.getAllQuestions);
router.get("/:id", questionController.getQuestionById);
router.get("/:questionId/answers", answerController.getAnswersByQuestionId);

// a-2) Protected routes (require authentication)
router.post("/", authenticate, questionController.createQuestion);
router.put("/:id", authenticate, questionController.updateQuestion);
router.delete("/:id", authenticate, questionController.deleteQuestion);
router.post("/:id/upvote", authenticate, questionController.upvoteQuestion);
router.post("/:id/downvote", authenticate, questionController.downvoteQuestion);
router.post("/:questionId/answers", authenticate, answerController.createAnswer);

export default router;
