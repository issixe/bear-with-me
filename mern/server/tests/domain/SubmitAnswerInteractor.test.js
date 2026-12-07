import assert from "node:assert/strict";
import test from "node:test";
import { SubmitAnswerInputData } from "../../src/application/use_cases/SubmitAnswer/SubmitAnswerInputData.js";
import { SubmitAnswerInteractor } from "../../src/application/use_cases/SubmitAnswer/SubmitAnswerInteractor.js";
import { SubmitAnswerOutputData } from "../../src/application/use_cases/SubmitAnswer/SubmitAnswerOutputData.js";
import { Lesson } from "../../src/enterprise/entities/Lesson.js";
import { Module } from "../../src/enterprise/entities/Module.js";
import { Session } from "../../src/enterprise/entities/Session.js";

// Create the interactor with mock data access and presenter for testing

function setup({ module = null, lesson = null, session = null } = {}) {
    let savedSession = null;
    const dataAccess = {
        async findSessionById() {
            return session;
        },
        async findModuleById() {
            return module;
        },
        async findLessonById() {
            return lesson;
        },
        async saveSession(value) {
            savedSession = value;
        },
    };

    const presenter = {
        prepareSuccessView(outputData) {
            return outputData;
        },
    };

    const interactor = new SubmitAnswerInteractor(dataAccess, presenter);
    return {
        dataAccess,
        presenter,
        interactor,
        getSavedSession: () => savedSession,
    };
}

// create a mock lesson with two stages opening and closing

function createLesson() {
    return new Lesson({
        lessonId: "lesson1",
        title: "Test Lesson",
        startingStage: "opening",
        stages: {
            opening: {
                customerResponses: {
                    angry: "I am still frustrated.",
                    calm: "That is helpful.",
                },
                nextStage: "closing",
                answers: {
                    A: { text: "Good answer", scores: { communication: 80 } },
                },
                pipWords: "Keep listening.",
            },
            closing: {
                customerResponses: { calm: "Thank you." },
                nextStage: null,
                answers: {
                    B: {
                        text: "Closing answer",
                        scores: { communication: 20 },
                    },
                },
                pipWords: "Lesson complete!",
            },
        },
    });
}

// create a mock module with one lesson, default weights and default mood thresholds.
function createModule(weights = { communication: 1 }) {
    const module = new Module({
        moduleId: "module1",
        title: "Test Module",
        lessons: ["lesson1"],
        weights,
    });
    module.moodThreshold = {
        angry: [0, 50],
        calm: [50, null],
    };
    return module;
}

// test 1: test submitting a valid answer will update the session attribute

test("submitting an answer updates the session and prepares success output", async () => {
    const session = new Session({
        id: "session1",
        userId: "agent1",
        lessonId: "lesson1",
        stage: "opening",
        customerMood: "angry",
        cScore: 0,
    });
    const { interactor, getSavedSession } = setup({
        session,
        lesson: createLesson(),
        module: createModule(),
    });

    const output = await interactor.execute(
        new SubmitAnswerInputData(
            "agent1",
            "session1",
            "opening",
            "A",
            "module1",
        ),
    );

    assert.ok(output instanceof SubmitAnswerOutputData);
    assert.equal(output.sessionId, "session1");
    assert.equal(output.earnedScore, 80);
    assert.equal(output.cScore, 80);
    assert.equal(output.customerMood, "calm");
    assert.equal(output.stageId, "closing");
    assert.equal(output.customerResponse, "Thank you.");
    assert.equal(output.pipWords, "Lesson complete!");
    assert.equal(output.isFinished, false);
    assert.equal(getSavedSession(), session);
});

// test 2: test submitting the final answer completes the session and returns the correct output
test("submitting the final answer completes the session", async () => {
    const session = new Session({
        id: "session1",
        userId: "agent1",
        lessonId: "lesson1",
        stage: "closing",
        customerMood: "calm",
        cScore: 80,
    });
    const { interactor } = setup({
        session,
        lesson: createLesson(),
        module: createModule(),
    });

    const output = await interactor.execute(
        new SubmitAnswerInputData(
            "agent1",
            "session1",
            "closing",
            "B",
            "module1",
        ),
    );

    assert.equal(output.cScore, 100);
    assert.equal(output.status, "completed");
    assert.equal(output.isFinished, true);
    assert.equal(output.stageId, "closing");
    assert.equal(output.customerResponse, null);
    assert.deepEqual(output.answerOptions, []);
    assert.equal(output.pipWords, "Lesson complete!");
});

// test 3: test submitting an answer with a missing module rejects with a clear error

test("missing module rejects with a clear error", async () => {
    const session = new Session({
        id: "session1",
        userId: "agent1",
        lessonId: "lesson1",
        stage: "opening",
        customerMood: "angry",
    });
    const { interactor } = setup({
        session,
        lesson: createLesson(),
        module: null,
    });

    await assert.rejects(
        () =>
            interactor.execute(
                new SubmitAnswerInputData(
                    "agent1",
                    "session1",
                    "opening",
                    "A",
                    "missing",
                ),
            ),
        /Module with ID missing not found/,
    );
});

// test 4: test submitting an answer with a missing lesson rejects with a clear error

test("lesson outside the selected module rejects with a clear error", async () => {
    const session = new Session({
        id: "session1",
        userId: "agent1",
        lessonId: "lesson1",
        stage: "opening",
        customerMood: "angry",
    });
    const module = createModule();
    module.lessons = ["another_lesson"];
    const { interactor } = setup({ session, lesson: createLesson(), module });

    await assert.rejects(
        () =>
            interactor.execute(
                new SubmitAnswerInputData(
                    "agent1",
                    "session1",
                    "opening",
                    "A",
                    "module1",
                ),
            ),
        /Lesson with ID lesson1 is not found in module/,
    );
});

// test 5: test the module weights must add up to 1.0, otherwise the interactor should reject with a clear error message
test("module weights must add up to 1.0", async () => {
    const session = new Session({
        id: "session1",
        userId: "agent1",
        lessonId: "lesson1",
        stage: "opening",
        customerMood: "angry",
    });
    const { interactor, getSavedSession } = setup({
        session,
        lesson: createLesson(),
        module: createModule({ communication: 0.5 }),
    });

    await assert.rejects(
        () =>
            interactor.execute(
                new SubmitAnswerInputData(
                    "agent1",
                    "session1",
                    "opening",
                    "A",
                    "module1",
                ),
            ),
        /Weights must add up to 1.0/,
    );
    assert.equal(getSavedSession(), null);
});

// create a mock session to test

function createSession(cScore = 0) {
    return new Session({
        id: "session1",
        userId: "agent1",
        lessonId: "lesson1",
        stage: "opening",
        customerMood: "angry",
        cScore,
    });
}

function openingAnswerInput() {
    return new SubmitAnswerInputData(
        "agent1",
        "session1",
        "opening",
        "A",
        "module1",
    );
}

// test 6: test submitting an answer with a missing session rejects with a clear error
test("missing session rejects with a clear error", async () => {
    const { interactor, getSavedSession } = setup({
        session: null,
        lesson: createLesson(),
        module: createModule(),
    });

    await assert.rejects(() => interactor.execute(openingAnswerInput()), {
        name: "Error",
        message: "Session not found",
    });
    assert.equal(getSavedSession(), null);
});

// test 7: test cScore calculation is correct
test("weighted answer points are added to the existing cScore", async () => {
    const lesson = createLesson();
    lesson.stages.opening.answers.A.scores = { communication: 80, empathy: 40 };
    const { interactor, getSavedSession } = setup({
        session: createSession(20),
        lesson,
        module: createModule({ communication: 0.75, empathy: 0.25 }),
    });

    const output = await interactor.execute(openingAnswerInput());

    // 80 * 0.75 + 40 * 0.25 = 70 earned; 20 existing + 70 = 90 total.
    assert.equal(output.earnedScore, 70);
    assert.equal(output.cScore, 90);
    assert.equal(getSavedSession().cScore, 90);
});

// test 8: test customer mood transition is correct
test("customer mood uses the updated total at the threshold boundary", async (t) => {
    for (const { earnedScore, expectedMood } of [
        { earnedScore: 29, expectedMood: "angry" },
        { earnedScore: 30, expectedMood: "calm" },
        { earnedScore: 31, expectedMood: "calm" },
    ]) {
        await t.test(
            `total score ${20 + earnedScore} produces ${expectedMood}`,
            async () => {
                const lesson = createLesson();
                lesson.stages.opening.answers.A.scores.communication =
                    earnedScore;
                lesson.stages.closing.customerResponses.angry =
                    "I still need help.";
                const { interactor, getSavedSession } = setup({
                    session: createSession(20),
                    lesson,
                    module: createModule(),
                });

                const output = await interactor.execute(openingAnswerInput());

                assert.equal(output.customerMood, expectedMood);
                assert.equal(getSavedSession().customerMood, expectedMood);
                assert.equal(
                    output.customerResponse,
                    expectedMood === "calm"
                        ? "Thank you."
                        : "I still need help.",
                );
            },
        );
    }
});

// test 9: test next stage output is correct
test("next stage output contains its customer response and answer options", async () => {
    const lesson = createLesson();
    lesson.stages.closing.answers.C = {
        text: "Another closing answer",
        scores: { communication: 60 },
    };
    const { interactor, getSavedSession } = setup({
        session: createSession(),
        lesson,
        module: createModule(),
    });

    const output = await interactor.execute(openingAnswerInput());

    assert.equal(output.stageId, "closing");
    assert.equal(getSavedSession().stage, "closing");
    assert.equal(output.customerResponse, "Thank you.");
    assert.deepEqual(output.answerOptions, [
        { answerId: "B", text: "Closing answer" },
        { answerId: "C", text: "Another closing answer" },
    ]);
    assert.equal(output.status, "in_progress");
    assert.equal(output.isFinished, false);
});

// test 10: test pipWords output is correct
test("pipWords comes from the next stage, or the final stage on completion", async () => {
    const lesson = createLesson();
    lesson.stages.opening.pipWords = "Opening tip";
    lesson.stages.closing.pipWords = "Closing tip";
    lesson.stages.closing.finalPipWords = "Final lesson tip";
    const { interactor } = setup({
        session: createSession(),
        lesson,
        module: createModule(),
    });

    const nextOutput = await interactor.execute(openingAnswerInput());
    assert.equal(nextOutput.pipWords, "Closing tip");
    assert.equal(nextOutput.isFinished, false);

    const finalOutput = await interactor.execute(
        new SubmitAnswerInputData(
            "agent1",
            "session1",
            "closing",
            "B",
            "module1",
        ),
    );
    assert.equal(finalOutput.pipWords, "Final lesson tip");
    assert.equal(finalOutput.isFinished, true);
});

// test 11: invalid scoring must reject before changing or saving the session
test("invalid scoring rejects without saving or changing session progress", async (t) => {
    const cases = [
        ...[-1, 101, NaN, Infinity].map((score) => ({
            name: `invalid score ${score}`,
            scores: { communication: score },
            weights: { communication: 1 },
            error: /Invalid score value for communication/,
        })),
        ...[-1, NaN, Infinity].map((weight) => ({
            name: `invalid weight ${weight}`,
            scores: { communication: 80 },
            weights: { communication: weight },
            error: /Invalid weight value for communication/,
        })),
        {
            name: "answer dimension has no matching weight",
            scores: { empathy: 80 },
            weights: { communication: 1 },
            error: /Dimension empathy not found in module weights/,
        },
        {
            name: "answer is missing a weighted dimension",
            scores: { communication: 80 },
            weights: { communication: 0.5, empathy: 0.5 },
            error: /Scores and weights must have the same dimensions/,
        },
    ];

    for (const { name, scores, weights, error } of cases) {
        await t.test(name, async () => {
            const session = createSession(20);
            const lesson = createLesson();
            lesson.stages.opening.answers.A.scores = scores;
            const { interactor, getSavedSession } = setup({
                session,
                lesson,
                module: createModule(weights),
            });

            await assert.rejects(
                () => interactor.execute(openingAnswerInput()),
                error,
            );
            assert.equal(getSavedSession(), null);
            assert.equal(session.cScore, 20);
            assert.equal(session.stage, "opening");
            assert.equal(session.customerMood, "angry");
            assert.equal(session.status, "in_progress");
        });
    }
});
