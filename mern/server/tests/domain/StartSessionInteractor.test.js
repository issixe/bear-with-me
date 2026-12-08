// Unit tests for the StartSession use case

import assert from "node:assert/strict";
import test from "node:test";
import { StartSessionDataAccess } from "../../src/application/use_cases/StartSession/StartSessionDataAccess.js";
import { StartSessionInputData } from "../../src/application/use_cases/StartSession/StartSessionInputData.js";
import { StartSessionInteractor } from "../../src/application/use_cases/StartSession/StartSessionInteractor.js";
import { StartSessionOutputData } from "../../src/application/use_cases/StartSession/StartSessionOutputData.js";
import { Lesson } from "../../src/enterprise/entities/Lesson.js";
import { Session } from "../../src/enterprise/entities/Session.js";
import { User } from "../../src/enterprise/entities/User.js";
import { validLessonInput } from "./LessonFixture.js";

// ---- fakes ----
// In-memory database
class FakeStartSessionDataAccess extends StartSessionDataAccess {
    constructor({
        users = [],
        lessons = [],
        modules = [],
        failOnSave = false,
    } = {}) {
        super();
        this.users = users;
        this.lessons = lessons;
        this.modules = modules;
        this.failOnSave = failOnSave;
        this.calls = []; // Which methods ran, in order
        this.savedSession = null; // What interactor tried to save
    }

    async getUserById(userId) {
        this.calls.push("getUserById");
        return this.users.find((user) => user.userId === userId) ?? null;
    }

    async getLessonById(lessonId) {
        this.calls.push("getLessonById");
        return (
            this.lessons.find((lesson) => lesson.lessonId === lessonId) ?? null
        );
    }

    async findModuleForLesson(lessonId) {
        this.calls.push("findModuleForLesson");
        return (
            this.modules.find((module) => module.lessons.includes(lessonId)) ??
            null
        );
    }

    async saveNewSession(session) {
        this.calls.push("saveNewSession");
        if (this.failOnSave) throw new Error("database down");
        this.savedSession = session;
        return "session-123"; // Real DAO returns Mongo's insertedId
    }
}

function createFakePresenter() {
    return {
        successData: null,
        failData: null,
        prepareSuccessView(outputData) {
            this.successData = outputData;
        },
        prepareFailView(message, code) {
            this.failData = { message, code };
        },
    };
}

// ---- test data ----
const testUser = () => new User({ userId: "dev-user", username: "Dev" });
const testLesson = () =>
    new Lesson({ ...validLessonInput(), moduleId: "custom_lessons" });
const testModule = () => ({
    moduleId: "custom_lessons",
    title: "Custom Lessons",
    lessons: ["late_delivery"],
});

// By default everything exists; pass overrides to change one thing
function setup(overrides = {}) {
    const dataAccess = new FakeStartSessionDataAccess({
        users: [testUser()],
        lessons: [testLesson()],
        modules: [testModule()],
        ...overrides,
    });
    const presenter = createFakePresenter();
    const interactor = new StartSessionInteractor({ dataAccess, presenter });
    return { dataAccess, presenter, interactor };
}

const input = (overrides = {}) =>
    new StartSessionInputData({
        userId: "dev-user",
        lessonId: "late_delivery",
        ...overrides,
    });

// ---- success ----
test("valid user and lesson: prepares opening stage", async () => {
    const { presenter, interactor } = setup();
    await interactor.execute(input());
    assert.equal(presenter.failData, null);
    assert.ok(presenter.successData instanceof StartSessionOutputData);
    assert.equal(presenter.successData.sessionId, "session-123");
    assert.equal(presenter.successData.title, "Handling a Late Delivery");
    assert.equal(presenter.successData.moduleTitle, "Custom Lessons");
    assert.equal(presenter.successData.stage, "opening");
    assert.equal(presenter.successData.stageCount, 3);
    assert.equal(presenter.successData.customerResponse, "Angry text");
});

test("options are sent without their scores", async () => {
    const { presenter, interactor } = setup();
    await interactor.execute(input());
    assert.deepEqual(presenter.successData.options[0], {
        answerId: "A",
        text: "Good answer",
    });
});

test("saves a new in-progress Session entity", async () => {
    const { dataAccess, interactor } = setup();
    await interactor.execute(input());
    assert.ok(dataAccess.savedSession instanceof Session);
    assert.equal(dataAccess.savedSession.userId, "dev-user");
    assert.equal(dataAccess.savedSession.status, "in_progress");
});

test("lesson with no module still starts, with null module fields", async () => {
    const { presenter, interactor } = setup({ modules: [] });
    await interactor.execute(input());
    assert.equal(presenter.successData.moduleId, null);
    assert.equal(presenter.successData.moduleTitle, null);
});

test("execute returns nothing (results go through the presenter)", async () => {
    const { interactor } = setup();
    assert.equal(await interactor.execute(input()), undefined);
});

// ---- invalid input failures  ----
test("missing user id: INVALID_INPUT and no database calls", async () => {
    const { presenter, dataAccess, interactor } = setup();
    await interactor.execute(input({ userId: "" }));
    assert.deepEqual(presenter.failData, {
        message: "User ID is required",
        code: "INVALID_INPUT",
    });
    assert.deepEqual(dataAccess.calls, []);
});

test("missing lesson id: INVALID_INPUT and no database calls", async () => {
    const { presenter, dataAccess, interactor } = setup();
    await interactor.execute(input({ lessonId: "" }));
    assert.deepEqual(presenter.failData, {
        message: "Lesson ID is required",
        code: "INVALID_INPUT",
    });
    assert.deepEqual(dataAccess.calls, []);
});

// ---- not found errors ----
test("unknown user: NOT_FOUND and the lesson is never loaded", async () => {
    const { presenter, dataAccess, interactor } = setup({ users: [] });
    await interactor.execute(input());
    assert.equal(presenter.failData.code, "NOT_FOUND");
    assert.deepEqual(dataAccess.calls, ["getUserById"]);
});

test("unknown lesson: NOT_FOUND and no session is saved", async () => {
    const { presenter, dataAccess, interactor } = setup({ lessons: [] });
    await interactor.execute(input());
    assert.equal(presenter.failData.code, "NOT_FOUND");
    assert.equal(dataAccess.savedSession, null);
});

// ---- database errors ----
test("database error while saving: error propagates, no success view", async () => {
    const { presenter, interactor } = setup({ failOnSave: true });
    await assert.rejects(() => interactor.execute(input()), /database down/);
    assert.equal(presenter.successData, null);
});
