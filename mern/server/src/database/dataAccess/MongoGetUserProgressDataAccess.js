import { ObjectId } from "mongodb";
import { GetUserProgressDataAccess } from "../../application/use_cases/GetUserProgress/GetUserProgressDataAccess.js";
import db from "../connection.js";

export class MongoGetUserProgressDataAccess extends GetUserProgressDataAccess {
    async getUserById(userId) {
        const mongoUserId = ObjectId.isValid(userId)
            ? new ObjectId(userId)
            : userId;

        const user = await db.collection("users").findOne({ _id: mongoUserId });

        if (!user) {
            return null;
        }
        return {
            userId: user._id.toString(),
            username: user.username,
            totalPoints: user.totalPoints,
            completedLessonIds: user.completedLessonIds ?? [],
            streak: user.streak ?? 0,
            lastActivity: user.lastActivity ?? null,
        };
    }

    async updateStreak(userId, expectedLastActivity, expectedStreak, streak) {
        const mongoUserId = ObjectId.isValid(userId)
            ? new ObjectId(userId)
            : userId;

        await db.collection("users").updateOne(
            {
                _id: mongoUserId,
                lastActivity: expectedLastActivity,
                streak: expectedStreak,
            },
            { $set: { streak } },
        );
    }
}
