import { ObjectId } from "mongodb";
import { StartSessionDataAccess } from "../../application/use_cases/StartSession/StartSessionDataAccess.js";
import { Lesson } from "../../enterprise/entities/Lesson.js";
import { User } from "../../enterprise/entities/User.js";
import db from "../connection.js";

export class MongoStartSessionDataAccess extends StartSessionDataAccess {
    async getUserById(userId) {
        const mongoUserId = ObjectId.isValid(userId)
            ? new ObjectId(userId)
            : userId;
        const user = await db.collection("users").findOne({ _id: mongoUserId });

        return new User({
            userId: user._id.toString(),
            username: user.username,
            totalPoints: user.totalPoints ?? 0,
            completedModules: user.completedModules ?? [],
            streak: user.streak ?? 0,
            lastActivity: user.lastActivity ?? null,
            lessonScores: user.lessonScores ?? {},
            pointsWeekStart: user.pointsWeekStart ?? null,
        });
    }

    async getLessonById(lessonId) {
        const lesson = await db
            .collection("lessons")
            .findOne({ lesson_id: lessonId });

        if (!lesson) {
            return null;
        }

        const stages = Object.fromEntries(
            Object.entries(lesson.stages).map(([stageId, stage]) => [
                stageId,
                {
                    customerResponses:
                        stage.customerResponses ??
                        stage["customer responses"] ??
                        stage["customer response"],
                    answers: stage.answers,
                    nextStage: stage.next_stage,
                    pipWords: stage.pipWords ?? "",
                    finalPipWords: stage.finalPipWords ?? null,
                },
            ]),
        );

        return new Lesson({
            lessonId: lesson.lesson_id,
            title: lesson.title,
            startingStage: lesson.starting_stage,
            stages,
        });
    }

    async saveNewSession(session) {
        const result = await db.collection("sessions").insertOne({
            userId: session.userId,
            lessonId: session.lessonId,
            cScore: session.cScore,
            stage: session.stage,
            customerMood: session.customerMood,
            answerHistory: session.answerHistory,
            status: session.status,
        });
        return result.insertedId.toString();
    }

    async findModuleForLesson(lessonId) {
        const module = await db
            .collection("modules")
            .findOne(
                { lessons: lessonId },
                { projection: { module_id: 1, title: 1 } },
            );

        return module
            ? { moduleId: module.module_id, title: module.title }
            : null;
    }
}
