import { ListUsersOutputBoundary } from "../../application/use_cases/ListUsers/ListUsersOutputBoundary.js";

export class ListUsersPresenter extends ListUsersOutputBoundary {
    constructor(viewModel) {
        super();
        this.viewModel = viewModel;
    }

    prepareSuccessView(outputData) {
        this.viewModel.httpStatus = 200;
        this.viewModel.body = { users: outputData.users };
    }

    prepareFailView(error) {
        this.viewModel.httpStatus = 500;
        this.viewModel.body = { error };
    }
}
