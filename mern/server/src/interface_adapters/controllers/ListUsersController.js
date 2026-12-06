import { ListUsersInputData } from "../../application/use_cases/ListUsers/ListUsersInputData.js";

export class ListUsersController {
    constructor(inputBoundary) {
        this.inputBoundary = inputBoundary;
    }

    execute() {
        return this.inputBoundary.execute(new ListUsersInputData());
    }
}
