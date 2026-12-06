import { ResetStreakOutputBoundary } from "../../application/use_cases/ResetStreak/ResetStreakOutputBoundary.js";

export class ResetStreakPresenter extends ResetStreakOutputBoundary {
    prepareSuccessView(outputData) {
        return outputData;
    }

    prepareFailView(error) {
        throw new Error(error);
    }
}
