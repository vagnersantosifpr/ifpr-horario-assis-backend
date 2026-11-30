// src/models/Hour.ts

/**
 * Represents a time slot (hour interval).
 */
class Hour {
    name: string;
    longName: string;

    /**
     * Creates an instance of Hour.
     * @param name The short name of the hour (e.g., "07:30 - 08:20").
     * @param longName The long name of the hour (defaults to name if not provided).
     */
    constructor(name: string, longName: string = "") {
        this.name = name;
        // Replicando a lógica do Python: se longName for vazio, usa o name
        this.longName = longName === "" ? name : longName;
    }
}

export default Hour;