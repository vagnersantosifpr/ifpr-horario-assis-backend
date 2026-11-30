// src/models/XMLTag.ts

/**
 * Base class for all objects that can be represented as an XML tag.
 * Provides helper methods for XML generation.
 */
class XMLTag {
    xmlTag: string;
    multLine: boolean;

    /**
     * Creates an instance of XMLTag.
     * @param xmlTag The name of the XML tag.
     * @param multLine Whether the tag content should be on multiple lines (defaults to true).
     */
    constructor(xmlTag: string, multLine: boolean = true) {
        this.xmlTag = xmlTag;
        this.multLine = multLine;
    }

    /**
     * Generates the XML string for the tag and its content.
     * @param extras Additional XML content strings to include inside the tag.
     * @param ident The indentation level (number of tabs).
     * @returns The XML string.
     */
    getXML(extras: string[] = [], ident: number = 0): string {
        const xml: string[] = [];
        xml.push(this.begin(ident));
        for (const e of extras) {
            xml.push(e);
        }
        xml.push(this.end(ident));
        return xml.join(this.separator());
    }

    /**
     * Generates the opening tag string.
     * @param ident The indentation level.
     * @returns The opening tag string.
     */
    begin(ident: number = 0): string {
        return this.s(ident) + `<${this.xmlTag}>`;
    }

    /**
     * Generates the closing tag string.
     * @param ident The indentation level.
     * @returns The closing tag string.
     */
    end(ident: number = 0): string {
        return this.s(ident) + `</${this.xmlTag}>`;
    }

    /**
     * Returns the separator string based on multLine property.
     * @returns The separator string ("\n" or "").
     */
    separator(): string {
        return this.multLine ? "\n" : "";
    }

    /**
     * Generates the indentation string.
     * @param ident The indentation level.
     * @returns The indentation string.
     */
    s(ident: number = 0): string {
        return (this.multLine ? "    " : "").repeat(ident);
    }

    /**
     * Helper to wrap a value in an XML tag.
     * @param tag The inner tag name.
     * @param value The value to wrap.
     * @returns The wrapped XML string.
     */
    wapperXml(tag: string, value: any): string {
        const v = typeof value === 'boolean' ? String(value).toLowerCase() : String(value);
        return `<${tag}>${v}</${tag}>`;
    }
}

export default XMLTag;