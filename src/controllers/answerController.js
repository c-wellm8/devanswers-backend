// Imports
import * as answerService from "../services/answerService.js";

// 4-2 Answer Controller functions
// a) Get all answers for a question
export async function getAnswersByQuestionId(req, res) {
  const { questionId } = req.params;
  const answers = await answerService.getAnswersByQuestionIdService(questionId);
  res.status(200).json({
    success: true,
    message: "Answers retrieved successfully",
    data: answers,
  });
}

// b) Create a new answer
export async function createAnswer(req, res) {
  const { questionId } = req.params;
  const { answerText } = req.body;
  const author = req.user.id;
  const answer = await answerService.createAnswerService(questionId, answerText, author);
  res.status(201).json({
    success: true,
    message: "Answer created successfully",
    data: answer,
  });
}

// c) Update an answer
export async function updateAnswer(req, res) {
  const { answerId } = req.params;
  const { answerText } = req.body;
  const answer = await answerService.updateAnswerService(answerId, answerText, req.user);
  res.status(200).json({
    success: true,
    message: "Answer updated successfully",
    data: answer,
  });
}

// d) Delete an answer
export async function deleteAnswer(req, res) {
  const { answerId } = req.params;
  await answerService.deleteAnswerService(answerId, req.user);
  res.status(200).json({
    success: true,
    message: "Answer deleted successfully",
  });
}

// e) Upvote an answer
export async function upvoteAnswer(req, res) {
  const { answerId } = req.params;
  const userId = req.user.id;
  const answer = await answerService.upvoteAnswerService(answerId, userId);
  res.status(200).json({
    success: true,
    message: "Answer upvoted successfully",
    data: answer,
  });
}

// e-continued) Downvote an answer
export async function downvoteAnswer(req, res) {
  const { answerId } = req.params;
  const userId = req.user.id;
  const answer = await answerService.downvoteAnswerService(answerId, userId);
  res.status(200).json({
    success: true,
    message: "Answer downvoted successfully",
    data: answer,
  });
}