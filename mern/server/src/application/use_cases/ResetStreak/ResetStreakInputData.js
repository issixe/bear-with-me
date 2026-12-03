export class ResetStreakInputData {
    constructor({ userId, date = new Date() } = {}) {
        this.userId = userId;
        this.date = date;
    }
}
