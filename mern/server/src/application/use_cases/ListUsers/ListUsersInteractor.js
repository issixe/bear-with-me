import { ListUsersInputBoundary } from "./ListUsersInputBoundary.js";
import { ListUsersOutputData } from "./ListUsersOutputData.js";

export class ListUsersInteractor extends ListUsersInputBoundary {
    constructor({ dataAccess, outputBoundary }) {
        super();
        this.dataAccess = dataAccess;
        this.outputBoundary = outputBoundary;
    }

    async execute() {
        try {
            const users = await this.dataAccess.findAll();
            const outputData = new ListUsersOutputData({
                users: users.map((user) => ({
                    userId: user.userId,
                    username: user.username || "Unknown User",
                    streak: user.streak ?? 0,
                })),
            });

            return await this.outputBoundary.prepareSuccessView(outputData);
        } catch (error) {
            return await this.outputBoundary.prepareFailView(
                error?.message || "Could not load users.",
            );
        }
    }
}
