import test from "node:test";
import assert from "node:assert/strict";
import { ResetStreakInteractor } from "../../src/application/use_cases/ResetStreak/ResetStreakInteractor.js";
import { ResetStreakInputData } from "../../src/application/use_cases/ResetStreak/ResetStreakInputData.js";
import { ResetStreakOutputData } from "../../src/application/use_cases/ResetStreak/ResetStreakOutputData.js";

function createFakeDataAccess({
    users = [],
    resetCount = null,
    failOnUserLookup = false,
    failOnReset = false,
} = {}) {
    return {
        userId: null,
        changes: null,
        async findUsersWithStreak(userId) {
            this.userId = userId;
            if (failOnUserLookup) {
                throw new Error("DB connection failed");
            }
            return users;
        },
        async resetStreaksIfUnchanged(changes) {
            this.changes = changes;
            if (failOnReset) {
                throw new Error("Streak reset failed");
            }
            return resetCount ?? changes.length;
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

test("stale streaks are reset and the persisted reset count is returned", async () => {
    const dataAccess = createFakeDataAccess({
        users: [
            { userId: "stale", streak: 4, lastActivity: "2026-11-24" },
            { userId: "yesterday", streak: 2, lastActivity: "2026-11-25" },
            { userId: "today", streak: 1, lastActivity: "2026-11-26" },
        ],
    });
    const presenter = createFakePresenter();
    const interactor = new ResetStreakInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute(
        new ResetStreakInputData({ date: new Date(2026, 10, 26, 12) }),
    );

    assert.ok(presenter.successData instanceof ResetStreakOutputData);
    assert.equal(presenter.successData.resetCount, 1);
    assert.deepEqual(dataAccess.changes, [
        {
            userId: "stale",
            expectedLastActivity: "2026-11-24",
            expectedStreak: 4,
        },
    ]);
});

test("user ID is forwarded and no update is made when no streak is stale", async () => {
    const dataAccess = createFakeDataAccess({
        users: [{ userId: "user-1", streak: 2, lastActivity: "2026-11-25" }],
    });
    const presenter = createFakePresenter();
    const interactor = new ResetStreakInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute(
        new ResetStreakInputData({
            userId: "user-1",
            date: new Date(2026, 10, 26, 12),
        }),
    );

    assert.equal(dataAccess.userId, "user-1");
    assert.equal(dataAccess.changes, null);
    assert.equal(presenter.successData.resetCount, 0);
});

test("conditional updates report the number of records actually reset", async () => {
    const dataAccess = createFakeDataAccess({
        users: [
            { userId: "user-1", streak: 2, lastActivity: "2026-11-24" },
            { userId: "user-2", streak: 3, lastActivity: "2026-11-23" },
        ],
        resetCount: 1,
    });
    const presenter = createFakePresenter();
    const interactor = new ResetStreakInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute(
        new ResetStreakInputData({ date: new Date(2026, 10, 26, 12) }),
    );

    assert.equal(dataAccess.changes.length, 2);
    assert.equal(presenter.successData.resetCount, 1);
});

test("data-access errors prepare the fail view", async () => {
    const dataAccess = createFakeDataAccess({ failOnUserLookup: true });
    const presenter = createFakePresenter();
    const interactor = new ResetStreakInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute(new ResetStreakInputData());

    assert.equal(presenter.successData, null);
    assert.equal(presenter.failMessage, "DB connection failed");
});

test("reset failure prepares the fail view", async () => {
    const dataAccess = createFakeDataAccess({
        users: [{ userId: "user-1", streak: 2, lastActivity: "2026-11-24" }],
        failOnReset: true,
    });
    const presenter = createFakePresenter();
    const interactor = new ResetStreakInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute(
        new ResetStreakInputData({ date: new Date(2026, 10, 26, 12) }),
    );

    assert.equal(presenter.successData, null);
    assert.equal(presenter.failMessage, "Streak reset failed");
});

test("invalid date prepares the fail view", async () => {
    const dataAccess = createFakeDataAccess({
        users: [{ userId: "user-1", streak: 2, lastActivity: "2026-11-24" }],
    });
    const presenter = createFakePresenter();
    const interactor = new ResetStreakInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute(
        new ResetStreakInputData({ date: new Date("invalid") }),
    );

    assert.equal(presenter.successData, null);
    assert.equal(
        presenter.failMessage,
        "Streak date must be a valid Date",
    );
});
