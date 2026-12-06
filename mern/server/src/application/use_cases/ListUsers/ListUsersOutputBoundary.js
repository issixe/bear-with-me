export class ListUsersOutputBoundary {
    prepareSuccessView(_outputData) {
        throw new Error("prepareSuccessView() not implemented");
    }

    prepareFailView(_error) {
        throw new Error("prepareFailView() not implemented");
    }
}
