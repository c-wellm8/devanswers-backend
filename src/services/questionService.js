//Imports: Every service file needs to import what it depends on
import Question from "../models/Question.js";
import Answer from "../models/Answer.js";
import { createAppError } from "../utils/createAppError.js";
import * as tagService from "./tagService.js";
import * as voteService from "./voteService.js";

//#2-1 In Question Service) Service functions: These functions contain the business logic for handling 
//a) Questions: They interact with the database and perform necessary operations.
export async function getAllQuestionsService() {
  const questions = await Question.find()
    .populate("author", "name")
    .populate("tags", "name");

  if (!questions || questions.length === 0) {
    throw createAppError("No questions found", 404);
  }

  const questionsWithAnswerCount = await Promise.all(
    questions.map(async (question) => {
      const answerCount = await Answer.countDocuments({ question: question._id });
      return { ...question.toObject(), answerCount };
    })
  );

  return questionsWithAnswerCount;
}

//b) Service function to get a question by its ID
export async function getQuestionByIdService(id) {
  const question = await Question.findByIdAndUpdate(
    id,
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate("author", "name")
    .populate("tags", "name");

  if (!question) {
    throw createAppError("Question not found", 404);
  }

  const answers = await Answer.find({ question: id })
    .populate("author", "name");

  return { ...question.toObject(), answers };
}

//c) Service function to create a new question
export async function createQuestionService(title, description, tags, author) {
  const tagIds = await Promise.all(
    tags.split(",").map(async (tagName) => {
      const tag = await tagService.findOrCreateTag(tagName.trim());
      return tag._id;
    })
  );

  const question = new Question({ title, description, tags: tagIds, author });
  await question.save();
  return question;
}

//d) Service function to update an existing question
export async function updateQuestionService(id, title, description, tags, loggedInUser) {
  const question = await Question.findById(id);

  if (!question) {
    throw createAppError("Question not found", 404);
  }

  if (question.author.toString() !== loggedInUser.id.toString() && !loggedInUser.isAdmin) {
    throw createAppError("Not authorized to update this question", 403);
  }

  const tagIds = await Promise.all(
    tags.split(",").map(async (tagName) => {
      const tag = await tagService.findOrCreateTag(tagName.trim());
      return tag._id;
    })
  );

  question.title = title;
  question.description = description;
  question.tags = tagIds;

  await question.save();
  return question;
}

//e) Service function to delete a question
export async function deleteQuestionService(id, loggedInUser) {
  const question = await Question.findById(id);

  if (!question) {
    throw createAppError("Question not found", 404);
  }

  if (question.author.toString() !== loggedInUser.id.toString() && !loggedInUser.isAdmin) {
    throw createAppError("Not authorized to delete this question", 403);
  }

  await Answer.deleteMany({ question: id });
  await question.deleteOne();
}

//f) Service function to vote on a question
export async function upvoteQuestionService(questionId, userId) {
  const question = await voteService.handleVote(Question, questionId, userId, "upvote");
  
  if (!question) {
    throw createAppError("Vote operation failed", 400);
  }
  
  return question;
}

export async function downvoteQuestionService(questionId, userId) {
  const question = await voteService.handleVote(Question, questionId, userId, "downvote");
  
  if (!question) {
    throw createAppError("Vote operation failed", 400);
  }
  
  return question;
}