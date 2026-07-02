//Unit tests for the Question Servicefunctions. 
// Generate tests for all service functions, covering success cases and error cases.
// Unit tests test service functions in isolation

//Imports
import { describe, it, expect, vi, beforeEach } from "vitest";
import * as questionService from "../../../src/services/questionService.js";
import Question from "../../../src/models/Question.js";
import Answer from "../../../src/models/Answer.js";

// Mock the Question and Answer models so we don't hit a real database
vi.mock("../../../src/models/Question.js");
vi.mock("../../../src/models/Answer.js");
vi.mock("../../../src/services/tagService.js");
vi.mock("../../../src/services/voteService.js");

beforeEach(() => {
  vi.clearAllMocks();
});

// Unit Tests for questionService.js
// Tests for Step 2-1 of the problem statement: Question Service functions

describe("getAllQuestionsService", () => {
// Test 2-1a: getAllQuestionsService should return all questions with answer count
  it("should return all questions with answer count", async () => {
    // Step 1: Create fake question data to simulate what the database would return
    const mockQuestions = [
      { _id: "123", title: "Test Question", toObject: () => ({ _id: "123", title: "Test Question" }) }
    ];

    // Step 2: Tell the mock Question model to return our fake data
    // instead of actually hitting the database
    Question.find = vi.fn().mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockResolvedValue(mockQuestions)
      })
    });

    // Step 3: Tell the mock Answer model to return a fake answer count of 3
    Answer.countDocuments = vi.fn().mockResolvedValue(3);

    // Step 4: Call the actual service function
    const result = await questionService.getAllQuestionsService();

    // Step 5: Check the results are what we expect
    expect(result).toBeDefined();
    expect(result[0].answerCount).toBe(3);
  });

// Test 2-1a (error case): should throw 404 when no questions exist
  it("should throw 404 when no questions are found", async () => {
    // Simulate database returning empty array
    Question.find = vi.fn().mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockResolvedValue([])
      })
    });

    // Expect the service to throw a 404 error
    await expect(questionService.getAllQuestionsService())
      .rejects.toMatchObject({ statusCode: 404 });
  });

  // Test 2-1a (error case): should throw 404 when questions result is null
  it("should throw 404 when questions result is null", async () => {
    Question.find = vi.fn().mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockResolvedValue(null)
      })
    });

    await expect(questionService.getAllQuestionsService())
      .rejects.toMatchObject({ statusCode: 404 });
  });
});

describe("getQuestionByIdService", () => {
  // Test 2-1b (success case): should return a question by ID with answers
  it("should return a question by ID with answers", async () => {
    // Step 1: Create fake question data
    const mockQuestion = {
      _id: "123",
      title: "Test Question",
      toObject: () => ({ _id: "123", title: "Test Question" })
    };

    // Step 2: Mock findByIdAndUpdate to return our fake question
    Question.findByIdAndUpdate = vi.fn().mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockResolvedValue(mockQuestion)
      })
    });

    // Step 3: Mock Answer.find to return fake answers
    Answer.find = vi.fn().mockReturnValue({
      populate: vi.fn().mockResolvedValue([{ _id: "456", answerText: "Test Answer" }])
    });

    const result = await questionService.getQuestionByIdService("123");

    expect(result).toBeDefined();
    expect(result.answers).toBeDefined();
  });

  // Test 2-1b (error case): should throw 404 when question is not found
  it("should throw 404 when question is not found", async () => {
    Question.findByIdAndUpdate = vi.fn().mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockResolvedValue(null)
      })
    });

    await expect(questionService.getQuestionByIdService("999"))
      .rejects.toMatchObject({ statusCode: 404 });
  });

  // Test 2-1b (success case): should increment views when question is fetched
  it("should increment views when question is fetched", async () => {
    const mockQuestion = {
      _id: "123",
      views: 1,
      toObject: () => ({ _id: "123", views: 1 })
    };

    Question.findByIdAndUpdate = vi.fn().mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockResolvedValue(mockQuestion)
      })
    });

    Answer.find = vi.fn().mockReturnValue({
      populate: vi.fn().mockResolvedValue([])
    });

    await questionService.getQuestionByIdService("123");

    // Verify findByIdAndUpdate was called with $inc views
    expect(Question.findByIdAndUpdate).toHaveBeenCalledWith(
      "123",
      { $inc: { views: 1 } },
      { new: true }
    );
  });
});