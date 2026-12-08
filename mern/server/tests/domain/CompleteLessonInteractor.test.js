import test from "node:test";
import assert from "node:assert/strict";
import { CompleteLessonInteractor } from "../../src/application/use_cases/CompleteLesson/CompleteLessonInteractor.js";
import { CompleteLessonOutputData } from "../../src/application/use_cases/CompleteLesson/CompleteLessonOutputData.js";
import { User } from "../../src/enterprise/entities/User.js";

function createFakeDataAccess({
    session = {
        userId: "user-1",
        sessionId: "session-1",
        lessonId: "lesson-1",
        cScore: 60,
        completed: false,
    },
    user = new User({ userId: "user-1" }),
    failOnSessionLookup = false,
    failOnUserLookup = false,
    failOnSessionUpdate = false,
    failOnUserUpdate = false,
} = {}) {
    return {
        calls: [],
        savedSession: null,
        savedUser: null,
        async findSessionById(sessionId) {
            this.calls.push("findSessionById");
            if (failOnSessionLookup) throw new Error("session lookup failed");
            return session;
        },
        async findOrCreateUser(userId, username) {
            this.calls.push("findOrCreateUser");
            if (failOnUserLookup) throw new Error("user lookup failed");
            this.userId = userId;
            this.username = username;
            return user;
        },
        async updateSession(value) {
            this.calls.push("updateSession");
            if (failOnSessionUpdate) throw new Error("session write failed");
            this.savedSession = value;
        },
        async updateUser(value) {
            this.calls.push("updateUser");
            if (failOnUserUpdate) throw new Error("user write failed");
            this.savedUser = value;
        },
    };
}

function createFakePresenter() {
    return {
        outputData: null,
        present(outputData) {
            this.outputData = outputData;
            return outputData;
        },
    };
}

const input = (overrides = {}) => ({
    userId: "user-1",
    sessionId: "session-1",
    username: "Agent",
    sessionScore: 80,
    ...overrides,
});

test("valid completion updates the session and user and prepares output", async () => {
    const dataAccess = createFakeDataAccess();
    const presenter = createFakePresenter();
    const interactor = new CompleteLessonInteractor({ dataAccess, presenter });

    await interactor.execute(input());

    assert.ok(presenter.outputData instanceof CompleteLessonOutputData);
    assert.equal(presenter.outputData.userId, "user-1");
    assert.equal(presenter.outputData.sessionId, "session-1");
    assert.equal(presenter.outputData.sessionScore, 80);
    assert.equal(presenter.outputData.totalPoints, 80);
    assert.equal(dataAccess.savedSession.completed, true);
    assert.equal(dataAccess.savedSession.cScore, 80);
    assert.deepEqual(dataAccess.savedUser.completedLessonIds, ["lesson-1"]);
    assert.deepEqual(dataAccess.calls, [
        "findSessionById",
        "findOrCreateUser",
        "updateSession",
        "updateUser",
    ]);
});

test("missing user or session ID rejects before accessing data", async () => {
    const dataAccess = createFakeDataAccess();
    const interactor = new CompleteLessonInteractor({
        dataAccess,
        presenter: createFakePresenter(),
    });

    await assert.rejects(
        () => interactor.execute(input({ userId: "" })),
        /userId and sessionId are required/,
    );
    await assert.rejects(
        () => interactor.execute(input({ sessionId: "" })),
        /userId and sessionId are required/,
    );
    assert.deepEqual(dataAccess.calls, []);
});

test("invalid session score rejects before loading the session", async () => {
    const dataAccess = createFakeDataAccess();
    const interactor = new CompleteLessonInteractor({
        dataAccess,
        presenter: createFakePresenter(),
    });

    await assert.rejects(
        () => interactor.execute(input({ sessionScore: -1 })),
        /Session score must be a non-negative number/,
    );
    await assert.rejects(
        () => interactor.execute(input({ sessionScore: NaN })),
        /Session score must be a non-negative number/,
    );
    assert.deepEqual(dataAccess.calls, []);
});

test("missing session rejects without creating a user", async () => {
    const dataAccess = createFakeDataAccess({ session: null });
    const interactor = new CompleteLessonInteractor({
        dataAccess,
        presenter: createFakePresenter(),
    });

    await assert.rejects(
        () => interactor.execute(input()),
        /session not found/,
    );
    assert.deepEqual(dataAccess.calls, ["findSessionById"]);
});

test("a session belonging to another user is rejected", async () => {
    const dataAccess = createFakeDataAccess({
        session: {
            userId: "another-user",
            sessionId: "session-1",
            lessonId: "lesson-1",
        },
    });
    const interactor = new CompleteLessonInteractor({
        dataAccess,
        presenter: createFakePresenter(),
    });

    await assert.rejects(
        () => interactor.execute(input()),
        /session does not belong to this user/,
    );
    assert.deepEqual(dataAccess.calls, ["findSessionById"]);
});

test("missing user rejects without updating either record", async () => {
    const dataAccess = createFakeDataAccess({ user: null });
    const interactor = new CompleteLessonInteractor({
        dataAccess,
        presenter: createFakePresenter(),
    });

    await assert.rejects(() => interactor.execute(input()), /user not found/);
    assert.deepEqual(dataAccess.calls, [
        "findSessionById",
        "findOrCreateUser",
    ]);
});

test("session update failure propagates before updating the user", async () => {
    const dataAccess = createFakeDataAccess({ failOnSessionUpdate: true });
    const interactor = new CompleteLessonInteractor({
        dataAccess,
        presenter: createFakePresenter(),
    });

    await assert.rejects(
        () => interactor.execute(input()),
        /session write failed/,
    );
    assert.deepEqual(dataAccess.calls, [
        "findSessionById",
        "findOrCreateUser",
        "updateSession",
    ]);
});

test("user update failure propagates", async () => {
    const dataAccess = createFakeDataAccess({ failOnUserUpdate: true });
    const interactor = new CompleteLessonInteractor({
        dataAccess,
        presenter: createFakePresenter(),
    });

    await assert.rejects(
        () => interactor.execute(input()),
        /user write failed/,
    );
    assert.deepEqual(dataAccess.calls, [
        "findSessionById",
        "findOrCreateUser",
        "updateSession",
        "updateUser",
    ]);
});
