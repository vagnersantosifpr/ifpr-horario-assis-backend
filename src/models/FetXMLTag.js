"use strict";
// src/models/FetXMLTag.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const XMLTag_1 = __importDefault(require("./XMLTag")); // Assuming XMLTag.ts exists
/**
 * Base class for XML tags commonly found in FET files (like Activity, Constraint tags).
 * Adds Active and Comments properties.
 */
class FetXMLTag extends XMLTag_1.default {
    /**
     * Creates an instance of FetXMLTag.
     * @param xmlTag The name of the XML tag.
     * @param active Whether the element is active (defaults to true).
     * @param comments Additional comments (defaults to "").
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag, active = true, comments = "", multLine = true) {
        super(xmlTag, multLine);
        this.active = active;
        this.comments = comments;
    }
    /**
     * Generates the XML string, including Active and Comments tags.
     * @param extras Additional XML content strings.
     * @param ident The indentation level.
     * @returns The XML string.
     */
    getXML(extras = [], ident = 0) {
        const xml = [];
        for (const e of extras) {
            xml.push(e);
        }
        // Add Active and Comments tags with indentation relative to the parent tag's content
        xml.push(this.s(ident + 1) + this.wapperXml("Active", this.active));
        xml.push(this.s(ident + 1) + this.wapperXml("Comments", this.comments));
        return super.getXML(xml, ident);
    }
}
exports.default = FetXMLTag;
