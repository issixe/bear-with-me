import test from "node:test";
import assert from "node:assert/strict";
import { GetLeaderboardInteractor } from "../../src/application/use_cases/GetLeaderboard/GetLeaderboardInteractor.js";
import { GetLeaderboardOutputData } from "../../src/application/use_cases/GetLeaderboard/GetLeaderboardOutputData.js";
import { getWeekStartDateKey } from "../../src/enterprise/entities/User.js";

function createFakeDataAccess({ users = [], shouldThrow = false } = {}) {
    return {
        weekStart: null,
        async getTopUsers({ weekStart }) {
            this.weekStart = weekStart;
            if (shouldThrow) {
                throw new Error("DB connection failed");
            }
            return users;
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

test("current-week users are sorted and mapped to the leaderboard", async () => {
    const weekStart = getWeekStartDateKey();
    const dataAccess = createFakeDataAccess({
        users: [
            {
                userId: "low",
                username: "Low",
                totalPoints: 15,
                pointsWeekStart: weekStart,
            },
            {
                userId: "old-week",
                username: "Old",
                totalPoints: 1000,
                pointsWeekStart: "2000-01-03",
            },
            {
                userId: "high",
                username: "High",
                totalPoints: 40,
                pointsWeekStart: weekStart,
            },
            { userId: "fallback", pointsWeekStart: weekStart },
        ],
    });
    const presenter = createFakePresenter();
    const interactor = new GetLeaderboardInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute();

    assert.equal(dataAccess.weekStart, weekStart);
    assert.ok(presenter.successData instanceof GetLeaderboardOutputData);
    assert.deepEqual(presenter.successData.leaderboard, [
        ["high", "High", 40],
        ["low", "Low", 15],
        ["fallback", "Unknown User", 0],
    ]);
});

test("no current-week users prepares an empty leaderboard", async () => {
    const dataAccess = createFakeDataAccess({ users: [] });
    const presenter = createFakePresenter();
    const interactor = new GetLeaderboardInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute();

    assert.equal(presenter.failMessage, null);
    assert.deepEqual(presenter.successData.leaderboard, []);
});

test("dataAccess throws error, GetLeaderboardInteractor prepares fail view", async () => {
    const dataAccess = createFakeDataAccess({ shouldThrow: true });
    const presenter = createFakePresenter();
    const interactor = new GetLeaderboardInteractor({
        dataAccess,
        outputBoundary: presenter,
    });

    await interactor.execute();

    assert.equal(presenter.successData, null);
    assert.equal(presenter.failMessage, "DB connection failed");
});
