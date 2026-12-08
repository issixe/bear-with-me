import { GetLeaderboardInputData } from "../../application/use_cases/GetLeaderboard/GetLeaderboardInputData.js";

export function createGetLeaderboardController({ GetLeaderboard }) {
    return async function GetLeaderboardController() {
        const inputData = new GetLeaderboardInputData();
        await GetLeaderboard.execute(inputData);
    };
}
