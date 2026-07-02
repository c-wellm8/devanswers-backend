//Imports service->questionService.js
import * as questionService from "../services/questionService.js";

// 4-1 Question Controller functions
// a) Get all questions
export async function getAllQuestions(req, res) {
  const questions = await questionService.getAllQuestionsService();
  res.status(200).json({
    success: true,
    message: "Questions retrieved successfully",
    data: questions,
  });
}

// b) Get a question by ID
export async function getQuestionById(req, res) {
  const { id } = req.params;
  const question = await questionService.getQuestionByIdService(id);
  res.status(200).json({
    success: true,
    message: "Question retrieved successfully",
    data: question,
  });
}

// c) Create a new question
export async function createQuestion(req, res) {
  const { title, description, tags } = req.body;
  const author = req.user.id;
  const question = await questionService.createQuestionService(title, description, tags, author);
  res.status(200).json({
    success: true,
    message: "Question created successfully",
    data: question,
  });
}

// d) Update a question
export async function updateQuestion(req, res) {
  const { id } = req.params;
  const { title, description, tags } = req.body;
  const question = await questionService.updateQuestionService(id, title, description, tags, req.user);
  res.status(200).json({
    success: true,
    message: "Question updated successfully",
    data: question,
  });
}

// e) Delete a question
export async function deleteQuestion(req, res) {
  const { id } = req.params;
  await questionService.deleteQuestionService(id, req.user);
  res.status(200).json({
    success: true,
    message: "Question deleted successfully",
  });
}

// f) Upvote a question
export async function upvoteQuestion(req, res) {
  const { id } = req.params;
  const userId = req.user.id;
  const question = await questionService.upvoteQuestionService(id, userId);
  res.status(200).json({
    success: true,
    message: "Question upvoted successfully",
    data: question,
  });
}

// f-continued) Downvote a question
export async function downvoteQuestion(req, res) {
  const { id } = req.params;
  const userId = req.user.id;
  const question = await questionService.downvoteQuestionService(id, userId);
  res.status(200).json({
    success: true,
    message: "Question downvoted successfully",
    data: question,
  });
}