// src/models/ActivitiesList.ts

import Activity from './Activity'; // Import the Activity entity class
// No need to import ConstraintActivityPreferredRoom here, as Activity class already imports it
import ActivityTag from './ActivityTag'; // Assuming ActivityTag.ts exists (used in printXML)

/**
 * Represents a list of activities.
 * Corresponds to ActivitiesList in Python.
 */
class ActivitiesList {
    activities: Activity[];
    numberOfActivities: number;
    private _fast: { [id: string]: Activity }; // For quick lookup by ID

    /**
     * Creates an instance of ActivitiesList.
     * @param activities An array of Activity instances.
     */
    constructor(activities: Activity[]) {
        this.activities = activities;
        this.numberOfActivities = activities.length;
        this._fast = {};
        // Populate the fast lookup dictionary
        for (const activity of this.activities) {
            this._fast[activity.id] = activity;
        }
    }

    /**
     * Gets an activity by its ID.
     * @param id The ID of the activity to retrieve.
     * @returns The Activity instance, or undefined if not found.
     */
    getById(id: string): Activity | undefined {
        return this._fast[id];
    }

    /**
     * Checks if an activity with the given ID exists in this list.
     * Note: The Python version checked against getIds(). Let's use the fast lookup.
     * @param id The ID of the activity to check.
     * @returns True if the activity exists, false otherwise.
     */
    has(id: string): boolean {
        return id in this._fast;
    }

    /**
     * Sorts the activities list by students, then subject, then ID.
     */
    sortStudents(): void {
        this.activities.sort((a, b) => {
            // Assuming students is an array of strings, join for comparison
            const studentsA = a.students.join(',');
            const studentsB = b.students.join(',');

            if (studentsA !== studentsB) return studentsA.localeCompare(studentsB);
            if (a.subject !== b.subject) return a.subject.localeCompare(b.subject);
            return a.id.localeCompare(b.id);
        });
    }

    /**
     * Sorts the activities list by ID.
     */
    sortById(): void {
        this.activities.sort((a, b) => a.id.localeCompare(b.id));
    }

    /**
     * Sorts the activities list by teacher, then subject, then students, then ID.
     */
    sortTeachers(): void {
        this.activities.sort((a, b) => {
            // Assuming teacher is an array of strings, join for comparison
            const teachersA = a.teacher.join(',');
            const teachersB = b.teacher.join(',');
             // Assuming students is an array of strings, join for comparison
            const studentsA = a.students.join(',');
            const studentsB = b.students.join(',');


            if (teachersA !== teachersB) return teachersA.localeCompare(teachersB);
            if (a.subject !== b.subject) return a.subject.localeCompare(b.subject);
            if (studentsA !== studentsB) return studentsA.localeCompare(studentsB);
            return a.id.localeCompare(b.id);
        });
    }

    /**
     * Gets an array of all activity IDs in this list.
     * @returns An array of activity ID strings.
     */
    getIds(): string[] {
        return this.activities.map(activity => activity.id);
    }

    /**
     * Calculates the sum of durations of all activities in the list.
     * @returns The total duration sum.
     */
    getActivitiesDurationSum(): number {
        return this.activities.reduce((sum, activity) => sum + activity.duration, 0);
    }

    /**
     * Gets a sorted array of unique activity durations present in the list.
     * @returns An array of unique durations.
     */
    getActivitiesDurationSet(): number[] {
        const durations = new Set(this.activities.map(activity => activity.duration));
        return Array.from(durations).sort((a, b) => a - b);
    }

    /**
     * Gets a dictionary counting the occurrences of each duration.
     * @returns A dictionary where keys are durations and values are counts.
     */
    getActivitiesDurationDict(): { [duration: number]: number } {
        const counts: { [duration: number]: number } = {};
        for (const activity of this.activities) {
            counts[activity.duration] = (counts[activity.duration] || 0) + 1;
        }
        // Sort the dictionary by key (duration)
        const sortedKeys = Object.keys(counts).map(Number).sort((a, b) => a - b);
        const sortedCounts: { [duration: number]: number } = {};
        for (const key of sortedKeys) {
            sortedCounts[key] = counts[key];
        }
        return sortedCounts;
    }

    /**
     * Groups activities by their activityGroupId.
     * @returns A dictionary where keys are activityGroupId and values are arrays of Activity instances.
     */
    getGroups(): { [groupId: string]: Activity[] } {
        this.sortById(); // Sort first for consistent grouping
        const groups: { [groupId: string]: Activity[] } = {};
        for (const activity of this.activities) {
            if (!groups[activity.activityGroupId]) {
                groups[activity.activityGroupId] = [];
            }
            groups[activity.activityGroupId].push(activity);
        }
        return groups;
    }

    /**
     * Prints the XML representation of the activities in the list.
     * Requires the ActivityTag class to be implemented.
     * @param ident The indentation level for the main Activity tag (defaults to 1).
     * @param active Optional filter to print only active or inactive activities.
     */
    printXML(ident: number = 1, active?: boolean): void {
        let listToPrint = this.activities;
        if (active !== undefined) {
            listToPrint = this.activities.filter(activity => activity.active === active);
        }

        for (const activity of listToPrint) {
            // Assuming ActivityTag class is available and works as intended
            const activityTag = new ActivityTag(
                activity.id,
                activity.duration,
                activity.totalDuration,
                activity.activityGroupId,
                activity.subject,
                activity.students,
                activity.activityTag,
                activity.teacher,
                activity.active,
                activity.comments
                // multLine defaults to true in ActivityTag constructor
            );
            console.log(activityTag.getXML([],ident));
            console.log(); // Add an empty line between activities as in Python output
        }
    }
}

export default ActivitiesList;
