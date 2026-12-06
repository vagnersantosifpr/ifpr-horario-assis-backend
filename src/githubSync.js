// src/githubSync.js
const { Octokit } = require('@octokit/rest');
const fs = require('fs').promises;
const path = require('path');
const { gerarMdxTurmas } = require('../mdx-generators/turmas.js');
const { gerarMdxSalas } = require('../mdx-generators/salas.js');
const { gerarMdxDocentes } = require('../mdx-generators/docentes.js');

/**
 * Gera e sincroniza arquivos MDX de turmas, salas e docentes diretamente para um repositório GitHub via Octokit.
 */
async function syncMdxToGitHub(db, campusId, semestre, githubConfig) {
    const {
        token,
        owner,
        repo,
        branch = 'main',
        targetPath = 'docs/horarios',
        commitMessage = 'Update MDX timetables automatically from backend'
    } = githubConfig;

    if (!token || !owner || !repo) {
        throw new Error('Configuração do GitHub incompleta (token, owner e repo são obrigatórios).');
    }

    const octokit = new Octokit({ auth: token });

    console.log(`[GitHub Sync] Iniciando geração e upload para ${owner}/${repo}/${targetPath} (Branch: ${branch})...`);

    const filesToCommit = [];

    // 1. Gerar Turmas
    try {
        const turmasList = await db.collection('turmas').find({ campusId, semestre }).toArray();
        for (const turmaDoc of turmasList) {
            const turmaName = turmaDoc.Year;
            const horarios = await db.collection('horarios').find({ campusId, semestre, 'Students Sets': turmaName }).toArray();
            
            // Simular estrutura de dados para o gerador mdx existente
            const weekClasses = {};
            const dias = ["Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira"];
            dias.forEach(d => { weekClasses[d] = []; });

            horarios.forEach(h => {
                if (weekClasses[h.Day]) {
                    weekClasses[h.Day].push({
                        time: h.Hour,
                        subject: h.Subject,
                        teacher: h.Teachers,
                        room: h.Room
                    });
                }
            });

            const dataObj = {
                title: `Horário - ${turmaName}`,
                weekClasses,
                time: [
                    { time: "07:30 - 08:20", size: 50 }, { time: "08:20 - 09:10", size: 50 },
                    { time: "09:25 - 10:15", size: 50 }, { time: "10:15 - 11:05", size: 50 },
                    { time: "11:05 - 11:55", size: 50 }, { time: "13:10 - 14:00", size: 50 },
                    { time: "14:00 - 14:50", size: 50 }, { time: "15:05 - 15:55", size: 50 },
                    { time: "15:55 - 16:45", size: 50 }, { time: "16:45 - 17:35", size: 50 },
                    { time: "19:00 - 19:50", size: 50 }, { time: "19:50 - 20:40", size: 50 },
                    { time: "21:00 - 21:50", size: 50 }, { time: "21:50 - 22:40", size: 50 }
                ]
            };

            const slug = turmaName.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
            const mdxContent = `---
slug: /turma/${slug}
sidebar_label: ${turmaName}
---
import { Grid } from "@site/src/components/Grid";
import BrowserOnly from "@docusaurus/BrowserOnly";

export const data = ${JSON.stringify(dataObj, null, 2)}

# ${turmaName}

<div>
  {
    <BrowserOnly>
      {() => (
        <Grid
          title={data.title}
          weekClasses={data.weekClasses}
          time={data.time}
        />
      )}
    </BrowserOnly>
  }
</div>
`;
            filesToCommit.push({
                path: `${targetPath}/turmas/${slug}.mdx`,
                content: mdxContent
            });
        }
    } catch (err) {
        console.warn('[GitHub Sync] Aviso ao gerar turmas:', err.message);
    }

    // 2. Gerar Salas
    try {
        const salasList = await db.collection('staging_salas').find({ campusId, semestre }).toArray();
        for (const sala of salasList) {
            const salaName = sala.Room;
            const slug = salaName.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
            const horarios = await db.collection('horarios').find({ campusId, semestre, Room: salaName }).toArray();
            
            const weekClasses = {};
            const dias = ["Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira"];
            dias.forEach(d => { weekClasses[d] = []; });

            horarios.forEach(h => {
                if (weekClasses[h.Day]) {
                    weekClasses[h.Day].push({
                        time: h.Hour,
                        subject: h.Subject,
                        teacher: h.Teachers,
                        turma: h['Students Sets']
                    });
                }
            });

            const mdxContent = `---
slug: /sala/${slug}
sidebar_label: ${salaName}
---
# Sala: ${salaName}
`;
            filesToCommit.push({
                path: `${targetPath}/salas/${slug}.mdx`,
                content: mdxContent
            });
        }
    } catch (err) {
        console.warn('[GitHub Sync] Aviso ao gerar salas:', err.message);
    }

    // 3. Gerar Docentes
    try {
        const docentesList = await db.collection('staging_professores').find({ campusId, semestre }).toArray();
        for (const doc of docentesList) {
            const docName = doc.Teacher;
            const slug = docName.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
            const mdxContent = `---
slug: /docente/${slug}
sidebar_label: ${docName}
---
# Professor(a): ${docName}
`;
            filesToCommit.push({
                path: `${targetPath}/docentes/${slug}.mdx`,
                content: mdxContent
            });
        }
    } catch (err) {
        console.warn('[GitHub Sync] Aviso ao gerar docentes:', err.message);
    }

    if (filesToCommit.length === 0) {
        throw new Error('Nenhum arquivo MDX gerado para sincronização. Verifique se há dados cadastrados para o semestre.');
    }

    console.log(`[GitHub Sync] Total de arquivos prontos para commit: ${filesToCommit.length}. Enviando para GitHub...`);

    // Obter reference tree atual para commit via Git Data API
    let latestCommitSha;
    let baseTreeSha;

    try {
        const refData = await octokit.git.getRef({
            owner,
            repo,
            ref: `heads/${branch}`
        });
        latestCommitSha = refData.data.object.sha;

        const commitData = await octokit.git.getCommit({
            owner,
            repo,
            commit_sha: latestCommitSha
        });
        baseTreeSha = commitData.data.tree.sha;
    } catch (err) {
        throw new Error(`Falha ao acessar o repositório GitHub '${owner}/${repo}' na branch '${branch}': ${err.message}`);
    }

    // Criar blobs para cada arquivo
    const tree = await Promise.all(
        filesToCommit.map(async file => {
            const blob = await octokit.git.createBlob({
                owner,
                repo,
                content: Buffer.from(file.content).toString('base64'),
                encoding: 'base64'
            });
            return {
                path: file.path,
                mode: '100644',
                type: 'blob',
                sha: blob.data.sha
            };
        })
    );

    // Criar nova árvore
    const newTree = await octokit.git.createTree({
        owner,
        repo,
        base_tree: baseTreeSha,
        tree
    });

    // Criar commit
    const newCommit = await octokit.git.createCommit({
        owner,
        repo,
        message: `${commitMessage} [Semestre: ${semestre}]`,
        tree: newTree.data.sha,
        parents: [latestCommitSha]
    });

    // Atualizar reference da branch
    await octokit.git.updateRef({
        owner,
        repo,
        ref: `heads/${branch}`,
        sha: newCommit.data.sha
    });

    return {
        success: true,
        filesCount: filesToCommit.length,
        commitSha: newCommit.data.sha,
        branch
    };
}

module.exports = { syncMdxToGitHub };
