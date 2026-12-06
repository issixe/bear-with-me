import { User } from "../../../enterprise/entities/User.js";
import { ResetStreakInputBoundary } from "./ResetStreakInputBoundary.js";
import { ResetStreakOutputData } from "./ResetStreakOutputData.js";

export class ResetStreakInteractor extends ResetStreakInputBoundary {
    constructor({ dataAccess, outputBoundary }) {
        super();
        this.dataAccess = dataAccess;
        this.outputBoundary = outputBoundary;
    }

    async execute(inputData) {
        try {
            const users = await this.dataAccess.findUsersWithStreak(
                inputData.userId,
            );
            const changes = [];

            for (const candidate of users) {
                const user = new User(candidate);
                if (user.resetStreak(inputData.date)) {
                    changes.push({
                        userId: user.userId,
                        expectedLastActivity: user.lastActivity,
                        expectedStreak: candidate.streak,
                    });
                }
            }

            const resetCount =
                changes.length === 0
                    ? 0
                    : await this.dataAccess.resetStreaksIfUnchanged(changes);

            return this.outputBoundary.prepareSuccessView(
                new ResetStreakOutputData({ resetCount }),
            );
        } catch (error) {
            return this.outputBoundary.prepareFailView(
                error?.message || "Could not reset missed streaks.",
            );
        }
    }
}
