// src/data/LoadDataFull.ts

import * as fs from 'fs';
import * as xml2js from 'xml2js';

// Import all your model classes
import Day from '../models/Day';
import DaysList from '../models/DaysList';
import Hour from '../models/Hour';
import HoursList from '../models/HoursList';
import Room from '../models/Room';
import RoomsList from '../models/RoomsList';
import Subject from '../models/Subject';
import SubjectsList from '../models/SubjectsList';
import Teacher from '../models/Teacher';
import TeachersList from '../models/TeachersList';
import Year from '../models/Year'; // Year is the entity for Students Sets
import YearGroup from '../models/YearGroup';
import StudentsList from '../models/StudentsList';
import Activity from '../models/Activity';
import ActivitiesList from '../models/ActivitiesList';
import DayHour from '../models/DayHour'; // Used for listaDayHour

// Import all constraint classes
import Constraint from '../models/Constraint'; // Base Constraint class
import TimeConstraint from '../models/TimeConstraint'; // Base TimeConstraint class
import SpaceConstraints from '../models/SpaceConstraints'; // Base SpaceConstraints class
import OneActivity from '../models/OneActivity'; // Base for single activity constraints
import NumberOfActivities from '../models/NumberOfActivities'; // Base for multiple activities constraints
import OneStudent from '../models/OneStudent'; // Base for single student set constraints
import OneTeacher from '../models/OneTeacher'; // Base for single teacher constraints
import FirstSecondActivityTag from '../models/FirstSecondActivityTag'; // Base for constraints comparing two activity tags
import FirstSecondActivityId from '../models/FirstSecondActivityId'; // Base for constraints comparing two activity IDs
import TeacherMax from '../models/TeacherMax'; // Base for teacher max constraints

// Import specific constraint implementations
import ConstraintBasicCompulsoryTime from '../models/ConstraintBasicCompulsoryTime';
import ConstraintTeachersMinRestingHours from '../models/ConstraintTeachersMinRestingHours';
import ConstraintTeachersMaxDaysPerWeek from '../models/ConstraintTeachersMaxDaysPerWeek';
import ConstraintStudentsMaxDaysPerWeek from '../models/ConstraintStudentsMaxDaysPerWeek';
import ConstraintSubjectPreferredRoom from '../models/ConstraintSubjectPreferredRoom';
import ConstraintSubjectPreferredRooms from '../models/ConstraintSubjectPreferredRooms';
import { ConstraintActivityPreferredRoom } from '../models/ConstraintActivityPreferredRoom'; // Imported by name in Activity
import ConstraintActivityPreferredRooms from '../models/ConstraintActivityPreferredRooms'; // The other one for multiple rooms
import ConstraintActivitiesPreferredTimeSlots from '../models/ConstraintActivitiesPreferredTimeSlots'; // The one for multiple activities/filters
import ConstraintActivityEndsStudentsDay from '../models/ConstraintActivityEndsStudentsDay';

// Renomeando para clareza:
import ConstraintBreakTimes from '../models/ConstraintBreakTimes'; // <-- ADICIONE ESTE
import ConstraintActivityPreferredStartingTimeSingleActivity from '../models/ConstraintActivityPreferredStartingTime'; // XML Tag: ConstraintActivityPreferredStartingTime (singular)
import ConstraintActivitiesPreferredStartingTimes from '../models/ConstraintActivitiesPreferredStartingTimes.js'; // <-- Adicione este import
import ConstraintActivityPreferredTimeSlotsOneActivity from '../models/ConstraintActivityPreferredTimeSlots'; // The one for a single activity, uses PreferredTimeSlot
import ConstraintActivitiesNotOverlapping from '../models/ConstraintActivitiesNotOverlapping';
import ConstraintActivitiesSameStartingDay from '../models/ConstraintActivitiesSameStartingDay';
import ConstraintActivitiesSameStartingTime from '../models/ConstraintActivitiesSameStartingTime';
import ConstraintMinGapsBetweenActivities from '../models/ConstraintMinGapsBetweenActivities';
import ConstraintMaxGapsBetweenActivities from '../models/ConstraintMaxGapsBetweenActivities';
import ConstraintMinDaysBetweenActivities from '../models/ConstraintMinDaysBetweenActivities';
import ConstraintMaxDaysBetweenActivities from '../models/ConstraintMaxDaysBetweenActivities';
import ConstraintActivitiesMaxHourlySpan from '../models/ConstraintActivitiesMaxHourlySpan';
import ConstraintActivitiesOccupyMaxTimeSlotsFromSelection from '../models/ConstraintActivitiesOccupyMaxTimeSlotsFromSelection'; // Uses SelectedTimeSlot
import ConstraintActivitiesOccupyMinTimeSlotsFromSelection from '../models/ConstraintActivitiesOccupyMinTimeSlotsFromSelection'; // Uses SelectedTimeSlot
import ConstraintActivitiesMinSimultaneousInSelectedTimeSlots from '../models/ConstraintActivitiesMinSimultaneousInSelectedTimeSlots'; // Uses SelectedTimeSlot
import ConstraintTwoSetsOfActivitiesOrdered from '../models/ConstraintTwoSetsOfActivitiesOrdered';
import ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour from '../models/ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour';
import ConstraintStudentsSetMaxHoursDaily from '../models/ConstraintStudentsSetMaxHoursDaily';
import ConstraintStudentsSetIntervalMaxDaysPerWeek from '../models/ConstraintStudentsSetIntervalMaxDaysPerWeek';
import ConstraintStudentsSetMaxGapsPerWeek from '../models/ConstraintStudentsSetMaxGapsPerWeek';
import ConstraintStudentsSetMinHoursDaily from '../models/ConstraintStudentsSetMinHoursDaily';
import ConstraintStudentsSetActivityTagMinHoursDaily from '../models/ConstraintStudentsSetActivityTagMinHoursDaily';
import ConstraintStudentsSetMaxDaysPerWeekOneStudent from '../models/ConstraintStudentsSetMaxDaysPerWeek'; // The one for a single student set
import ConstraintStudentsSetNotAvailableTimes from '../models/ConstraintStudentsSetNotAvailableTimesTag'; // Uses NotAvailableTime
import ConstraintTeacherMinHoursDaily from '../models/ConstraintTeacherMinHoursDaily';
import ConstraintTeacherActivityTagMinHoursDaily from '../models/ConstraintTeacherActivityTagMinHoursDaily';
import ConstraintTeacherActivityTagMaxHoursDaily from '../models/ConstraintTeacherActivityTagMaxHoursDaily';
import ConstraintTeacherIntervalMaxDaysPerWeek from '../models/ConstraintTeacherIntervalMaxDaysPerWeek';
import ConstraintTeacherMaxHoursDailyOneTeacher from '../models/ConstraintTeacherMaxHoursDaily'; // The one for a single teacher
import ConstraintTeacherMaxHoursDailyInInterval from '../models/ConstraintTeacherMaxHoursDailyInInterval';
import ConstraintTeacherMinRestingHoursOneTeacher from '../models/ConstraintTeacherMinRestingHours'; // The one for a single teacher
import ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags from '../models/ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags';
import ConstraintTwoActivitiesConsecutive from '../models/ConstraintTwoActivitiesConsecutive';
import ConstraintTwoActivitiesGrouped from '../models/ConstraintTwoActivitiesGrouped';
import ConstraintTwoActivitiesOrdered from '../models/ConstraintTwoActivitiesOrdered';
import ConstraintTwoActivitiesOrderedIfSameDay from '../models/ConstraintTwoActivitiesOrderedIfSameDay';
import ConstraintTeacherMaxGapsPerWeek from '../models/ConstraintTeacherMaxGapsPerWeek';
import ConstraintTeacherMaxGapsPerDay from '../models/ConstraintTeacherMaxGapsPerDay';
import ConstraintTeacherMaxDaysPerWeekTeacherMax from '../models/ConstraintTeacherMaxDaysPerWeek'; // The one that inherits from TeacherMax


// Import Day/Hour tag classes used within constraints
import NotAvailableTime from '../models/NotAvailableTime';
import PreferredTimeSlot from '../models/PreferredTimeSlot';
import PreferredStartingTime from '../models/PreferredStartingTime';
import SelectedTimeSlot from '../models/SelectedTimeSlot';
import BreakTime from '../models/BreakTime'; // Although not used in constraints directly, it's a DayHourTag
import ConstraintTeacherNotAvailableTimes from '../models/ConstraintTeacherNotAvailableTimes';
import ConstraintStudentsSetHomeRooms from '../models/ConstraintStudentsSetHomeRooms';


/**
 * Handles loading data from a .fet XML file.
 * Corresponds to LoadData in Python.
 */
export class LoadDataFull {
    private fileSource: string;
    private sourceType: 'path' | 'content';

    private xmlData: any = null; // To store the parsed XML object

    // Public properties to hold the loaded data lists
    public daysList: DaysList | null = null;
    public hoursList: HoursList | null = null;
    public roomsList: RoomsList | null = null;
    public subjectsList: SubjectsList | null = null;
    public teachersList: TeachersList | null = null;
    public studentsList: StudentsList | null = null;
    public activitiesList: ActivitiesList | null = null;

    // Auxiliary lists/dictionaries from Python LoadData
    public listaDayHour: { [index: number]: DayHour } = {};
    public listaDayHour2: { [index: number]: DayHour } = {};
    public daysListT: string[] = []; // Array of day names
    public hoursListFull: string[] = []; // Array of all hour names
    public hoursListT: string[] = []; // Array of non-interval hour names
    public hoursListManha: string[] = []; // Array of morning hour names
    public hoursListTarde: string[] = []; // Array of afternoon hour names
    public hoursListNoite: string[] = []; // Array of evening hour names

    // List to store parsed constraint objects
    public timeConstraints: Constraint[] = []; // Store all constraints here


    /**
     * Creates an instance of LoadData.
     * @param filePath The path to the .fet XML file.
     */
    constructor(source: string, type: 'path' | 'content' = 'path') {
        this.fileSource = source;
        this.sourceType = type;
    }

    // Adicione este novo método dentro da classe LoadData, junto com os outros helpers de parsing

    private _parseBreakTimeList(constraintXml: any): BreakTime[] {
        const listXml = constraintXml.Break_Time;
        const listXmlArray = Array.isArray(listXml) ? listXml : (listXml ? [listXml] : []);
        return listXmlArray.map((itemXml: any) => {
            const day = this._getText(itemXml, "Day");
            const hour = this._getText(itemXml, "Hour");
            return new BreakTime(day, hour);
        });
    }


    /**
     * Loads and parses the XML data from the file.
     * This method is asynchronous.
     * @returns A Promise that resolves when loading is complete.
     */
    async load(): Promise<void> {
        try {
            let xmlString;
            if (this.sourceType === 'path') {
                xmlString = await fs.promises.readFile(this.fileSource, 'utf-8');
            } else {
                xmlString = this.fileSource; // Já é o conteúdo
            }

            // Configure xml2js parser to match Python's ElementTree behavior where possible
            const parser = new xml2js.Parser({
                explicitArray: false, // Avoid arrays for single elements
                ignoreAttrs: true,    // Ignore XML attributes
                trim: true,           // Trim whitespace
                normalizeTags: false, // Keep original tag names
                normalize: false,     // Do not normalize text
                // valueProcessors: [xml2js.processors.trim], // Trim text values
                // attrValueProcessors: [xml2js.processors.trim] // Trim attribute values
            });

            this.xmlData = await parser.parseStringPromise(xmlString);

            console.log(this.xmlData);

            // Now that xmlData is loaded, call internal methods to populate lists
            this._loadDays();
            this._loadHours();
            this._loadDaysHours();
            this._loadSubjects();
            this._loadTeachers();
            this._loadStudents();
            this._loadActivities();
            this._linkByActivities(); // Links entities
            this._loadRooms(); // Rooms might reference other entities, load after linking
            this._loadTimeConstraints(); // Load and parse constraints after entities are linked
            this._loadSpaceConstraints(); // <-- ADICIONE ESTA CHAMADA
        } catch (error) {
            console.error(`Error loading or parsing XML file ${this.fileSource}:`, error);
            throw error; // Re-throw the error to be handled by the caller
        }
    }

    // Helper to safely get text content from a parsed XML element
    private _getText(element: any, tagName: string): string {
        // Check if the parent element exists and has the child tag
        if (element && element[tagName] !== undefined) {
            const value = element[tagName];
            // Check if the value is not null/undefined and is a string or can be converted to string
            if (value !== null && value !== undefined) {
                return String(value).trim(); // Trim whitespace from the text
            }
        }
        return ""; // Return empty string if tag or text is missing
    }

    // Helper to safely get boolean value from a parsed XML element
    private _getBoolean(element: any, tagName: string): boolean {
        const text = this._getText(element, tagName);
        return text.toLowerCase() === 'true';
    }

    // Helper to safely get an array of text contents from parsed XML elements
    private _getArrayOfText(element: any, tagName: string): string[] {
        if (element && element[tagName] !== undefined) {
            const value = element[tagName];
            // xml2js with explicitArray: false might return a single item or undefined if missing.
            // If explicitArray: true was used, it would always be an array.
            // With explicitArray: false, we need to handle single items.
            if (Array.isArray(value)) {
                // Filter out any null or undefined values that might sneak in
                return value.map(item => String(item).trim()).filter(item => item !== null && item !== undefined);
            } else if (value !== null && value !== undefined) {
                // It's a single item, wrap it in an array
                return [String(value).trim()];
            }
        }
        return []; // Return empty array if tag or content is missing
    }


    // Private methods to load specific sections from parsed XML
    private _loadDays(): void {
        const daysListXml = this.xmlData?.fet?.Days_List;
        // Check if Days_List exists AND if it contains the 'Day' property
        if (daysListXml?.Day) {
            // Ensure daysXml is an array, even if xml2js returned a single object
            const daysXmlArray = Array.isArray(daysListXml.Day) ? daysListXml.Day : [daysListXml.Day];

            const days: Day[] = daysXmlArray.map((dayXml: any) => {
                const name = this._getText(dayXml, "Name");
                return new Day(name);
            });

            this.daysList = new DaysList(days);
            this.daysListT = this.daysList.days.map(day => day.name); // Populate daysListT
        } else {
            this.daysList = new DaysList([]);
            this.daysListT = [];
        }
    }

    private _loadHours(): void {
        const hoursListXml = this.xmlData?.fet?.Hours_List;
        // Check if Hours_List exists AND if it contains the 'Hour' property
        if (hoursListXml?.Hour) { // <-- Corrected check
            // Ensure hoursXml is an array
            const hoursXmlArray = Array.isArray(hoursListXml.Hour) ? hoursListXml.Hour : [hoursListXml.Hour];

            const hours: Hour[] = hoursXmlArray.map((hourXml: any) => {
                const name = this._getText(hourXml, "Name");
                // The Python code's _makeHour didn't seem to use Long_Name from XML,
                // it just used the name for longName if longName was empty in the constructor.
                // Let's stick to the Python constructor logic for now.
                return new Hour(name); // Long_Name will default to name in Hour constructor
            });

            // Populate hoursListFull first (all hours including intervals)
            this.hoursListFull = hours.map(hour => hour.name);

            // Filter out interval hours for the main hoursList
            const nonIntervalHours = hours.filter(hour => !hour.name.startsWith('Intervalo'));
            this.hoursList = new HoursList(nonIntervalHours); // HoursList constructor populates its own derived lists

            // Copy the derived lists from the HoursList instance
            if (this.hoursList) {
                console.log("this.hoursList = " + this.hoursList);
                this.hoursListT = this.hoursList.hoursListT;
                this.hoursListManha = this.hoursList.hoursListManha;
                this.hoursListTarde = this.hoursList.hoursListTarde;
                this.hoursListNoite = this.hoursList.hoursListNoite;
            } else {
                console.log("Falso para this.hoursList");
            }


        } else {
            this.hoursList = new HoursList([]);
            this.hoursListFull = [];
            this.hoursListT = [];
            this.hoursListManha = [];
            this.hoursListTarde = [];
            this.hoursListNoite = [];
        }
    }

    private _loadDaysHours(): void {
        if (!this.daysList || !this.hoursList) {
            console.warn("Days or Hours list not loaded. Cannot populate listaDayHour.");
            return;
        }

        let index = 1;
        let dayIndex = 0;
        for (const day of this.daysList.days) {
            dayIndex++;
            let hourIndex = 0;
            for (const hour of this.hoursList.hours) {
                hourIndex++;
                this.listaDayHour[index] = new DayHour(day.name, hour.name);
                this.listaDayHour2[(dayIndex * 100) + hourIndex] = new DayHour(day.name, hour.name);
                index++;
            }
        }
    }

    private _loadSubjects(): void {
        const subjectsListXml = this.xmlData?.fet?.Subjects_List;
        if (subjectsListXml && subjectsListXml.Subject) {
            const subjectsXmlArray = Array.isArray(subjectsListXml.Subject) ? subjectsListXml.Subject : [subjectsListXml.Subject];

            const subjects: Subject[] = subjectsXmlArray.map((subjectXml: any) => {
                const name = this._getText(subjectXml, "Name");
                const longName = this._getText(subjectXml, "Long_Name");
                const code = this._getText(subjectXml, "Code");
                const comments = this._getText(subjectXml, "Comments");
                return new Subject(name, longName, code, comments);
            });

            this.subjectsList = new SubjectsList(subjects);

        } else {
            this.subjectsList = new SubjectsList([]);
        }

        // Subject Constraints (like ConstraintSubjectPreferredRooms) are loaded in _loadTimeConstraints
        // and linked during that process or during _linkByActivities if they are properties of entities.
    }

    private _loadTeachers(): void {
        const teachersListXml = this.xmlData?.fet?.Teachers_List;
        if (teachersListXml && teachersListXml.Teacher) {
            const teachersXmlArray = Array.isArray(teachersListXml.Teacher) ? teachersListXml.Teacher : [teachersListXml.Teacher];

            const teachers: Teacher[] = teachersXmlArray.map((teacherXml: any) => {
                const name = this._getText(teacherXml, "Name");
                const longName = this._getText(teacherXml, "Long_Name");
                const code = this._getText(teacherXml, "Code");
                const targetNumberOfHours = this._getText(teacherXml, "Target_Number_of_Hours");
                // Python code read Qualified_Subjects but didn't seem to use it as a list of subjects on the Teacher object.
                // It was passed to the Teacher constructor as a single string. Let's keep it that way for now.
                const qualifiedSubjects = this._getText(teacherXml, "Qualified_Subjects"); // Read as string
                const comments = this._getText(teacherXml, "Comments");
                return new Teacher(name, longName, code, targetNumberOfHours, qualifiedSubjects, comments);
            });

            this.teachersList = new TeachersList(teachers);

        } else {
            this.teachersList = new TeachersList([]);
        }

        // Teacher Constraints (like ConstraintTeacherNotAvailableTimes, ConstraintActivitiesPreferredTimeSlots)
        // are loaded in _loadTimeConstraints and linked there.
    }

    private _loadStudents(): void {
        const studentsListXml = this.xmlData?.fet?.Students_List;
        if (studentsListXml && studentsListXml.Year) {
            const yearsXmlArray = Array.isArray(studentsListXml.Year) ? studentsListXml.Year : [studentsListXml.Year];

            const students: Year[] = yearsXmlArray.map((yearXml: any) => {
                const name = this._getText(yearXml, "Name");
                const numberOfStudents = parseInt(this._getText(yearXml, "Number_of_Students") || '0', 10); // Parse as number
                const comments = this._getText(yearXml, "Comments");

                const groupsXml = yearXml.Group;
                const groupsXmlArray = Array.isArray(groupsXml) ? groupsXml : (groupsXml ? [groupsXml] : []); // Handle single group or no groups

                const groups: YearGroup[] = groupsXmlArray.map((groupXml: any) => {
                    const groupName = this._getText(groupXml, "Name");
                    const groupNumberOfStudents = parseInt(this._getText(groupXml, "Number_of_Students") || '0', 10); // Parse as number
                    const groupComments = this._getText(groupXml, "Comments");
                    return new YearGroup(groupName, groupNumberOfStudents, groupComments);
                });

                return new Year(name, numberOfStudents, comments, groups);
            });

            this.studentsList = new StudentsList(students);

        } else {
            this.studentsList = new StudentsList([]);
        }

        // Student Constraints (like ConstraintStudentsSetNotAvailableTimes, ConstraintStudentsSetHomeRooms)
        // are loaded in _loadTimeConstraints and linked there.
    }

    private _loadActivities(): void {
        const activitiesListXml = this.xmlData?.fet?.Activities_List;
        if (activitiesListXml && activitiesListXml.Activity) {
            const activitiesXmlArray = Array.isArray(activitiesListXml.Activity) ? activitiesListXml.Activity : [activitiesListXml.Activity];

            const activities: Activity[] = activitiesXmlArray.map((activityXml: any) => {
                const teachers = this._getArrayOfText(activityXml, "Teacher");
                const subject = this._getText(activityXml, "Subject");
                const activityTag = this._getArrayOfText(activityXml, "Activity_Tag");
                const students = this._getArrayOfText(activityXml, "Students");
                const duration = parseInt(this._getText(activityXml, "Duration") || '0', 10); // Parse as number
                const totalDuration = parseInt(this._getText(activityXml, "Total_Duration") || '0', 10); // Parse as number
                const id = this._getText(activityXml, "Id");
                const activityGroupId = this._getText(activityXml, "Activity_Group_Id");
                const active = this._getBoolean(activityXml, "Active");
                const comments = this._getText(activityXml, "Comments");

                return new Activity(teachers, subject, activityTag, students, duration, totalDuration, id, activityGroupId, active, comments);
            });

            this.activitiesList = new ActivitiesList(activities);
        } else {
            this.activitiesList = new ActivitiesList([]);
        }

        // Activity Constraints (like ConstraintActivityPreferredRoom) are loaded in _loadTimeConstraints
        // and linked there.
    }

    private _linkByActivities(): void {
        if (!this.activitiesList || !this.teachersList || !this.studentsList || !this.subjectsList) {
            console.warn("Entity lists not fully loaded. Cannot link activities.");
            return;
        }

        for (const activity of this.activitiesList.activities) {
            // Linking Activity to Teacher(s)
            for (const teacherName of activity.teacher) {
                const teacher = this.teachersList.getByName(teacherName);
                if (teacher) {
                    teacher.addActivity(activity);
                    // Also link Teacher to Subject and Students via this activity
                    const subject = this.subjectsList.getByName(activity.subject);
                    if (subject) {
                        teacher.addSubject(subject);
                    }
                    for (const studentName of activity.students) {
                        const student = this.studentsList.getByName(studentName);
                        if (student) {
                            teacher.addStudents(student);
                        }
                    }
                } else {
                    // Handle case where teacher is not found (e.g., log a warning)
                    // console.warn(`Teacher "${teacherName}" not found for activity ID ${activity.id}`);
                }
            }

            // Linking Activity to Students Set(s) (Year)
            for (const studentName of activity.students) {
                const student = this.studentsList.getByName(studentName);
                if (student) {
                    student.addActivity(activity);
                    // Also link Students Set to Subject and Teacher(s) via this activity
                    const subject = this.subjectsList.getByName(activity.subject);
                    if (subject) {
                        student.addSubject(subject);
                    }
                    for (const teacherName of activity.teacher) {
                        const teacher = this.teachersList.getByName(teacherName);
                        if (teacher) {
                            student.addTeacher(teacher);
                        }
                    }
                } else {
                    // Handle case where students set is not found
                    // console.warn(`Students Set "${studentName}" not found for activity ID ${activity.id}`);
                }
            }

            // Linking Activity to Subject
            const subject = this.subjectsList.getByName(activity.subject);
            if (subject) {
                subject.addActivity(activity);
                // Also link Subject to Teacher(s) and Students via this activity
                for (const teacherName of activity.teacher) {
                    const teacher = this.teachersList.getByName(teacherName);
                    if (teacher) {
                        subject.addTeacher(teacher);
                    }
                }
                for (const studentName of activity.students) {
                    const student = this.studentsList.getByName(studentName);
                    if (student) {
                        subject.addStudents(student);
                    }
                }
            } else {
                // Handle case where subject is not found
                // console.warn(`Subject "${activity.subject}" not found for activity ID ${activity.id}`);
            }

            // Note: Linking constraints (like preferredRoom) happens during their loading,
            // where they find the activity by ID and set the property.
        }

        // After linking, you might want to sort the lists within entities if needed
        // e.g., sort activities within each teacher/student/subject
    }


    private _loadRooms(): void {
        const roomsListXml = this.xmlData?.fet?.Rooms_List;
        if (roomsListXml && roomsListXml.Room) {
            const roomsXmlArray = Array.isArray(roomsListXml.Room) ? roomsListXml.Room : [roomsListXml.Room];

            const rooms: Room[] = roomsXmlArray.map((roomXml: any) => {
                const name = this._getText(roomXml, "Name");
                const building = this._getText(roomXml, "Building");
                const capacity = parseInt(this._getText(roomXml, "Capacity") || '0', 10); // Parse as number
                const virtual = this._getBoolean(roomXml, "Virtual");
                const comments = this._getText(roomXml, "Comments");
                return new Room(name, building, capacity, virtual, comments);
            });

            this.roomsList = new RoomsList(rooms);
        } else {
            this.roomsList = new RoomsList([]);
        }
    }

    // ADICIONE ESTE NOVO MÉTODO
    private _loadSpaceConstraints(): void {
        console.log("Loading space constraints...");
        const spaceConstraintsListXml = this.xmlData?.fet?.Space_Constraints_List;
        if (spaceConstraintsListXml) {
            for (const tagName in spaceConstraintsListXml) {
                if (Object.prototype.hasOwnProperty.call(spaceConstraintsListXml, tagName)) {
                    const constraintXmlArray = Array.isArray(spaceConstraintsListXml[tagName])
                        ? spaceConstraintsListXml[tagName]
                        : [spaceConstraintsListXml[tagName]];

                    for (const singleConstraintXml of constraintXmlArray) {
                        const constraint = this._parseConstraint(tagName, singleConstraintXml);
                        if (constraint) {
                            // Você pode ter uma lista separada ou adicionar tudo na mesma
                            this.timeConstraints.push(constraint);
                        }
                    }
                }
            }
        } else {
            console.warn("Space_Constraints_List not found in XML.");
        }
    }

    private _loadTimeConstraints(): void {
        console.log("Loading time constraints...");
        //        const timeConstraintsListXml = this.xmlData?.fet?.Time_Constraints_List;
        const timeConstraintsListXml = this.xmlData?.fet?.Time_Constraints_List;

        //console.log('timeConstraintsListXml: '+ timeConstraintsListXml);

        if (timeConstraintsListXml) {
            // Iterate through all direct children of Time_Constraints_List
            for (const tagName in timeConstraintsListXml) {
                if (Object.prototype.hasOwnProperty.call(timeConstraintsListXml, tagName)) {
                    const constraintXml = timeConstraintsListXml[tagName];

                    // Ensure constraintXml is an array, even if xml2js returned a single object
                    const constraintXmlArray = Array.isArray(constraintXml) ? constraintXml : [constraintXml];

                    for (const singleConstraintXml of constraintXmlArray) {
                        // Dispatch to specific parsing methods based on tag name
                        const constraint = this._parseConstraint(tagName, singleConstraintXml);
                        if (constraint) {
                            this.timeConstraints.push(constraint); // Add to the general list

                            // Link constraint to entity if it's a property
                            this._linkConstraintToEntity(constraint);
                        }
                    }
                }
            }
        } else {
            console.warn("Time_Constraints_List not found in XML.");
        }
        console.log(`Loaded and parsed ${this.timeConstraints.length} constraints.`);
    }

    // --- Helper methods for parsing lists of Day/Hour tags ---

    private _parseNotAvailableTimeList(constraintXml: any): NotAvailableTime[] {
        const listXml = constraintXml.Not_Available_Time;
        const listXmlArray = Array.isArray(listXml) ? listXml : (listXml ? [listXml] : []);
        return listXmlArray.map((itemXml: any) => {
            const day = this._getText(itemXml, "Day");
            const hour = this._getText(itemXml, "Hour");
            return new NotAvailableTime(day, hour);
        });
    }

    private _parsePreferredTimeSlotList(constraintXml: any): PreferredTimeSlot[] {
        const listXml = constraintXml.Preferred_Time_Slot;
        const listXmlArray = Array.isArray(listXml) ? listXml : (listXml ? [listXml] : []);
        return listXmlArray.map((itemXml: any) => {
            const day = this._getText(itemXml, "Preferred_Day");
            const hour = this._getText(itemXml, "Preferred_Hour");
            return new PreferredTimeSlot(day, hour);
        });
    }

    // Dentro da classe LoadData, no método _parsePreferredStartingTimeList(constraintXml)

    private _parsePreferredStartingTimeList(constraintXml: any): PreferredStartingTime[] {
        const listXml = constraintXml.Preferred_Starting_Time;
        const listXmlArray = Array.isArray(listXml) ? listXml : (listXml ? [listXml] : []);
        return listXmlArray.map((itemXml: any) => {
            const day = this._getText(itemXml, "Preferred_Starting_Day");
            const hour = this._getText(itemXml, "Preferred_Starting_Hour");
            // Read Permanently_Locked from the item XML
            const permanentlyLocked = this._getBoolean(itemXml, "Permanently_Locked"); // <-- Read here
            // Pass it to the constructor
            return new PreferredStartingTime(day, hour, permanentlyLocked); // <-- Pass here
        });
    }

    private _parseSelectedTimeSlotList(constraintXml: any): SelectedTimeSlot[] {
        const listXml = constraintXml.Selected_Time_Slot;
        const listXmlArray = Array.isArray(listXml) ? listXml : (listXml ? [listXml] : []);
        return listXmlArray.map((itemXml: any) => {
            const day = this._getText(itemXml, "Selected_Day");
            const hour = this._getText(itemXml, "Selected_Hour");
            return new SelectedTimeSlot(day, hour);
        });
    }


    // --- Helper method to parse a single constraint based on its tag ---
    private _parseConstraint(tagName: string, xml: any): Constraint | null {
        try {
            const weight = parseInt(this._getText(xml, "Weight_Percentage") || '100', 10);
            const active = this._getBoolean(xml, "Active");
            const comments = this._getText(xml, "Comments");

            // Dispatch based on the tag name
            switch (tagName) {
                // ==========================================================
                // === CASES ADICIONADOS PARA CORRIGIR OS ERROS DO LOG ====
                // ==========================================================



                case "ConstraintBreakTimes": { // <-- CASE ADICIONADO
                    const breakTimesList = this._parseBreakTimeList(xml);
                    return new ConstraintBreakTimes(breakTimesList, weight, active, comments);
                }

                case "ConstraintActivitiesPreferredStartingTimes": { // <-- CASE ADICIONADO (plural com filtro)
                    const teacherFilter = this._getText(xml, "Teacher_Name");
                    const studentFilter = this._getText(xml, "Students_Name");
                    const subjectFilter = this._getText(xml, "Subject_Name");
                    const activityTagFilter = this._getText(xml, "Activity_Tag_Name");
                    const durationFilter = this._getText(xml, "Duration");
                    const preferredStartingTimesList = this._parsePreferredStartingTimeList(xml);

                    return new ConstraintActivitiesPreferredStartingTimes(
                        teacherFilter, studentFilter, subjectFilter, activityTagFilter, durationFilter,
                        preferredStartingTimesList, weight, active, comments
                    );
                }

                case "ConstraintTeacherNotAvailableTimes": { // <-- CASE ADICIONADO
                    const teacherName = this._getText(xml, "Teacher");
                    const notAvailableTimesList = this._parseNotAvailableTimeList(xml);
                    return new ConstraintTeacherNotAvailableTimes(teacherName, notAvailableTimesList, weight, active, comments);
                }

                // ==========================================================
                // === RESTO DOS SEUS CASES (sem alterações) =============
                // ==========================================================

                case "ConstraintBasicCompulsoryTime":
                    return new ConstraintBasicCompulsoryTime(weight, active, comments);

                case "ConstraintTeachersMinRestingHours":
                    const minimumRestingHours = parseInt(this._getText(xml, "Minimum_Resting_Hours") || '0', 10);
                    const circular = this._getBoolean(xml, "Circular");
                    return new ConstraintTeachersMinRestingHours(minimumRestingHours, circular, weight, active, comments);

                case "ConstraintTeachersMaxDaysPerWeek":
                    const maxDaysAllTeachers = parseInt(this._getText(xml, "Max_Days_Per_Week") || '0', 10);
                    return new ConstraintTeachersMaxDaysPerWeek(maxDaysAllTeachers, weight, active, comments);

                case "ConstraintStudentsMaxDaysPerWeek": // This is the one for ALL students
                    const maxDaysAllStudents = parseInt(this._getText(xml, "Max_Days_Per_Week") || '0', 10);
                    return new ConstraintStudentsMaxDaysPerWeek(maxDaysAllStudents, weight, active, comments);

                case "ConstraintSubjectPreferredRoom": // Single preferred room for a subject
                    const subjectNameSingleRoom = this._getText(xml, "Subject");
                    const roomNameSingle = this._getText(xml, "Room");
                    return new ConstraintSubjectPreferredRoom(subjectNameSingleRoom, roomNameSingle, weight, active, comments);

                case "ConstraintSubjectPreferredRooms": // Multiple preferred rooms for a subject
                    const subjectNameMultipleRooms = this._getText(xml, "Subject");
                    const preferredRooms = this._getArrayOfText(xml, "Preferred_Room");
                    // Number_of_Preferred_Rooms is in XML but not needed for constructor
                    return new ConstraintSubjectPreferredRooms(subjectNameMultipleRooms, preferredRooms, weight, active, comments);

                case "ConstraintActivityPreferredRoom": // Preferred room for a single activity
                    const activityIdRoom = this._getText(xml, "Activity_Id");
                    const roomNameActivity = this._getText(xml, "Room");
                    const permanentlyLockedRoom = this._getBoolean(xml, "Permanently_Locked");
                    return new ConstraintActivityPreferredRoom(activityIdRoom, roomNameActivity, permanentlyLockedRoom, weight, active, comments);

                case "ConstraintActivityPreferredRooms": // Multiple preferred rooms for a single activity
                    const activityIdRooms = this._getText(xml, "Activity_Id");
                    const preferredRoomsActivity = this._getArrayOfText(xml, "Preferred_Room");
                    // Number_of_Preferred_Rooms is in XML but not needed for constructor
                    return new ConstraintActivityPreferredRooms(activityIdRooms, preferredRoomsActivity, weight, active, comments);

                case "ConstraintActivitiesPreferredTimeSlots": // Preferred time slots for activities filtered by criteria
                    const teacherFilter = this._getText(xml, "Teacher_Name");
                    const studentFilter = this._getText(xml, "Students_Name");
                    const subjectFilter = this._getText(xml, "Subject_Name");
                    const activityTagFilter = this._getText(xml, "Activity_Tag_Name");
                    const durationFilter = this._getText(xml, "Duration");
                    const preferredTimeSlotsList = this._parsePreferredTimeSlotList(xml);
                    // Number_of_Preferred_Time_Slots is in XML but not needed for constructor
                    return new ConstraintActivitiesPreferredTimeSlots(
                        teacherFilter, studentFilter, subjectFilter, activityTagFilter, durationFilter,
                        preferredTimeSlotsList, weight, active, comments
                    );

                case "ConstraintActivityEndsStudentsDay":
                    const activityIdEndsDay = this._getText(xml, "Activity_Id");
                    return new ConstraintActivityEndsStudentsDay(activityIdEndsDay, weight, active, comments);

                case "ConstraintActivityPreferredStartingTime": // Single preferred starting time for an activity
                    const activityIdPrefStartTime = this._getText(xml, "Activity_Id");
                    const preferredDay = this._getText(xml, "Preferred_Day");
                    const preferredHour = this._getText(xml, "Preferred_Hour");
                    const permanentlyLockedStartTime = this._getBoolean(xml, "Permanently_Locked");
                    // Note: The Python class ConstraintActivityPreferredStartingTime takes a LIST of times,
                    // but the XML tag ConstraintActivityPreferredStartingTime seems to contain only ONE time.
                    // Let's assume the XML structure matches the singular tag name and the Python class
                    // constructor expects a list even if the XML only has one item.
                    // We'll create a list with a single item here.
                    const singlePreferredStartingTime = new PreferredStartingTime(preferredDay, preferredHour);
                    const preferredStartingTimesListSingle = [singlePreferredStartingTime];

                    return new ConstraintActivityPreferredStartingTimeSingleActivity(
                        activityIdPrefStartTime, preferredStartingTimesListSingle, // Python constructor has permanentlyLocked here
                        weight, active, comments
                    ); //permanentlyLockedStartTime, //, comments



                case "ConstraintActivityPreferredStartingTimes": // Multiple preferred starting times for an activity
                    // This case should parse the filter fields and the list of times
                    const teacherFilterST = this._getText(xml, "Teacher_Name");
                    const studentFilterST = this._getText(xml, "Students_Name");
                    const subjectFilterST = this._getText(xml, "Subject_Name");
                    const activityTagFilterST = this._getText(xml, "Activity_Tag_Name");
                    const durationFilterST = this._getText(xml, "Duration");
                    const preferredStartingTimesListFiltered = this._parsePreferredStartingTimeList(xml); // Parse the list

                    return new ConstraintActivitiesPreferredStartingTimes(
                        teacherFilterST, studentFilterST, subjectFilterST, activityTagFilterST, durationFilterST,
                        preferredStartingTimesListFiltered, weight, active, comments
                    );

                case "ConstraintActivityPreferredTimeSlots": // Preferred time slots for a single activity
                    const activityIdPrefTimeSlots = this._getText(xml, "Activity_Id");
                    const preferredTimeSlotsListOneActivity = this._parsePreferredTimeSlotList(xml);
                    // Number_of_Preferred_Time_Slots is in XML but not needed for constructor
                    return new ConstraintActivityPreferredTimeSlotsOneActivity(
                        activityIdPrefTimeSlots, preferredTimeSlotsListOneActivity, weight, active, comments
                    );

                case "ConstraintActivitiesNotOverlapping":
                    const activitiesIdNotOverlapping = this._getArrayOfText(xml, "Activity_Id");
                    // Number_of_Activities is in XML but not needed for constructor
                    return new ConstraintActivitiesNotOverlapping(activitiesIdNotOverlapping, weight, active, comments);

                case "ConstraintActivitiesSameStartingDay":
                    const activitiesIdSameDay = this._getArrayOfText(xml, "Activity_Id");
                    // Number_of_Activities is in XML but not needed for constructor
                    return new ConstraintActivitiesSameStartingDay(activitiesIdSameDay, weight, active, comments);

                case "ConstraintActivitiesSameStartingTime":
                    const activitiesIdSameTime = this._getArrayOfText(xml, "Activity_Id");
                    // Number_of_Activities is in XML but not needed for constructor
                    return new ConstraintActivitiesSameStartingTime(activitiesIdSameTime, weight, active, comments);

                case "ConstraintMinGapsBetweenActivities":
                    const activitiesIdMinGaps = this._getArrayOfText(xml, "Activity_Id");
                    const minGaps = parseInt(this._getText(xml, "MinGaps") || '0', 10);
                    // Number_of_Activities is in XML but not needed for constructor
                    return new ConstraintMinGapsBetweenActivities(activitiesIdMinGaps, minGaps, weight, active, comments);

                case "ConstraintMaxGapsBetweenActivities":
                    const activitiesIdMaxGaps = this._getArrayOfText(xml, "Activity_Id");
                    const maxGaps = parseInt(this._getText(xml, "MaxGaps") || '0', 10);
                    // Number_of_Activities is in XML but not needed for constructor
                    return new ConstraintMaxGapsBetweenActivities(activitiesIdMaxGaps, maxGaps, weight, active, comments);

                case "ConstraintMinDaysBetweenActivities":
                    const activitiesIdMinDays = this._getArrayOfText(xml, "Activity_Id");
                    const minDays = parseInt(this._getText(xml, "MinDays") || '0', 10);
                    const consecutiveIfSameDay = this._getBoolean(xml, "Consecutive_If_Same_Day");
                    // Number_of_Activities is in XML but not needed for constructor
                    return new ConstraintMinDaysBetweenActivities(activitiesIdMinDays, minDays, consecutiveIfSameDay, weight, active, comments);

                case "ConstraintMaxDaysBetweenActivities":
                    const activitiesIdMaxDays = this._getArrayOfText(xml, "Activity_Id");
                    const maxDays = parseInt(this._getText(xml, "MaxDays") || '0', 10);
                    // Number_of_Activities is in XML but not needed for constructor
                    return new ConstraintMaxDaysBetweenActivities(activitiesIdMaxDays, maxDays, weight, active, comments);

                case "ConstraintActivitiesMaxHourlySpan":
                    const activitiesIdMaxSpan = this._getArrayOfText(xml, "Activity_Id");
                    const maxHourlySpan = parseInt(this._getText(xml, "MaxHourlySpan") || '0', 10);
                    // Number_of_Activities is in XML but not needed for constructor
                    return new ConstraintActivitiesMaxHourlySpan(activitiesIdMaxSpan, maxHourlySpan, weight, active, comments);

                case "ConstraintActivitiesOccupyMaxTimeSlotsFromSelection":
                    const activitiesIdOccupyMax = this._getArrayOfText(xml, "Activity_Id");
                    const selectedTimeSlotsMax = this._parseSelectedTimeSlotList(xml);
                    const maxNumberOfOccupiedTimeSlots = parseInt(this._getText(xml, "Max_Number_of_Occupied_Time_Slots") || '0', 10);
                    // Number_of_Activities and Number_of_Selected_Time_Slots are in XML but not needed for constructor
                    // allowEmptySlots property was in Python but not in XML example, omitting for now.
                    return new ConstraintActivitiesOccupyMaxTimeSlotsFromSelection(
                        activitiesIdOccupyMax, selectedTimeSlotsMax, maxNumberOfOccupiedTimeSlots, weight, active, comments
                    );

                case "ConstraintActivitiesOccupyMinTimeSlotsFromSelection":
                    const activitiesIdOccupyMin = this._getArrayOfText(xml, "Activity_Id");
                    const selectedTimeSlotsMin = this._parseSelectedTimeSlotList(xml);
                    const minNumberOccupiedTimeSlots = parseInt(this._getText(xml, "Min_Number_of_Occupied_Time_Slots") || '0', 10);
                    // Number_of_Activities and Number_of_Selected_Time_Slots are in XML but not needed for constructor
                    return new ConstraintActivitiesOccupyMinTimeSlotsFromSelection(
                        activitiesIdOccupyMin, selectedTimeSlotsMin, minNumberOccupiedTimeSlots, weight, active, comments
                    );

                case "ConstraintActivitiesMinSimultaneousInSelectedTimeSlots":
                    const activitiesIdMinSimultaneous = this._getArrayOfText(xml, "Activity_Id");
                    const selectedTimeSlotsSimultaneous = this._parseSelectedTimeSlotList(xml);
                    const minNumberOfSimultaneousActivities = parseInt(this._getText(xml, "Min_Number_of_Simultaneous_Activities") || '0', 10);
                    const allowEmptySlotsSimultaneous = this._getBoolean(xml, "Allow_Empty_Slots");
                    // Number_of_Activities and Number_of_Selected_Time_Slots are in XML but not needed for constructor
                    return new ConstraintActivitiesMinSimultaneousInSelectedTimeSlots(
                        activitiesIdMinSimultaneous, selectedTimeSlotsSimultaneous, minNumberOfSimultaneousActivities, allowEmptySlotsSimultaneous,
                        weight, active, comments
                    );

                case "ConstraintTwoSetsOfActivitiesOrdered":
                    // This constraint has nested XML for the two sets
                    const firstSetXml = xml.First_Activities_Ids_Set;
                    const secondSetXml = xml.Second_Activities_Ids_Set;
                    const firstActivitiesIds = this._getArrayOfText(firstSetXml, "Activity_Id");
                    const secondActivitiesIds = this._getArrayOfText(secondSetXml, "Activity_Id");
                    // Number_of_Activities within each set is in XML but not needed for constructor
                    return new ConstraintTwoSetsOfActivitiesOrdered(firstActivitiesIds, secondActivitiesIds, weight, active, comments);


                case "ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour":
                    const studentNameEarly = this._getText(xml, "Students");
                    const maxBeginnings = parseInt(this._getText(xml, "Max_Beginnings_At_Second_Hour") || '0', 10);
                    return new ConstraintStudentsSetEarlyMaxBeginningsAtSecondHour(studentNameEarly, maxBeginnings, weight, active, comments);

                case "ConstraintStudentsSetMaxHoursDaily":
                    const studentNameMaxHoursDaily = this._getText(xml, "Students");
                    const maxHoursDailyStudent = parseInt(this._getText(xml, "Maximum_Hours_Daily") || '0', 10);
                    return new ConstraintStudentsSetMaxHoursDaily(studentNameMaxHoursDaily, maxHoursDailyStudent, weight, active, comments);

                case "ConstraintStudentsSetIntervalMaxDaysPerWeek":
                    const studentNameIntervalDays = this._getText(xml, "Students");
                    const intervalStartHourStudent = this._getText(xml, "Interval_Start_Hour");
                    const intervalEndHourStudent = this._getText(xml, "Interval_End_Hour");
                    const maxDaysPerWeekStudent = parseInt(this._getText(xml, "Max_Days_Per_Week") || '0', 10);
                    return new ConstraintStudentsSetIntervalMaxDaysPerWeek(
                        studentNameIntervalDays, intervalStartHourStudent, intervalEndHourStudent, maxDaysPerWeekStudent,
                        weight, active, comments
                    );

                case "ConstraintStudentsSetMaxGapsPerWeek":
                    const studentNameMaxGaps = this._getText(xml, "Students");
                    const maxGapsStudent = parseInt(this._getText(xml, "Max_Gaps") || '0', 10);
                    return new ConstraintStudentsSetMaxGapsPerWeek(studentNameMaxGaps, maxGapsStudent, weight, active, comments);

                case "ConstraintStudentsSetMinHoursDaily":
                    const studentNameMinHoursDaily = this._getText(xml, "Students");
                    const minHoursDailyStudent = parseInt(this._getText(xml, "Minimum_Hours_Daily") || '0', 10);
                    const allowEmptyDaysStudent = this._getBoolean(xml, "Allow_Empty_Days");
                    return new ConstraintStudentsSetMinHoursDaily(studentNameMinHoursDaily, minHoursDailyStudent, allowEmptyDaysStudent, weight, active, comments);

                case "ConstraintStudentsSetActivityTagMinHoursDaily":
                    const studentNameTagMinHours = this._getText(xml, "Students");
                    const activityTagStudentMinHours = this._getText(xml, "Activity_Tag");
                    const minHoursDailyStudentTag = parseInt(this._getText(xml, "Minimum_Hours_Daily") || '0', 10);
                    const allowEmptyDaysStudentTag = this._getBoolean(xml, "Allow_Empty_Days");
                    return new ConstraintStudentsSetActivityTagMinHoursDaily(
                        studentNameTagMinHours, activityTagStudentMinHours, minHoursDailyStudentTag, allowEmptyDaysStudentTag,
                        weight, active, comments
                    );

                case "ConstraintStudentsSetMaxDaysPerWeek": // This is the one for a SINGLE student set
                    // Need to differentiate from the ALL students version if tag name is the same.
                    // Looking at your Python, the OneStudent version is named ConstraintStudentsSetMaxDaysPerWeek.
                    // The ALL version is ConstraintStudentsMaxDaysPerWeek.
                    // Let's assume the XML tag is different or we can distinguish by parent structure if needed.
                    // Assuming the XML tag is indeed "ConstraintStudentsSetMaxDaysPerWeek" for the single student version.
                    const studentNameMaxDays = this._getText(xml, "Students");
                    const maxDaysStudentSet = parseInt(this._getText(xml, "Max_Days_Per_Week") || '0', 10);
                    return new ConstraintStudentsSetMaxDaysPerWeekOneStudent(studentNameMaxDays, maxDaysStudentSet, weight, active, comments);


                case "ConstraintStudentsSetNotAvailableTimes":
                    const studentNameNotAvailable = this._getText(xml, "Students");
                    const notAvailableTimesList = this._parseNotAvailableTimeList(xml);
                    // Number_of_Not_Available_Times is in XML but not needed for constructor
                    return new ConstraintStudentsSetNotAvailableTimes(studentNameNotAvailable, notAvailableTimesList, weight, active, comments);


                case "ConstraintTeacherMinHoursDaily":
                    const teacherNameMinHours = this._getText(xml, "Teacher_Name");
                    const minHoursDailyTeacher = parseInt(this._getText(xml, "Minimum_Hours_Daily") || '0', 10);
                    const allowEmptyDaysTeacher = this._getBoolean(xml, "Allow_Empty_Days");
                    return new ConstraintTeacherMinHoursDaily(teacherNameMinHours, minHoursDailyTeacher, allowEmptyDaysTeacher, weight, active, comments);

                case "ConstraintTeacherActivityTagMinHoursDaily":
                    const teacherNameTagMinHours = this._getText(xml, "Teacher_Name");
                    const activityTagTeacherMinHours = this._getText(xml, "Activity_Tag_Name");
                    const minHoursDailyTeacherTag = parseInt(this._getText(xml, "Minimum_Hours_Daily") || '0', 10);
                    const allowEmptyDaysTeacherTag = this._getBoolean(xml, "Allow_Empty_Days");
                    return new ConstraintTeacherActivityTagMinHoursDaily(
                        teacherNameTagMinHours, activityTagTeacherMinHours, minHoursDailyTeacherTag, allowEmptyDaysTeacherTag,
                        weight, active, comments
                    );

                case "ConstraintTeacherActivityTagMaxHoursDaily":
                    const teacherNameTagMaxHours = this._getText(xml, "Teacher_Name");
                    const activityTagTeacherMaxHours = this._getText(xml, "Activity_Tag_Name");
                    const maxHoursDailyTeacherTag = parseInt(this._getText(xml, "Maximum_Hours_Daily") || '0', 10);
                    return new ConstraintTeacherActivityTagMaxHoursDaily(
                        teacherNameTagMaxHours, activityTagTeacherMaxHours, maxHoursDailyTeacherTag, weight, active, comments
                    );

                case "ConstraintTeacherIntervalMaxDaysPerWeek":
                    const teacherNameIntervalDays = this._getText(xml, "Teacher_Name");
                    const intervalStartHourTeacher = this._getText(xml, "Interval_Start_Hour");
                    const intervalEndHourTeacher = this._getText(xml, "Interval_End_Hour");
                    const maxDaysPerWeekTeacher = parseInt(this._getText(xml, "Max_Days_Per_Week") || '0', 10);
                    return new ConstraintTeacherIntervalMaxDaysPerWeek(
                        teacherNameIntervalDays, intervalStartHourTeacher, intervalEndHourTeacher, maxDaysPerWeekTeacher,
                        weight, active, comments
                    );

                case "ConstraintTeacherMaxHoursDaily": // This is the simple one for a SINGLE teacher
                    // Need to differentiate from the TeacherMax version if tag name is the same.
                    // Looking at your Python, the OneTeacher version is named ConstraintTeacherMaxHoursDaily.
                    // The TeacherMax version is also named ConstraintTeacherMaxHoursDaily.
                    // This is ambiguous based on tag name alone. We might need to look at the parent structure
                    // or assume one name is used for one type in the XML.
                    // Let's assume the XML tag "ConstraintTeacherMaxHoursDaily" corresponds to the OneTeacher version.
                    const teacherNameMaxHours = this._getText(xml, "Teacher_Name");
                    const maxHoursDailyTeacherSimple = parseInt(this._getText(xml, "Maximum_Hours_Daily") || '0', 10);
                    return new ConstraintTeacherMaxHoursDailyOneTeacher(teacherNameMaxHours, maxHoursDailyTeacherSimple, weight, active, comments);


                case "ConstraintTeacherMaxHoursDailyInInterval":
                    const teacherNameMaxHoursInterval = this._getText(xml, "Teacher_Name");
                    const intervalStartHourTeacherMax = this._getText(xml, "Interval_Start_Hour");
                    const intervalEndHourTeacherMax = this._getText(xml, "Interval_End_Hour");
                    const maxHoursDailyTeacherInterval = parseInt(this._getText(xml, "Maximum_Hours_Daily") || '0', 10);
                    return new ConstraintTeacherMaxHoursDailyInInterval(
                        teacherNameMaxHoursInterval, intervalStartHourTeacherMax, intervalEndHourTeacherMax, maxHoursDailyTeacherInterval,
                        weight, active, comments
                    );

                case "ConstraintTeacherMinRestingHours": // This is the one for a SINGLE teacher
                    // Need to differentiate from the ALL teachers version if tag name is the same.
                    // Looking at your Python, the OneTeacher version is named ConstraintTeacherMinRestingHours.
                    // The ALL version is ConstraintTeachersMinRestingHours.
                    // Let's assume the XML tag "ConstraintTeacherMinRestingHours" corresponds to the OneTeacher version.
                    const teacherNameMinResting = this._getText(xml, "Teacher_Name");
                    const minRestingHoursTeacher = parseInt(this._getText(xml, "Minimum_Resting_Hours") || '0', 10);
                    const circularTeacher = this._getBoolean(xml, "Circular");
                    return new ConstraintTeacherMinRestingHoursOneTeacher(teacherNameMinResting, minRestingHoursTeacher, circularTeacher, weight, active, comments);


                case "ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags":
                    const firstActivityTag = this._getText(xml, "First_Activity_Tag");
                    const secondActivityTag = this._getText(xml, "Second_Activity_Tag");
                    const minGapsTags = parseInt(this._getText(xml, "MinGaps") || '0', 10);
                    return new ConstraintTeachersMinGapsBetweenOrderedPairOfActivityTags(firstActivityTag, secondActivityTag, minGapsTags, weight, active, comments);


                case "ConstraintTwoActivitiesConsecutive":
                    const firstActivityIdConsecutive = this._getText(xml, "First_Activity_Id");
                    const secondActivityIdConsecutive = this._getText(xml, "Second_Activity_Id");
                    return new ConstraintTwoActivitiesConsecutive(firstActivityIdConsecutive, secondActivityIdConsecutive, weight, active, comments);

                case "ConstraintTwoActivitiesGrouped":
                    const firstActivityIdGrouped = this._getText(xml, "First_Activity_Id");
                    const secondActivityIdGrouped = this._getText(xml, "Second_Activity_Id");
                    return new ConstraintTwoActivitiesGrouped(firstActivityIdGrouped, secondActivityIdGrouped, weight, active, comments);

                case "ConstraintTwoActivitiesOrdered":
                    const firstActivityIdOrdered = this._getText(xml, "First_Activity_Id");
                    const secondActivityIdOrdered = this._getText(xml, "Second_Activity_Id");
                    return new ConstraintTwoActivitiesOrdered(firstActivityIdOrdered, secondActivityIdOrdered, weight, active, comments);

                case "ConstraintTwoActivitiesOrderedIfSameDay":
                    const firstActivityIdOrderedSameDay = this._getText(xml, "First_Activity_Id");
                    const secondActivityIdOrderedSameDay = this._getText(xml, "Second_Activity_Id");
                    return new ConstraintTwoActivitiesOrderedIfSameDay(firstActivityIdOrderedSameDay, secondActivityIdOrderedSameDay, weight, active, comments);


                case "ConstraintTeacherMaxGapsPerWeek": // This one inherits from TeacherMax
                    // The TeacherMax base handles the Teacher_Name and Max_Gaps tags
                    const teacherNameMaxGapsTM = this._getText(xml, "Teacher_Name");
                    const maxGapsTeacherTM = parseInt(this._getText(xml, "Max_Gaps") || '0', 10);
                    return new ConstraintTeacherMaxGapsPerWeek(teacherNameMaxGapsTM, maxGapsTeacherTM, weight, active, comments);

                case "ConstraintTeacherMaxGapsPerDay": // This one inherits from TeacherMax
                    const teacherNameMaxGapsDayTM = this._getText(xml, "Teacher_Name");
                    const maxGapsTeacherDayTM = parseInt(this._getText(xml, "Max_Gaps") || '0', 10);
                    return new ConstraintTeacherMaxGapsPerDay(teacherNameMaxGapsDayTM, maxGapsTeacherDayTM, weight, active, comments);

                case "ConstraintTeacherMaxDaysPerWeek": // This one inherits from TeacherMax
                    // Need to differentiate from the TimeConstraint version if tag name is the same.
                    // Assuming the XML tag "ConstraintTeacherMaxDaysPerWeek" corresponds to the TeacherMax version.
                    const teacherNameMaxDaysTM = this._getText(xml, "Teacher_Name");
                    const maxDaysTeacherTM = parseInt(this._getText(xml, "Max_Days_Per_Week") || '0', 10);
                    return new ConstraintTeacherMaxDaysPerWeekTeacherMax(teacherNameMaxDaysTM, maxDaysTeacherTM, weight, active, comments);

                case "ConstraintBasicCompulsorySpace":
                    // Implemente a lógica para criar o objeto da classe correspondente
                    // return new ConstraintBasicCompulsorySpace(...);
                    return null;
                    break;

                case "ConstraintStudentsSetHomeRooms":
                    // Implemente a lógica para criar o objeto da classe correspondente
                    // return new ConstraintStudentsSetHomeRooms(...);
                    return null;
                    break;



                // Add cases for any other constraint types found in your .fet files
                // case "ConstraintActivityTagPreferredRooms": ...
                // case "ConstraintStudentsSetPreferredRooms": ...
                // ... etc.

                default:
                    console.warn(`_parseConstraint: Unknown constraint tag: ${tagName}`);
                    // Optionally return a generic constraint or null
                    return null;
            }
        } catch (error) {
            console.error(`Error parsing constraint ${tagName}:`, error);
            return null; // Return null if parsing fails
        }

    }

    // --- Helper method to link parsed constraints to entities ---
    private _linkConstraintToEntity(constraint: Constraint): void {
        // This method checks if the parsed constraint is a property of an entity
        // and links it if the entity exists.

        if (!this.activitiesList || !this.teachersList || !this.studentsList || !this.subjectsList) {
            console.warn("Entity lists not fully loaded. Cannot link constraints.");
            return;
        }

        // Link Activity constraints that are properties
        if (constraint instanceof ConstraintActivityPreferredRoom) {
            const activity = this.activitiesList.getById(constraint.activityId);
            if (activity) {
                activity.preferredRoom = constraint;
            } else {
                console.warn(`Activity ID ${constraint.activityId} not found for ${constraint.xmlTag}`);
            }
        }
        // Add checks for other constraints that are entity properties:
        // ConstraintTeacherNotAvailableTimes -> Teacher.notAvailableTimes
        if (constraint instanceof ConstraintTeacherNotAvailableTimes) {
            const teacher = this.teachersList.getByName(constraint.teacherName);
            if (teacher) {
                teacher.notAvailableTimes = constraint;
            } else {
                console.warn(`Teacher "${constraint.teacherName}" not found for ${constraint.xmlTag}`);
            }
        }
        // ConstraintActivitiesPreferredTimeSlots (the one for teacher/student/subject/tag filter) -> Teacher/Student/Subject?
        // Based on Python, this one is NOT a property of an entity, it's just a general constraint.

        // ConstraintStudentsSetNotAvailableTimes -> Year.notAvailableTimes
        if (constraint instanceof ConstraintStudentsSetNotAvailableTimes) {
            const student = this.studentsList.getByName(constraint.student);
            if (student) {
                student.notAvailableTimes = constraint;
            } else {
                console.warn(`Students Set "${constraint.student}" not found for ${constraint.xmlTag}`);
            }
        }
        // ConstraintStudentsSetHomeRooms -> Year.studentsSetHomeRooms
        if (constraint instanceof ConstraintStudentsSetHomeRooms) {
            const student = this.studentsList.getByName(constraint.student); // Assuming student property name in ConstraintStudentsSetHomeRooms
            if (student) {
                student.studentsSetHomeRooms = constraint;
            } else {
                console.warn(`Students Set "${constraint.student}" not found for ${constraint.xmlTag}`);
            }
        }
        // ConstraintSubjectPreferredRooms -> Subject.subjectPreferredRooms
        if (constraint instanceof ConstraintSubjectPreferredRooms) {
            const subject = this.subjectsList.getByName(constraint.subject);
            if (subject) {
                subject.subjectPreferredRooms = constraint;
            } else {
                console.warn(`Subject "${constraint.subject}" not found for ${constraint.xmlTag}`);
            }
        }

        // Note: Most other constraints (like ConstraintActivitiesNotOverlapping, ConstraintTwoActivitiesConsecutive, etc.)
        // are not properties of entities; they are just rules in the Time_Constraints_List.
        // They are added to the general this.timeConstraints list.
    }


    // Public methods for filtering/getting data (translate from Python LoadData)
    public getActivities(filters: {
        subject?: string | string[];
        student?: string | string[];
        teacher?: string | string[];
        activityId?: string | string[];
        activityGroupId?: string | string[];
        ignored?: string | string[];
        tag?: string | string[];
        active?: boolean;
    } = {}): Activity[] {
        // Implement filtering logic based on the activitiesList
        if (!this.activitiesList) return [];
        let filteredActivities = this.activitiesList.activities;

        // Apply filters...
        // Example for subject filter:
        if (filters.subject) {
            const subjectsToFilter = Array.isArray(filters.subject) ? filters.subject : [filters.subject];
            filteredActivities = filteredActivities.filter(activity =>
                subjectsToFilter.some(subj => activity.subject.startsWith(subj))
            );
        }

        // Example for student filter:
        if (filters.student) {
            const studentsToFilter = Array.isArray(filters.student) ? filters.student : [filters.student];
            filteredActivities = filteredActivities.filter(activity =>
                activity.students.some(studentName =>
                    studentsToFilter.some(sFilter => studentName.startsWith(sFilter))
                )
            );
        }

        // Example for teacher filter:
        if (filters.teacher) {
            const teachersToFilter = Array.isArray(filters.teacher) ? filters.teacher : [filters.teacher];
            filteredActivities = filteredActivities.filter(activity =>
                activity.teacher.some(teacherName =>
                    teachersToFilter.some(tFilter => teacherName.startsWith(tFilter))
                )
            );
        }

        // Example for activityId filter:
        if (filters.activityId) {
            const idsToFilter = Array.isArray(filters.activityId) ? filters.activityId : [filters.activityId];
            filteredActivities = filteredActivities.filter(activity =>
                idsToFilter.some(idFilter => activity.id.startsWith(idFilter))
            );
        }

        // Example for activityGroupId filter:
        if (filters.activityGroupId) {
            const groupIdsToFilter = Array.isArray(filters.activityGroupId) ? filters.activityGroupId : [filters.activityGroupId];
            filteredActivities = filteredActivities.filter(activity =>
                groupIdsToFilter.some(groupIdFilter => activity.activityGroupId.startsWith(groupIdFilter))
            );
        }

        // Example for ignored activityId filter:
        if (filters.ignored) {
            const idsToIgnore = Array.isArray(filters.ignored) ? filters.ignored : [filters.ignored];
            filteredActivities = filteredActivities.filter(activity =>
                !idsToIgnore.some(idIgnore => activity.id.startsWith(idIgnore))
            );
        }

        // Example for tag filter:
        if (filters.tag) {
            const tagsToFilter = Array.isArray(filters.tag) ? filters.tag : [filters.tag];
            filteredActivities = filteredActivities.filter(activity =>
                activity.activityTag.some(tagName =>
                    tagsToFilter.some(tagFilter => tagName.startsWith(tagFilter))
                )
            );
        }


        if (filters.active !== undefined) {
            filteredActivities = filteredActivities.filter(activity => activity.active === filters.active);
        }


        return filteredActivities;
    }

    public getSubjects(filters: {
        subject?: string | string[];
        student?: string | string[];
        teacher?: string | string[];
        ignored?: string | string[]; // Filter subjects whose activities are NOT ignored
    } = {}): Subject[] {
        // Implement filtering logic based on the subjectsList
        if (!this.subjectsList) return [];
        let filteredSubjects = this.subjectsList.subjects;

        // Apply filters...
        if (filters.subject) {
            const subjectsToFilter = Array.isArray(filters.subject) ? filters.subject : [filters.subject];
            filteredSubjects = filteredSubjects.filter(subject =>
                subjectsToFilter.some(subjFilter => subject.name.startsWith(subjFilter))
            );
        }

        // Filter subjects that have activities linked to specific students
        if (filters.student) {
            const studentsToFilter = Array.isArray(filters.student) ? filters.student : [filters.student];
            filteredSubjects = filteredSubjects.filter(subject =>
                subject.students.some(student =>
                    studentsToFilter.some(sFilter => student.name.startsWith(sFilter))
                )
            );
        }

        // Filter subjects that have activities linked to specific teachers
        if (filters.teacher) {
            const teachersToFilter = Array.isArray(filters.teacher) ? filters.teacher : [filters.teacher];
            filteredSubjects = filteredSubjects.filter(subject =>
                subject.teachers.some(teacher =>
                    teachersToFilter.some(tFilter => teacher.name.startsWith(tFilter))
                )
            );
        }

        // Filter subjects that do NOT have activities with ignored IDs
        if (filters.ignored) {
            const idsToIgnore = Array.isArray(filters.ignored) ? filters.ignored : [filters.ignored];
            filteredSubjects = filteredSubjects.filter(subject =>
                subject.activities.some(activity =>
                    !idsToIgnore.some(idIgnore => activity.id.startsWith(idIgnore))
                )
            );
        }


        return filteredSubjects;
    }

    public getStudents(filters: {
        student?: string | string[];
    } = {}): Year[] {
        // Implement filtering logic based on the studentsList
        if (!this.studentsList) return [];
        let filteredStudents = this.studentsList.students;

        // Apply filters...
        if (filters.student) {
            const studentsToFilter = Array.isArray(filters.student) ? filters.student : [filters.student];
            filteredStudents = filteredStudents.filter(student =>
                studentsToFilter.some(sFilter => student.name.startsWith(sFilter))
            );
        }

        return filteredStudents;
    }

    public getTeachers(filters: {
        student?: string | string[];
        teacher?: string | string[];
    } = {}): Teacher[] {
        // Implement filtering logic based on the teachersList
        if (!this.teachersList) return [];
        let filteredTeachers = this.teachersList.teachers;

        // Apply filters...
        if (filters.teacher) {
            const teachersToFilter = Array.isArray(filters.teacher) ? filters.teacher : [filters.teacher];
            filteredTeachers = filteredTeachers.filter(teacher =>
                teachersToFilter.some(tFilter => teacher.name.startsWith(tFilter))
            );
        }

        // Filter teachers that teach specific students sets
        if (filters.student) {
            const studentsToFilter = Array.isArray(filters.student) ? filters.student : [filters.student];
            filteredTeachers = filteredTeachers.filter(teacher =>
                teacher.students.some(student =>
                    studentsToFilter.some(sFilter => student.name.startsWith(sFilter))
                )
            );
        }

        return filteredTeachers;
    }


    public hasActivitiesActive(filters: {
        subject?: string | string[];
        student?: string | string[];
        teacher?: string | string[];
        activityId?: string | string[];
        ignored?: string | string[];
        tag?: string | string[];
        minActivities?: number;
    } = {}): boolean {
        // Implement logic to check if there are active activities matching filters
        const activities = this.getActivities({ ...filters, active: true });
        const minActivities = filters.minActivities !== undefined ? filters.minActivities : 1;
        return activities.length >= minActivities;
    }

    // Add other helper methods from Python LoadData as needed
    // public activityIdsStudent(student: string): string[] { ... }
    // public activityIdsSubject(subject: string): string[] { ... }
    // ...
}

export default LoadDataFull;