import { getWeekStartDateKey } from "../../../enterprise/entities/User.js";
import { GetLeaderboardInputBoundary } from "./GetLeaderboardInputBoundary.js";
import { GetLeaderboardOutputData } from "./GetLeaderboardOutputData.js";

export class GetLeaderboardInteractor extends GetLeaderboardInputBoundary {
    constructor({ dataAccess, outputBoundary }) {
        super();
        this.dataAccess = dataAccess;
        this.outputBoundary = outputBoundary;
    }

    async execute() {
        try {
            const currentWeekStart = getWeekStartDateKey();

            const users = await this.dataAccess.getTopUsers({
                weekStart: currentWeekStart,
            });

            const currentWeekUsers = users.filter(
                (user) => user.pointsWeekStart === currentWeekStart,
            );

            const sortedUsers = [...currentWeekUsers].sort(
                (a, b) => (b.totalPoints || 0) - (a.totalPoints || 0),
            );

            /* Return format:
            [
                [userId, name, totalPoints],
                [userId, name, totalPoints], and so on
            ]
            */
            const leaderboard = sortedUsers.map((user) => [
                user.userId,
                user.username || "Unknown User",
                user.totalPoints || 0,
            ]);

            const outputData = new GetLeaderboardOutputData({ leaderboard });
            return await this.outputBoundary.prepareSuccessView(outputData);
        } catch (error) {
            return await this.outputBoundary.prepareFailView(
                error?.message || "Failed to load leaderboard",
            );
        }
    }
}
