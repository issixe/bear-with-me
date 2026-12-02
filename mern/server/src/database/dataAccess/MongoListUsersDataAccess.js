import { ListUsersDataAccess } from "../../application/use_cases/ListUsers/ListUsersDataAccess.js";
import db from "../connection.js";

export class MongoListUsersDataAccess extends ListUsersDataAccess {
    async findAll() {
        const users = await db
            .collection("users")
            .find({})
            .project({ username: 1, streak: 1 })
            .sort({ username: 1, _id: 1 })
            .toArray();

        return users.map((user) => ({
            userId: user._id.toString(),
            username: user.username,
            streak: user.streak ?? 0,
        }));
    }
}
