// 1. Receive the user ID.
// 2. Load the user's recorded training progress.
// 3. Determine the current streak using domain rules
//    and the current date in the agreed timezone.
// 4. Return the user's name, overall points, current streak,
//    and completed-lesson progress.
// 5. Do not award points or record a new completion.
import { ResetStreakInputData } from "../ResetStreak/ResetStreakInputData.js";
import { GetUserProgressInputBoundary } from "./GetUserProgressInputBoundary.js";
import { GetUserProgressOutputData } from "./GetUserProgressOutputData.js";

export class GetUserProgressInteractor extends GetUserProgressInputBoundary {
    constructor({ dataAccess, resetStreak, outputBoundary }) {
        super();
        this.dataAccess = dataAccess;
        this.resetStreak = resetStreak;
        this.outputBoundary = outputBoundary;
    }

    async execute({ userId }) {
        if (!userId) {
            this.outputBoundary.prepareFailView("userId is required");
            return;
        }

        await this.resetStreak.execute(new ResetStreakInputData({ userId }));
        const userProfile = await this.dataAccess.getUserById(userId);

        if (!userProfile) {
            this.outputBoundary.prepareFailView(
                `User with ID ${userId} not found`,
            );
            return;
        }

        const outputData = new GetUserProgressOutputData({
            userId: userProfile.userId,
            username: userProfile.username,
            streak: userProfile.streak,
            totalPoints: userProfile.totalPoints,
            completedLessonIds: userProfile.completedLessonIds,
        });

        return this.outputBoundary.prepareSuccessView(outputData);
    }
}
