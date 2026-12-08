import { GetLeaderboardDataAccess } from "../../application/use_cases/GetLeaderboard/GetLeaderboardDataAccess.js";
import db from "../connection.js";

export class MongoGetLeaderboardDataAccess extends GetLeaderboardDataAccess {
    async getTopUsers({ weekStart }) {
        const usersCollection = db.collection("users");
        await usersCollection.updateMany(
            { pointsWeekStart: { $ne: weekStart } },
            {
                $set: {
                    totalPoints: 0,
                    lessonScores: {},
                    pointsWeekStart: weekStart,
                },
            },
        );

        const cursor = usersCollection.find({}).sort({ totalPoints: -1 });

        const users = await cursor.toArray();

        return users.map((user) => ({
            userId: user._id.toString(),
            username: user.username,
            totalPoints: user.totalPoints ?? 0,
            pointsWeekStart: user.pointsWeekStart,
        }));
    }
}
