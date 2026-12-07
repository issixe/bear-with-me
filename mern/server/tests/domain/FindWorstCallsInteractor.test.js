import assert from "node:assert/strict";
import test from "node:test";
import { FindWorstCallsInputData } from "../../src/application/use_cases/FindWorstCalls/FindWorstCallsInputData.js";
import { FindWorstCallsInteractor } from "../../src/application/use_cases/FindWorstCalls/FindWorstCallsInteractor.js";
import { FindWorstCallsOutputData } from "../../src/application/use_cases/FindWorstCalls/FindWorstCallsOutputData.js";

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

test("valid calls, FindWorstCallsInteractor returns the three lowest rated calls", async () => {
    const presenter = createFakePresenter();
    const interactor = new FindWorstCallsInteractor({
        outputBoundary: presenter,
    });
    const calls = [
        { customerPartnerRating: 4, sourceCall: { id: "call4" } },
        { customerPartnerRating: 1, sourceCall: { id: "call1" } },
        { customerPartnerRating: 3, sourceCall: { id: "call3" } },
        { customerPartnerRating: 2, sourceCall: { id: "call2" } },
        { customerPartnerRating: null, sourceCall: { id: "unscored" } },
        { customerPartnerRating: 5, sourceCall: { id: "call5" } },
    ];

    await interactor.execute(new FindWorstCallsInputData({ calls }));

    assert.equal(presenter.failMessage, null);
    assert.ok(presenter.successData instanceof FindWorstCallsOutputData);
    assert.deepEqual(
        { ...presenter.successData },
        {
            calls: [{ id: "call1" }, { id: "call2" }, { id: "call3" }],
            receivedCount: 6,
            unscoredCount: 1,
            returnedCount: 3,
        },
    );
});

test("calls are not an array, FindWorstCallsInteractor prepares fail view", async () => {
    const presenter = createFakePresenter();
    const interactor = new FindWorstCallsInteractor({
        outputBoundary: presenter,
    });

    await interactor.execute(new FindWorstCallsInputData({ calls: null }));

    assert.equal(presenter.successData, null);
    assert.equal(
        presenter.failMessage,
        "Invalid input data: calls must be an array.",
    );
});

test("call is invalid, FindWorstCallsInteractor prepares fail view", async () => {
    const presenter = createFakePresenter();
    const interactor = new FindWorstCallsInteractor({
        outputBoundary: presenter,
    });

    await interactor.execute(
        new FindWorstCallsInputData({ calls: [{}, null] }),
    );

    assert.equal(presenter.successData, null);
    assert.equal(presenter.failMessage, "Invalid call data at index 1.");
});

test("rating is not a safe integer, FindWorstCallsInteractor prepares fail view", async () => {
    const presenter = createFakePresenter();
    const interactor = new FindWorstCallsInteractor({
        outputBoundary: presenter,
    });

    await interactor.execute(
        new FindWorstCallsInputData({
            calls: [{ customerPartnerRating: 2.5 }],
        }),
    );

    assert.equal(presenter.successData, null);
    assert.equal(
        presenter.failMessage,
        "Invalid customer partner rating at index 0.",
    );
});
