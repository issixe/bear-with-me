import dotenv from "dotenv";
import { MongoClient, ObjectId } from "mongodb";
import { exampleLessons, exampleModules } from "./seedData.js";

dotenv.config({ path: "./config.env" });

async function seedDatabase() {
    const uri = process.env.ATLAS_URI;

    if (!uri) {
        console.error("ATLAS_URI not found in config.env");
        process.exitCode = 1;
        return;
    }

    const client = new MongoClient(uri);

    try {
        await client.connect();

        const db = client.db("bear_db");
        const customLessonIds = {
            $nin: exampleLessons.map(({ lesson_id }) => lesson_id),
        };

        await db
            .collection("lessons")
            .deleteMany({ lesson_id: customLessonIds });
        await db
            .collection("modules")
            .updateMany(
                { lessons: { $type: "array" } },
                { $pull: { lessons: customLessonIds } },
            );

        for (const module of exampleModules) {
            await db
                .collection("modules")
                .replaceOne({ module_id: module.module_id }, module, {
                    upsert: true,
                });
        }

        for (const lesson of exampleLessons) {
            await db
                .collection("lessons")
                .replaceOne({ lesson_id: lesson.lesson_id }, lesson, {
                    upsert: true,
                });
        }

        await db.collection("users").updateOne(
            { _id: new ObjectId("000000000000000000000001") },
            {
                $setOnInsert: {
                    username: "Test User",
                    totalPoints: 0,
                    completedLessonIds: [],
                    streak: 0,
                    lastActivity: null,
                    lessonScores: {},
                    pointsWeekStart: null,
                },
            },
            { upsert: true },
        );

        console.log(
            `Seeded ${exampleModules.length} modules and ${exampleLessons.length} lessons. Test user is ready.`,
        );
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    } finally {
        await client.close();
    }
}

seedDatabase();
