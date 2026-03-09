import test from 'node:test';
import assert from 'node:assert/strict';
import prisma from '../src/lib/prisma.js';
import { completeOnboarding } from '../src/controllers/authController.js';

const createResponseMock = () => {
  let statusCode = 200;
  let payload = null;
  return {
    status(code) {
      statusCode = code;
      return this;
    },
    json(data) {
      payload = data;
      return this;
    },
    get statusCode() {
      return statusCode;
    },
    get payload() {
      return payload;
    }
  };
};

test('completeOnboarding accepte monthlyIncome a 0', async () => {
  const originalUserUpdate = prisma.user.update;
  const originalBudgetUpsert = prisma.budget.upsert;
  const originalTransaction = prisma.$transaction;

  prisma.user.update = async () => ({
    id: 'u1',
    email: 'u1@example.com',
    firstName: 'Test',
    lastName: 'User',
    onboardingCompleted: true,
    professionalStatus: 'salarie',
    activityType: null,
    monthlyIncome: 0,
    savingsGoalMonthly: 100,
    savingsGoalType: 'security'
  });
  prisma.budget.upsert = async () => ({ id: 'b1' });
  prisma.$transaction = async (callback) => callback({
    user: { update: prisma.user.update },
    budget: { upsert: prisma.budget.upsert },
  });

  const req = {
    userId: 'u1',
    body: {
      professionalStatus: 'salarie',
      monthlyIncome: 0,
      savingsGoalMonthly: 100,
      savingsGoalType: 'security',
      fixedExpenses: []
    }
  };
  const res = createResponseMock();

  try {
    await completeOnboarding(req, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.payload?.success, true);
    assert.equal(res.payload?.data?.user?.monthlyIncome, 0);
  } finally {
    prisma.user.update = originalUserUpdate;
    prisma.budget.upsert = originalBudgetUpsert;
    prisma.$transaction = originalTransaction;
  }
});

test('completeOnboarding rejette monthlyIncome absent', async () => {
  const req = {
    userId: 'u1',
    body: {
      professionalStatus: 'salarie',
      savingsGoalMonthly: 100
    }
  };
  const res = createResponseMock();

  await completeOnboarding(req, res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.payload?.success, false);
});
