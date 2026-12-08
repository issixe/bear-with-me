import assert from "node:assert/strict";
import test from "node:test";
import { ListUsersInteractor } from "../../src/application/use_cases/ListUsers/ListUsersInteractor.js";
import { ListUsersOutputData } from "../../src/application/use_cases/ListUsers/ListUsersOutputData.js";

function createFakeDataAccess({ users = [], shouldThrow = false } = {}) {
    return {
        async findAll() {
            if (shouldThrow) {
                throw new Error("DB connection failed");
            }
            return users;
        },
    };
}

function createFakeResetStreak({ shouldThrow = false } = {}) {
    return {
        calls: 0,
        async execute() {
            this.calls++;
            if (shouldThrow) {
                throw new Error("Streak reset failed");
            }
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

test("users are listed after streaks are reset and mapped to output data", async () => {
    const dataAccess = createFakeDataAccess({
        users: [
            { userId: "user-1", username: "Alex", streak: 3, totalPoints: 100 },
            { userId: "user-2", username: "", streak: null },
        ],
    });
    const resetStreak = createFakeResetStreak();
    const presenter = createFakePresenter();
    const interactor = new ListUsersInteractor({
        dataAccess,
        resetStreak,
        outputBoundary: presenter,
    });

    await interactor.execute();

    assert.equal(resetStreak.calls, 1);
    assert.ok(presenter.successData instanceof ListUsersOutputData);
    assert.deepEqual(presenter.successData.users, [
        { userId: "user-1", username: "Alex", streak: 3 },
        { userId: "user-2", username: "Unknown User", streak: 0 },
    ]);
});

test("no users prepares a success view with an empty list", async () => {
    const dataAccess = createFakeDataAccess({ users: [] });
    const resetStreak = createFakeResetStreak();
    const presenter = createFakePresenter();
    const interactor = new ListUsersInteractor({
        dataAccess,
        resetStreak,
        outputBoundary: presenter,
    });

    await interactor.execute();

    assert.equal(presenter.failMessage, null);
    assert.deepEqual(presenter.successData.users, []);
});

test("resetStreak throws error, ListUsersInteractor prepares fail view", async () => {
    const dataAccess = createFakeDataAccess();
    const resetStreak = createFakeResetStreak({ shouldThrow: true });
    const presenter = createFakePresenter();
    const interactor = new ListUsersInteractor({
        dataAccess,
        resetStreak,
        outputBoundary: presenter,
    });

    await interactor.execute();

    assert.equal(presenter.successData, null);
    assert.equal(presenter.failMessage, "Streak reset failed");
});

test("dataAccess throws error, ListUsersInteractor prepares fail view", async () => {
    const dataAccess = createFakeDataAccess({ shouldThrow: true });
    const resetStreak = createFakeResetStreak();
    const presenter = createFakePresenter();
    const interactor = new ListUsersInteractor({
        dataAccess,
        resetStreak,
        outputBoundary: presenter,
    });

    await interactor.execute();

    assert.equal(resetStreak.calls, 1);
    assert.equal(presenter.successData, null);
    assert.equal(presenter.failMessage, "DB connection failed");
});
