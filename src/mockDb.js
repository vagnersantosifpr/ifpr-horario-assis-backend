// src/mockDb.js
// In-memory MongoDB mock fallback for AI Studio environment
const { ObjectId } = require('mongodb');

function matchQuery(doc, query) {
    if (!query || Object.keys(query).length === 0) return true;

    for (const key of Object.keys(query)) {
        if (key === '$or') {
            const orConditions = query['$or'];
            if (!Array.isArray(orConditions)) continue;
            const matchesAny = orConditions.some(cond => matchQuery(doc, cond));
            if (!matchesAny) return false;
            continue;
        }

        if (key === '$and') {
            const andConditions = query['$and'];
            if (!Array.isArray(andConditions)) continue;
            const matchesAll = andConditions.every(cond => matchQuery(doc, cond));
            if (!matchesAll) return false;
            continue;
        }

        const condition = query[key];
        const docVal = doc[key];

        if (condition instanceof RegExp) {
            if (!condition.test(String(docVal || ''))) return false;
            continue;
        }

        if (condition !== null && typeof condition === 'object' && !ObjectId.isValid(condition)) {
            // Operator checks
            if ('$in' in condition) {
                const list = condition['$in'];
                if (Array.isArray(docVal)) {
                    if (!docVal.some(item => list.includes(item))) return false;
                } else {
                    if (!list.includes(docVal)) return false;
                }
            }
            if ('$nin' in condition) {
                const list = condition['$nin'];
                if (list.includes(docVal)) return false;
            }
            if ('$ne' in condition) {
                const notVal = condition['$ne'];
                if (String(docVal) === String(notVal)) return false;
            }
            if ('$gt' in condition) {
                if (!(docVal > condition['$gt'])) return false;
            }
            if ('$gte' in condition) {
                if (!(docVal >= condition['$gte'])) return false;
            }
            if ('$lt' in condition) {
                if (!(docVal < condition['$lt'])) return false;
            }
            if ('$lte' in condition) {
                if (!(docVal <= condition['$lte'])) return false;
            }
            if ('$exists' in condition) {
                const exists = docVal !== undefined;
                if (Boolean(condition['$exists']) !== exists) return false;
            }
            if ('$regex' in condition) {
                const flags = condition['$options'] || '';
                const regex = condition['$regex'] instanceof RegExp
                    ? condition['$regex']
                    : new RegExp(condition['$regex'], flags);
                if (!regex.test(String(docVal || ''))) return false;
            }
            continue;
        }

        // Direct equality comparison (supporting ObjectId string comparison)
        if (ObjectId.isValid(condition) || ObjectId.isValid(docVal)) {
            if (String(docVal) !== String(condition)) return false;
        } else if (Array.isArray(docVal)) {
            if (!docVal.includes(condition)) return false;
        } else if (docVal !== condition) {
            return false;
        }
    }

    return true;
}

class InMemoryCursor {
    constructor(docs) {
        this.docs = docs;
    }

    sort(sortSpec) {
        if (!sortSpec) return this;
        const keys = Object.keys(sortSpec);
        this.docs.sort((a, b) => {
            for (const key of keys) {
                const dir = sortSpec[key];
                const valA = a[key];
                const valB = b[key];
                if (valA < valB) return dir === 1 ? -1 : 1;
                if (valA > valB) return dir === 1 ? 1 : -1;
            }
            return 0;
        });
        return this;
    }

    project(projSpec) {
        if (!projSpec) return this;
        this.docs = this.docs.map(doc => {
            const res = {};
            const keys = Object.keys(projSpec);
            const isExclusion = keys.every(k => projSpec[k] === 0);
            if (isExclusion) {
                Object.assign(res, doc);
                for (const k of keys) {
                    delete res[k];
                }
            } else {
                for (const k of keys) {
                    if (projSpec[k] === 1) res[k] = doc[k];
                }
                if (projSpec._id !== 0 && doc._id) res._id = doc._id;
            }
            return res;
        });
        return this;
    }

    limit(n) {
        if (typeof n === 'number' && n >= 0) {
            this.docs = this.docs.slice(0, n);
        }
        return this;
    }

    async toArray() {
        return JSON.parse(JSON.stringify(this.docs));
    }
}

class MockCollection {
    constructor(name, initialDocs = []) {
        this.name = name;
        this.docs = [...initialDocs];
    }

    find(query = {}, options = {}) {
        const matches = this.docs.filter(d => matchQuery(d, query));
        const cursor = new InMemoryCursor(matches);
        if (options.projection) cursor.project(options.projection);
        if (options.sort) cursor.sort(options.sort);
        return cursor;
    }

    async findOne(query = {}, options = {}) {
        const doc = this.docs.find(d => matchQuery(d, query));
        if (!doc) return null;
        const res = JSON.parse(JSON.stringify(doc));
        if (options.projection) {
            const cursor = new InMemoryCursor([res]);
            cursor.project(options.projection);
            const [projected] = await cursor.toArray();
            return projected;
        }
        return res;
    }

    async insertOne(doc) {
        const newDoc = { ...doc };
        if (!newDoc._id) {
            newDoc._id = new ObjectId();
        }
        this.docs.push(newDoc);
        return { acknowledged: true, insertedId: newDoc._id };
    }

    async insertMany(docs) {
        const insertedIds = {};
        const newDocs = docs.map((d, i) => {
            const doc = { ...d };
            if (!doc._id) doc._id = new ObjectId();
            insertedIds[i] = doc._id;
            return doc;
        });
        this.docs.push(...newDocs);
        return { acknowledged: true, insertedCount: newDocs.length, insertedIds };
    }

    async updateOne(query, update, options = {}) {
        let index = this.docs.findIndex(d => matchQuery(d, query));
        if (index === -1) {
            if (options.upsert) {
                const newDoc = { ...query };
                if (update.$set) Object.assign(newDoc, update.$set);
                if (update.$setOnInsert) Object.assign(newDoc, update.$setOnInsert);
                if (update.$inc) {
                    for (const key in update.$inc) {
                        newDoc[key] = (Number(newDoc[key]) || 0) + Number(update.$inc[key]);
                    }
                }
                if (update.$push) {
                    for (const key in update.$push) {
                        newDoc[key] = [update.$push[key]];
                    }
                }
                if (!newDoc._id) newDoc._id = new ObjectId();
                this.docs.push(newDoc);
                return { matchedCount: 0, modifiedCount: 1, upsertedId: newDoc._id };
            }
            return { matchedCount: 0, modifiedCount: 0 };
        }

        const doc = this.docs[index];
        if (update.$set) {
            Object.assign(doc, update.$set);
        }
        if (update.$inc) {
            for (const key in update.$inc) {
                doc[key] = (Number(doc[key]) || 0) + Number(update.$inc[key]);
            }
        }
        if (update.$addToSet) {
            for (const key in update.$addToSet) {
                if (!Array.isArray(doc[key])) doc[key] = [];
                const val = update.$addToSet[key];
                if (!doc[key].includes(val)) doc[key].push(val);
            }
        }
        if (update.$push) {
            for (const key in update.$push) {
                if (!Array.isArray(doc[key])) doc[key] = [];
                doc[key].push(update.$push[key]);
            }
        }
        return { matchedCount: 1, modifiedCount: 1 };
    }

    async updateMany(query, update) {
        let modifiedCount = 0;
        for (const doc of this.docs) {
            if (matchQuery(doc, query)) {
                if (update.$set) Object.assign(doc, update.$set);
                modifiedCount++;
            }
        }
        return { matchedCount: modifiedCount, modifiedCount };
    }

    async deleteOne(query) {
        const idx = this.docs.findIndex(d => matchQuery(d, query));
        if (idx !== -1) {
            this.docs.splice(idx, 1);
            return { deletedCount: 1 };
        }
        return { deletedCount: 0 };
    }

    async deleteMany(query) {
        const before = this.docs.length;
        this.docs = this.docs.filter(d => !matchQuery(d, query));
        return { deletedCount: before - this.docs.length };
    }

    async distinct(field, query = {}) {
        const matching = this.docs.filter(d => matchQuery(d, query));
        const set = new Set();
        for (const d of matching) {
            const val = d[field];
            if (val !== undefined && val !== null) {
                if (Array.isArray(val)) {
                    val.forEach(v => set.add(v));
                } else {
                    set.add(val);
                }
            }
        }
        return Array.from(set);
    }

    async countDocuments(query = {}) {
        return this.docs.filter(d => matchQuery(d, query)).length;
    }

    async bulkWrite(operations) {
        let modifiedCount = 0;
        let insertedCount = 0;
        let deletedCount = 0;

        for (const op of operations) {
            if (op.updateOne) {
                const res = await this.updateOne(op.updateOne.filter, op.updateOne.update, op.updateOne.upsert);
                modifiedCount += res.modifiedCount;
            } else if (op.insertOne) {
                await this.insertOne(op.insertOne.document);
                insertedCount++;
            } else if (op.deleteOne) {
                const res = await this.deleteOne(op.deleteOne.filter);
                deletedCount += res.deletedCount;
            }
        }

        return { modifiedCount, insertedCount, deletedCount };
    }

    aggregate(pipeline) {
        let current = JSON.parse(JSON.stringify(this.docs));

        for (const stage of pipeline) {
            if (stage.$match) {
                current = current.filter(d => matchQuery(d, stage.$match));
            } else if (stage.$project) {
                current = current.map(d => {
                    const res = {};
                    for (const k in stage.$project) {
                        const rule = stage.$project[k];
                        if (rule === 1) {
                            res[k] = d[k];
                        } else if (rule === 0) {
                            // skip
                        } else if (typeof rule === 'string' && rule.startsWith('$')) {
                            res[k] = d[rule.slice(1)];
                        } else if (typeof rule === 'object' && rule.$substr) {
                            const [fieldRef, start, len] = rule.$substr;
                            const str = String(d[fieldRef.replace('$', '')] || '');
                            res[k] = str.substr(start, len);
                        } else if (typeof rule === 'object' && rule.$toString) {
                            res[k] = String(d[rule.$toString.replace('$', '')] || '');
                        }
                    }
                    if (stage.$project._id !== 0 && d._id && !res._id) {
                        res._id = d._id;
                    }
                    return res;
                });
            } else if (stage.$group) {
                const groups = new Map();
                const idExpr = stage.$group._id;
                current.forEach(item => {
                    let groupKey;
                    if (typeof idExpr === 'string' && idExpr.startsWith('$')) {
                        groupKey = item[idExpr.slice(1)];
                    } else {
                        groupKey = item._id;
                    }
                    if (!groups.has(groupKey)) {
                        groups.set(groupKey, []);
                    }
                    groups.get(groupKey).push(item);
                });
                current = Array.from(groups.entries()).map(([k, items]) => ({
                    _id: k,
                    count: items.length
                }));
            } else if (stage.$count) {
                const countField = stage.$count;
                current = [{ [countField]: current.length }];
            }
        }

        return new InMemoryCursor(current);
    }
}

class InMemoryDb {
    constructor() {
        this.collections = new Map();
        this.initSeedData();
    }

    collection(name) {
        if (!this.collections.has(name)) {
            this.collections.set(name, new MockCollection(name));
        }
        return this.collections.get(name);
    }

    initSeedData() {
        // Initial Campi
        const campusId = 'assis-chateaubriand';
        const defaultCampus = {
            _id: new ObjectId(),
            slug: campusId,
            nome: 'Campus Assis Chateaubriand',
            sigla: 'ASSIS',
            cidade: 'Assis Chateaubriand',
            criadoPorEmail: 'vagner.simoes@ifpr.edu.br',
            acessoExclusivoEmail: null,
            membros: [
                { email: 'vagner.simoes@ifpr.edu.br', role: 'admin_campus', cursosGerenciados: [] },
                { email: 'coens.assis@ifpr.edu.br', role: 'admin_campus', cursosGerenciados: [] },
            ],
            turnos: ['diurno', 'noturno'],
            horariosGrade: {
                diurno: ['07:30 - 08:20', '08:20 - 09:10', '09:25 - 10:15', '10:15 - 11:05', '11:05 - 11:55', '13:10 - 14:00', '14:00 - 14:50', '15:05 - 15:55', '15:55 - 16:45', '16:45 - 17:35'],
                noturno: ['19:00 - 19:50', '19:50 - 20:40', '21:00 - 21:50', '21:50 - 22:40']
            },
            semestres: ['2026.1', '2025.2', '2025.1'],
            semestreAtivo: '2026.1',
            publico: true,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const campiCol = new MockCollection('campi', [defaultCampus]);
        this.collections.set('campi', campiCol);

        // Semestres
        const semestres = [
            { _id: new ObjectId(), campusId, nome: '2026.1', createdAt: new Date() },
            { _id: new ObjectId(), campusId, nome: '2025.2', createdAt: new Date() },
            { _id: new ObjectId(), campusId, nome: '2025.1', createdAt: new Date() }
        ];
        this.collections.set('semestres', new MockCollection('semestres', semestres));

        // Turmas
        const turmasList = [
            '1-INFO', '2-INFO', '3-INFO',
            '1-ELETRO', '2-ELETRO', '3-ELETRO',
            '1-ADS', '2-ADS', '3-ADS', '4-ADS', '5-ADS'
        ];
        const turmasDocs = turmasList.map(Year => ({
            _id: new ObjectId(),
            Year,
            Comments: '',
            campusId,
            semestre: '2026.1'
        }));
        this.collections.set('turmas', new MockCollection('turmas', turmasDocs));

        // Horários de exemplo
        const horariosExemplo = [
            {
                _id: new ObjectId(),
                campusId,
                semestre: '2026.1',
                Day: 'Segunda-Feira',
                Hour: '07:30 - 08:20',
                'Students Sets': '1-INFO',
                Subject: 'Fundamentos de Informática',
                Teachers: 'Vagner Simoes',
                Room: 'Laboratório de Informática A'
            },
            {
                _id: new ObjectId(),
                campusId,
                semestre: '2026.1',
                Day: 'Segunda-Feira',
                Hour: '08:20 - 09:10',
                'Students Sets': '1-INFO',
                Subject: 'Fundamentos de Informática',
                Teachers: 'Vagner Simoes',
                Room: 'Laboratório de Informática A'
            },
            {
                _id: new ObjectId(),
                campusId,
                semestre: '2026.1',
                Day: 'Terça-Feira',
                Hour: '09:25 - 10:15',
                'Students Sets': '2-INFO',
                Subject: 'Banco de Dados',
                Teachers: 'Ricardo Coens',
                Room: 'Laboratório de Computação Aplicada'
            },
            {
                _id: new ObjectId(),
                campusId,
                semestre: '2026.1',
                Day: 'Quarta-Feira',
                Hour: '10:15 - 11:05',
                'Students Sets': '1-ADS',
                Subject: 'Programação Web I',
                Teachers: 'Vagner Simoes',
                Room: 'Laboratório de Informática B'
            }
        ];
        this.collections.set('horarios', new MockCollection('horarios', horariosExemplo));

        // Atividades
        const atividadesExemplo = [
            {
                _id: new ObjectId(),
                campusId,
                'Subject': 'Fundamentos de Informática',
                'Students Sets': '1-INFO',
                'Total Duration': 2
            },
            {
                _id: new ObjectId(),
                campusId,
                'Subject': 'Banco de Dados',
                'Students Sets': '2-INFO',
                'Total Duration': 2
            },
            {
                _id: new ObjectId(),
                campusId,
                'Subject': 'Programação Web I',
                'Students Sets': '1-ADS',
                'Total Duration': 2
            }
        ];
        this.collections.set('atividades', new MockCollection('atividades', atividadesExemplo));

        // Professores
        const professoresList = ['Vagner Simoes', 'Ricardo Coens', 'Carlos Silva', 'Ana Paula', 'Marcos Lima'];
        const professoresDocs = professoresList.map(Teacher => ({
            _id: new ObjectId(),
            Teacher,
            Comments: '',
            campusId,
            semestre: '2026.1'
        }));
        this.collections.set('professores', new MockCollection('professores', professoresDocs));

        // Regras
        this.collections.set('regras', new MockCollection('regras', []));
        this.collections.set('logs_alteracoes', new MockCollection('logs_alteracoes', []));
    }
}

function createInMemoryDb() {
    return new InMemoryDb();
}

module.exports = {
    createInMemoryDb,
    InMemoryDb,
    MockCollection
};
