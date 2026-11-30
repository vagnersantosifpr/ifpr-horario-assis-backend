// src/models/Teacher.ts

import Activity from './Activity'; // Assuming Activity.ts exists
import Year from './Year'; // Assuming Year.ts exists
import Subject from './Subject'; // Assuming Subject.ts exists

// Import placeholders for constraint classes referenced by Teacher
import  ConstraintTeacherNotAvailableTimes  from './ConstraintTeacherNotAvailableTimes'; 
import  ConstraintActivitiesPreferredTimeSlots  from './ConstraintActivitiesPreferredTimeSlots';


/**
 * Represents a teacher.
 */
class Teacher {
    name: string;
    longName: string;
    code: string;
    targetNumberOfHours: string; // Keeping as string based on Python source
    qualifiedSubjects: string; // Keeping as string based on Python source
    comments: string;

    activities: Activity[]; // Array of associated Activity instances
    students: Year[]; // Array of associated Year instances
    // Note: The Python source had a single 'subject' property, but the linking logic
    // implies a teacher can be associated with multiple subjects via activities.
    // Modeling as an array of Subject instances for clarity and consistency.
    subjects: Subject[];

    // References to constraint objects (can be null)
    notAvailableTimes: ConstraintTeacherNotAvailableTimes | null;
    preferredTimeSlots: ConstraintActivitiesPreferredTimeSlots | null;


    /**
     * Creates an instance of Teacher.
     * @param name The name of the teacher.
     * @param longName The long name of the teacher.
     * @param code The code of the teacher.
     * @param targetNumberOfHours The target number of hours (as string).
     * @param qualifiedSubjects Qualified subjects (as string).
     * @param comments Additional comments (defaults to "").
     */
    constructor(
        name: string,
        longName: string,
        code: string,
        targetNumberOfHours: string,
        qualifiedSubjects: string,
        comments: string
    ) {
        this.name = name;
        this.longName = longName;
        this.code = code;
        this.targetNumberOfHours = targetNumberOfHours;
        this.qualifiedSubjects = qualifiedSubjects;
        this.comments = comments;

        // Initialize arrays for linked entities
        this.activities = [];
        this.students = [];
        this.subjects = []; // Using array for subjects

        // Initialize constraint references as null
        this.notAvailableTimes = null;
        this.preferredTimeSlots = null;
    }

    /**
     * Adds an activity assigned to this teacher.
     * @param activity The Activity instance to add.
     */
    addActivity(activity: Activity): void {
        this.activities.push(activity);
    }

    /**
     * Adds a students set taught by this teacher.
     * @param students The Year instance to add.
     */
    addStudents(students: Year): void {
        // Prevent adding duplicates
        if (!this.students.includes(students)) {
            this.students.push(students);
        }
    }

     /**
     * Adds a subject taught by this teacher.
     * (Renamed from setSubject in Python to reflect potential multiple subjects)
     * @param subject The Subject instance to add.
     */
    addSubject(subject: Subject): void {
         // Prevent adding duplicates
        if (!this.subjects.includes(subject)) {
            this.subjects.push(subject);
        }
    }


    /**
     * Returns a string representation showing activity count.
     * @returns String with activity count and teacher name.
     */
    showCountActivities(): string {
        const totalDuration = this.activities.reduce((sum, activity) => sum + activity.duration, 0);
        return `${String(totalDuration).padStart(2, '0')}: ${this.name}`;
    }

    // Note: Complex methods like getXML, etc., will be implemented later.
}

export default Teacher;
