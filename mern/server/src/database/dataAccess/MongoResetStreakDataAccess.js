import { ObjectId } from "mongodb";
import { ResetStreakDataAccess } from "../../application/use_cases/ResetStreak/ResetStreakDataAccess.js";
import db from "../connection.js";

function getMongoUserId(userId) {
    return ObjectId.isValid(userId) ? new ObjectId(userId) : userId;
}

export class MongoResetStreakDataAccess extends ResetStreakDataAccess {
    async findUsersWithStreak(userId) {
        const filter = {
            streak: { $gt: 0 },
            lastActivity: { $type: "string" },
        };
        if (userId) {
            filter._id = getMongoUserId(userId);
        }

        const users = await db
            .collection("users")
            .find(filter)
            .project({ streak: 1, lastActivity: 1 })
            .toArray();

        return users.map((user) => ({
            userId: user._id.toString(),
            streak: user.streak,
            lastActivity: user.lastActivity,
        }));
    }

    async resetStreaksIfUnchanged(changes) {
        const result = await db.collection("users").bulkWrite(
            changes.map(({ userId, expectedLastActivity, expectedStreak }) => ({
                updateOne: {
                    filter: {
                        _id: getMongoUserId(userId),
                        lastActivity: expectedLastActivity,
                        streak: expectedStreak,
                    },
                    update: { $set: { streak: 0 } },
                },
            })),
            { ordered: false },
        );

        return result.modifiedCount;
    }
}
