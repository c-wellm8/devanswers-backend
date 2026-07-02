//Imports: Every service file needs to import what it depends on
import Answer from "../models/Answer.js";
import { createAppError } from "../utils/createAppError.js";
import * as voteService from "./voteService.js";

// 2-2 In Answer Service) Service functions: These functions contain the business logic for answers
// a) Service function to get all answers for a question
export async function getAnswersByQuestionIdService(questionId) {
  const answers = await Answer.find({ question: questionId })
    .populate("author", "name");

  if (!answers || answers.length === 0) {
    throw createAppError("No answers found", 404);
  }

  return answers;
}

// b) Service function to create a new answer
export async function createAnswerService(questionId, answerText, author) {
  const answer = new Answer({ question: questionId, answerText, author });
  await answer.save();
  
  const populatedAnswer = await answer.populate("author", "name");
  return populatedAnswer;
}

// c) Service function to update an existing answer
export async function updateAnswerService(answerId, answerText, loggedInUser) {
  const answer = await Answer.findById(answerId);

  if (!answer) {
    throw createAppError("Answer not found", 404);
  }

  if (answer.author.toString() !== loggedInUser._id.toString() && loggedInUser.role !== "admin") {
    throw createAppError("Not authorized to update this answer", 403);
  }

  answer.answerText = answerText;
  await answer.save();
  return answer;
}

// d) Service function to delete an answer
export async function deleteAnswerService(answerId, loggedInUser) {
  const answer = await Answer.findById(answerId);

  if (!answer) {
    throw createAppError("Answer not found", 404);
  }

  if (answer.author.toString() !== loggedInUser._id.toString() && loggedInUser.role !== "admin") {
    throw createAppError("Not authorized to delete this answer", 403);
  }

  await answer.deleteOne();
}

// e) Service functions to vote on an answer
export async function upvoteAnswerService(answerId, userId) {
  const answer = await voteService.handleVote(Answer, answerId, userId, "upvote");

  if (!answer) {
    throw createAppError("Vote operation failed", 400);
  }

  return answer;
}

export async function downvoteAnswerService(answerId, userId) {
  const answer = await voteService.handleVote(Answer, answerId, userId, "downvote");

  if (!answer) {
    throw createAppError("Vote operation failed", 400);
  }

  return answer;
}