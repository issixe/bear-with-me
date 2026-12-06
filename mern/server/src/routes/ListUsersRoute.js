import express from "express";
import { ListUsersInteractor } from "../application/use_cases/ListUsers/ListUsersInteractor.js";
import { ListUsersController } from "../interface_adapters/controllers/ListUsersController.js";
import { ListUsersPresenter } from "../interface_adapters/presenters/ListUsersPresenter.js";
import { ListUsersViewModel } from "../interface_adapters/viewModels/ListUsersViewModel.js";

export function createListUsersRoute({ dataAccess, resetStreak }) {
    const router = express.Router();

    router.get("/", async (_req, res, next) => {
        try {
            const viewModel = new ListUsersViewModel();
            const presenter = new ListUsersPresenter(viewModel);
            const interactor = new ListUsersInteractor({
                dataAccess,
                resetStreak,
                outputBoundary: presenter,
            });
            const controller = new ListUsersController(interactor);

            await controller.execute();
            return res.status(viewModel.httpStatus).json(viewModel.body);
        } catch (error) {
            return next(error);
        }
    });

    return router;
}
