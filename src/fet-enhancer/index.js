//fet-enhancer/index.js

const { buildConstraintsFromConfig }  = require('../novobuilder.js');
const { LoadDataFull } = require('../data/LoadDataFull.js');
// ... outras importações

// Suas funções de pré-processamento (removeInterval...) permanecem as mesmas

// --- FUNÇÃO PRINCIPAL EXPORTÁVEL ---
async function aprimorarConteudoFet(originalFileContent) {
    try {
        // A função não lê mais o arquivo, ela o recebe como argumento.
        // A classe LoadDataFull precisa ser adaptada para aceitar conteúdo em vez de um caminho de arquivo.
        const dataLoader = new LoadDataFull(originalFileContent, 'content'); // Adicionamos um segundo argumento para indicar o modo
        await dataLoader.load();

        const newConstraints = await buildConstraintsFromConfig(dataLoader);

        // Pré-processamento do XML
        let cleanedFileContent = originalFileContent;
        // cleanedFileContent = removeIntervalFromHoursList(cleanedFileContent);
        // ... chame suas outras funções de limpeza aqui ...

        const newConstraintsXml = newConstraints.map(c => c.getXML()).join('\n');
        const insertionPoint = '</Time_Constraints_List>';
        
        if (!cleanedFileContent.includes(insertionPoint)) {
            throw new Error("Tag </Time_Constraints_List> não encontrada no arquivo base.");
        }

        const updatedFileContent = cleanedFileContent.replace(insertionPoint, `\n${newConstraintsXml}\n${insertionPoint}`);

        // Retorna o conteúdo aprimorado e um changelog
        return {
            xmlContent: updatedFileContent,
            changelog: newConstraints.map(c => `Regra customizada '${c.constructor.name}' gerada.`)
        };

    } catch (error) {
        console.error("Erro durante o aprimoramento:", error);
        throw error; // Lança o erro para a rota da API capturar
    }
}

// 2. Exporta a função usando module.exports
module.exports = { aprimorarConteudoFet };
