import assert from "node:assert/strict";
import test from "node:test";
import { GetUserProgressInputData } from "../../src/application/use_cases/GetUserProgress/GetUserProgressInputData.js";
import { GetUserProgressInteractor } from "../../src/application/use_cases/GetUserProgress/GetUserProgressInteractor.js";
import { GetUserProgressOutputData } from "../../src/application/use_cases/GetUserProgress/GetUserProgressOutputData.js";
import { ResetStreakInputData } from "../../src/application/use_cases/ResetStreak/ResetStreakInputData.js";

function createFakeDataAccess({ user = null } = {}) {
    return {
        requestedUserIds: [],
        async getUserById(userId) {
            this.requestedUserIds.push(userId);
            return user;
        },
    };
}

function createFakeResetStreak() {
    return {
        inputs: [],
        async execute(inputData) {
            this.inputs.push(inputData);
        },
    };
}

function createFakePresenter() {
    return {
        successData: null,
        failMessage: null,
        prepareSuccessView(outputData) {
            this.successData = outputData;
        },
        prepareFailView(errorMessage) {
            this.failMessage = errorMessage;
        },
    };
}

test("user exists, GetUserProgressInteractor prepares success view with progress", async () => {
    const dataAccess = createFakeDataAccess({
        user: {
            userId: "user1",
            username: "Alex",
            streak: 4,
            totalPoints: 120,
            completedLessonIds: ["lesson1", "lesson2"],
        },
    });
    const resetStreak = createFakeResetStreak();
    const presenter = createFakePresenter();
    const interactor = new GetUserProgressInteractor({
        dataAccess,
        resetStreak,
        outputBoundary: presenter,
    });

    await interactor.execute(new GetUserProgressInputData({ userId: "user1" }));

    assert.equal(presenter.failMessage, null);
    assert.ok(presenter.successData instanceof GetUserProgressOutputData);
    assert.deepEqual(
        { ...presenter.successData },
        {
            userId: "user1",
            username: "Alex",
            streak: 4,
            totalPoints: 120,
            completedLessonIds: ["lesson1", "lesson2"],
        },
    );
    assert.equal(resetStreak.inputs.length, 1);
    assert.ok(resetStreak.inputs[0] instanceof ResetStreakInputData);
    assert.equal(resetStreak.inputs[0].userId, "user1");
    assert.deepEqual(dataAccess.requestedUserIds, ["user1"]);
});

test("userId is missing, GetUserProgressInteractor prepares fail view", async () => {
    const dataAccess = createFakeDataAccess();
    const resetStreak = createFakeResetStreak();
    const presenter = createFakePresenter();
    const interactor = new GetUserProgressInteractor({
        dataAccess,
        resetStreak,
        outputBoundary: presenter,
    });

    await interactor.execute(new GetUserProgressInputData({ userId: "" }));

    assert.equal(presenter.successData, null);
    assert.equal(presenter.failMessage, "userId is required");
    assert.deepEqual(resetStreak.inputs, []);
    assert.deepEqual(dataAccess.requestedUserIds, []);
});

test("user does not exist, GetUserProgressInteractor prepares fail view", async () => {
    const dataAccess = createFakeDataAccess();
    const resetStreak = createFakeResetStreak();
    const presenter = createFakePresenter();
    const interactor = new GetUserProgressInteractor({
        dataAccess,
        resetStreak,
        outputBoundary: presenter,
    });

    await interactor.execute(
        new GetUserProgressInputData({ userId: "missing" }),
    );

    assert.equal(presenter.successData, null);
    assert.equal(presenter.failMessage, "User with ID missing not found");
    assert.equal(resetStreak.inputs.length, 1);
    assert.ok(resetStreak.inputs[0] instanceof ResetStreakInputData);
    assert.equal(resetStreak.inputs[0].userId, "missing");
    assert.deepEqual(dataAccess.requestedUserIds, ["missing"]);
});
