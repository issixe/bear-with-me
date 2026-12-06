import { StartSessionOutputBoundary } from "../../application/use_cases/StartSession/StartSessionOutputBoundary.js";

export class StartSessionPresenter extends StartSessionOutputBoundary {
    constructor(viewModel) {
        super();
        this.viewModel = viewModel;
    }

    prepareSuccessView(out) {
        this.viewModel.httpStatus = 200;
        this.viewModel.body = {
            sessionId: out.sessionId,
            lessonId: out.lessonId,
            title: out.title,
            moduleId: out.moduleId,
            moduleTitle: out.moduleTitle,
            stageCount: out.stageCount,
            stage: out.stage,
            customerMood: out.customerMood,
            customerResponse: out.customerResponse,
            pipWords: out.pipWords,
            options: out.options,
        };
    }

    prepareFailView(message, code = "INVALID_INPUT") {
        const statusByCode = {
            INVALID_INPUT: 400,
            NOT_FOUND: 404,
        };
        this.viewModel.httpStatus = statusByCode[code] ?? 400;
        this.viewModel.body = { error: message, code };
    }
}
