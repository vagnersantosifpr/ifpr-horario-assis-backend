// src/models/Subject.ts

import Activity from './Activity'; // Assuming Activity.ts exists
import Year from './Year'; // Assuming Year.ts exists
import Teacher from './Teacher'; // Assuming Teacher.ts exists 

// Import placeholder for constraint class referenced by Subject
import  ConstraintSubjectPreferredRooms  from './ConstraintSubjectPreferredRooms';


/**
 * Represents a subject (discipline).
 */
class Subject {
    name: string;
    longName: string;
    code: string;
    comments: string;

    activities: Activity[]; // Array of associated Activity instances
    students: Year[]; // Array of associated Year instances
    teachers: Teacher[]; // Array of associated Teacher instances

    // Reference to constraint object (can be null)
    subjectPreferredRooms: ConstraintSubjectPreferredRooms | null;

    /**
     * Creates an instance of Subject.
     * @param name The name of the subject.
     * @param longName The long name of the subject.
     * @param code The code of the subject.
     * @param comments Additional comments (defaults to "").
     */
    constructor(name: string, longName: string, code: string, comments: string = "") {
        this.name = name;
        this.longName = longName;
        this.code = code;
        this.comments = comments;

        // Initialize arrays for linked entities
        this.activities = [];
        this.students = [];
        this.teachers = [];

        // Initialize constraint reference as null
        this.subjectPreferredRooms = null;
    }

    /**
     * Adds an activity related to this subject.
     * @param activity The Activity instance to add.
     */
    addActivity(activity: Activity): void {
        this.activities.push(activity);
    }

    /**
     * Adds a students set associated with this subject.
     * @param students The Year instance to add.
     */
    addStudents(students: Year): void {
        // Prevent adding duplicates
        if (!this.students.includes(students)) {
            this.students.push(students);
        }
    }

    /**
     * Adds a teacher associated with this subject.
     * @param teacher The Teacher instance to add.
     */
    addTeacher(teacher: Teacher): void {
        // Prevent adding duplicates
        if (!this.teachers.includes(teacher)) {
            this.teachers.push(teacher);
        }
    }

    // Note: Complex methods like getXML, etc., will be implemented later.
}

export default Subject;