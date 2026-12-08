import assert from "node:assert/strict";
import test from "node:test";
import { CompleteLessonInteractor } from "../../src/application/use_cases/CompleteLesson/CompleteLessonInteractor.js";
import { User } from "../../src/enterprise/entities/User.js";

test("recordLessonCompletion resets weekly points and advances a consecutive streak", () => {
    const user = new User({
        userId: "user-1",
        totalPoints: 100,
        pointsWeekStart: "2026-11-16",
        lessonScores: { "old-session": 100 },
        streak: 2,
        lastActivity: "2026-11-22",
    });

    user.recordLessonCompletion({
        sessionId: "session-1",
        lessonId: "lesson-1",
        sessionScore: 75,
        date: new Date(2026, 10, 23, 12),
    });

    assert.equal(user.totalPoints, 75);
    assert.deepEqual(user.lessonScores, { "session-1": 75 });
    assert.equal(user.pointsWeekStart, "2026-11-23");
    assert.equal(user.streak, 3);
    assert.equal(user.lastActivity, "2026-11-23");
});

test("recordLessonCompletion applies score differences without double-counting same-day streaks", () => {
    const user = new User({
        userId: "user-1",
        totalPoints: 70,
        pointsWeekStart: "2026-11-23",
        lessonScores: { "session-1": 70 },
        streak: 4,
        lastActivity: "2026-11-24",
    });
    const date = new Date(2026, 10, 24, 12);

    user.recordLessonCompletion({
        sessionId: "session-1",
        lessonId: "lesson-1",
        sessionScore: 85,
        date,
    });
    user.recordLessonCompletion({
        sessionId: "session-1",
        lessonId: "lesson-1",
        sessionScore: 85,
        date,
    });

    assert.equal(user.totalPoints, 85);
    assert.equal(user.streak, 4);
});

test("resetStreak resets stale streaks but keeps current and previous day streaks", () => {
    const today = new Date(2026, 10, 26, 12);
    const missedDay = new User({
        streak: 4,
        lastActivity: "2026-11-24",
    });
    const yesterday = new User({
        streak: 4,
        lastActivity: "2026-11-25",
    });

    assert.equal(missedDay.resetStreak(today), true);
    assert.equal(missedDay.streak, 0);
    assert.equal(yesterday.resetStreak(today), false);
    assert.equal(yesterday.streak, 4);
});

test("CompleteLessonInteractor delegates progress changes to User and persists both records", async () => {
    const user = new User({
        userId: "user-1",
        pointsWeekStart: "2026-11-23",
    });
    const session = {
        userId: "user-1",
        sessionId: "session-1",
        lessonId: "lesson-1",
        cScore: 80,
        completed: false,
    };
    const saved = [];
    const interactor = new CompleteLessonInteractor({
        dataAccess: {
            findSessionById: async () => session,
            findOrCreateUser: async () => user,
            updateSession: async (value) => saved.push(value),
            updateUser: async (value) => saved.push(value),
        },
        presenter: { present: async (output) => output },
    });

    const result = await interactor.execute({
        userId: "user-1",
        sessionId: "session-1",
        sessionScore: 80,
    });

    assert.equal(user.totalPoints, 80);
    assert.equal(session.completed, true);
    assert.equal(result.userId, "user-1");
    assert.equal(result.totalPoints, 80);
    assert.deepEqual(saved, [session, user]);
});

test("recordLessonCompletion rejects invalid scores and missing session IDs", () => {
    const user = new User();

    assert.throws(
        () =>
            user.recordLessonCompletion({
                sessionId: "session-1",
                lessonId: "lesson-1",
                sessionScore: NaN,
            }),
        RangeError,
    );
    assert.throws(
        () =>
            user.recordLessonCompletion({
                lessonId: "lesson-1",
                sessionScore: 10,
            }),
        /Session ID is required/,
    );
});

test("first completion starts a streak and repeated session scoring does not duplicate lessons", () => {
    const user = new User();
    const date = new Date(2026, 10, 23, 12);

    user.recordLessonCompletion({
        sessionId: "session-1",
        lessonId: "lesson-1",
        sessionScore: 20,
        date,
    });
    user.recordLessonCompletion({
        sessionId: "session-1",
        lessonId: "lesson-1",
        sessionScore: 35,
        date,
    });

    assert.equal(user.streak, 1);
    assert.equal(user.totalPoints, 35);
    assert.deepEqual(user.lessonScores, { "session-1": 35 });
    assert.deepEqual(user.completedLessonIds, ["lesson-1"]);
});

test("recordLessonCompletion advances a streak across a year boundary", () => {
    const user = new User({
        streak: 2,
        lastActivity: "2026-12-31",
    });

    user.recordLessonCompletion({
        sessionId: "session-1",
        lessonId: "lesson-1",
        sessionScore: 10,
        date: new Date(2027, 0, 1, 12),
    });

    assert.equal(user.streak, 3);
    assert.equal(user.lastActivity, "2027-01-01");
});

test("recordLessonCompletion rejects missing lesson IDs and invalid dates", () => {
    const user = new User();

    assert.throws(
        () =>
            user.recordLessonCompletion({
                sessionId: "session-1",
                sessionScore: 10,
            }),
        /Lesson ID is required/,
    );
    assert.throws(
        () =>
            user.recordLessonCompletion({
                sessionId: "session-1",
                lessonId: "lesson-1",
                sessionScore: 10,
                date: new Date("invalid"),
            }),
        /Completion date must be a valid Date/,
    );
});
