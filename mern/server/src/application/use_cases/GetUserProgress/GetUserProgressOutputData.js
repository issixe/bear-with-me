// 1. Receive the user ID.
// 2. Load the user's recorded training progress.
// 3. Determine the current streak using domain rules
//    and the current date in the agreed timezone.
// 4. Return the user's name, overall points, current streak,
//    and completed-lesson progress.
// 5. Do not award points or record a new completion.

export class GetUserProgressOutputData {
    constructor({ userId, username, streak, totalPoints, completedLessonIds }) {
        this.userId = userId;
        this.username = username;
        this.streak = streak;
        this.totalPoints = totalPoints;
        this.completedLessonIds = completedLessonIds;
    }
}
