// Integration tests for the Questions API endpoints
// Tests for Step 6 of the problem statement: covering all /questions endpoints
// Integration tests send real HTTP requests and check the full response

// Imports
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import supertest from "supertest";
import app from "../../src/app.js";
import Question from "../../src/models/Question.js";
import User from "../../src/models/User.js";
import jwt from "jsonwebtoken";

// Use the in-memory MongoDB setup from setup.js
import "../setup.js";

// Setup: create a test user and auth token before running tests
// We need a token to test protected routes that require authentication
let authToken;
let testQuestionId;

beforeAll(async () => {
  // Step 1: Create a test user in the in-memory database
  const testUser = await User.create({
    name: "Test User",
    email: "test@test.com",
    password: "password123",
  });

  // Step 2: Generate a JWT token for that user
  // This simulates what happens when a user logs in
  authToken = jwt.sign(
    { id: testUser._id },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  // Step 3: Create a test question to use in our tests
  const testQuestion = await Question.create({
    title: "Test Question",
    description: "Test Description",
    tags: [],
    author: testUser._id,
  });

  testQuestionId = testQuestion._id;
});

// Test 6a: GET /questions - Get all questions (public route, no auth required)
describe("GET /api/questions", () => {
  // Success case: should return all questions
  it("should return all questions with status 200", async () => {
    const response = await supertest(app)
      .get("/api/questions")
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Questions retrieved successfully");
    expect(response.body.data).toBeDefined();
  });

  // Success case: should return questions as an array
  it("should return questions as an array", async () => {
    const response = await supertest(app)
      .get("/api/questions")
      .expect(200);

    expect(Array.isArray(response.body.data)).toBe(true);
  });

  // Success case: should include answerCount on each question
  it("should include answerCount on each question", async () => {
    const response = await supertest(app)
      .get("/api/questions")
      .expect(200);

    expect(response.body.data[0]).toHaveProperty("answerCount");
  });
});

// Test 6b: GET /questions/:id - Get a single question by ID (public route)
describe("GET /api/questions/:id", () => {
  // Success case: should return a single question by ID
  it("should return a question by ID with status 200", async () => {
    const response = await supertest(app)
      .get(`/api/questions/${testQuestionId}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.data).toBeDefined();
    expect(response.body.data._id).toBe(testQuestionId.toString());
  });

  // Success case: should include answers array on the question
  it("should include answers array on the question", async () => {
    const response = await supertest(app)
      .get(`/api/questions/${testQuestionId}`)
      .expect(200);

    expect(response.body.data).toHaveProperty("answers");
    expect(Array.isArray(response.body.data.answers)).toBe(true);
  });

  // Error case: should return 404 for a non-existent question ID
  it("should return 404 for a non-existent question", async () => {
    const response = await supertest(app)
      .get("/api/questions/000000000000000000000000")
      .expect(404);

    expect(response.body.success).toBe(false);
  });
});

// Test 6c: POST /questions - Create a question (protected route, auth required)
describe("POST /api/questions", () => {
  // Success case: should create a new question when authenticated
  it("should create a question with status 200 when authenticated", async () => {
    const response = await supertest(app)
      .post("/api/questions")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        title: "New Test Question",
        description: "New Test Description",
        tags: "javascript,nodejs",
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Question created successfully");
    expect(response.body.data).toBeDefined();
  });

  // Error case: should return 401 when no auth token is provided
  it("should return 401 when no auth token is provided", async () => {
    const response = await supertest(app)
      .post("/api/questions")
      .send({
        title: "New Test Question",
        description: "New Test Description",
        tags: "javascript,nodejs",
      })
      .expect(401);

    expect(response.body.success).toBe(false);
  });

  // Error case: should return 401 when invalid auth token is provided
  it("should return 401 when invalid auth token is provided", async () => {
    const response = await supertest(app)
      .post("/api/questions")
      .set("Authorization", "Bearer invalidtoken")
      .send({
        title: "New Test Question",
        description: "New Test Description",
        tags: "javascript,nodejs",
      })
      .expect(401);

    expect(response.body.success).toBe(false);
  });
});

// Test 6d: PUT /questions/:id - Update a question (protected route, auth required)
describe("PUT /api/questions/:id", () => {
  // Success case: should update a question when authenticated as the owner
  it("should update a question with status 200 when authenticated", async () => {
    const response = await supertest(app)
      .put(`/api/questions/${testQuestionId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        title: "Updated Test Question",
        description: "Updated Test Description",
        tags: "javascript",
      })
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Question updated successfully");
  });

  // Error case: should return 401 when no auth token is provided
  it("should return 401 when no auth token is provided", async () => {
    const response = await supertest(app)
      .put(`/api/questions/${testQuestionId}`)
      .send({
        title: "Updated Test Question",
        description: "Updated Test Description",
        tags: "javascript",
      })
      .expect(401);

    expect(response.body.success).toBe(false);
  });

  // Error case: should return 404 for a non-existent question
  it("should return 404 for a non-existent question", async () => {
    const response = await supertest(app)
      .put("/api/questions/000000000000000000000000")
      .set("Authorization", `Bearer ${authToken}`)
      .send({
        title: "Updated Test Question",
        description: "Updated Test Description",
        tags: "javascript",
      })
      .expect(404);

    expect(response.body.success).toBe(false);
  });
});

// Test 6e: DELETE /questions/:id - Delete a question (protected route, auth required)
describe("DELETE /api/questions/:id", () => {
  // Error case: should return 401 when no auth token is provided
  it("should return 401 when no auth token is provided", async () => {
    const response = await supertest(app)
      .delete(`/api/questions/${testQuestionId}`)
      .expect(401);

    expect(response.body.success).toBe(false);
  });

  // Error case: should return 404 for a non-existent question
  it("should return 404 for a non-existent question", async () => {
    const response = await supertest(app)
      .delete("/api/questions/000000000000000000000000")
      .set("Authorization", `Bearer ${authToken}`)
      .expect(404);

    expect(response.body.success).toBe(false);
  });

  // Success case: should delete a question when authenticated as the owner
  // Note: this test runs last since it deletes the test question
  it("should delete a question with status 200 when authenticated", async () => {
    const response = await supertest(app)
      .delete(`/api/questions/${testQuestionId}`)
      .set("Authorization", `Bearer ${authToken}`)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.message).toBe("Question deleted successfully");
  });
});