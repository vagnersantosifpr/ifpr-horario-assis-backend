# Manual Completo de Integração Frontend — IFPR Horários FET Backend

> Guia definitivo para desenvolvedores Frontend consumirem todos os endpoints da API (52 rotas no total), com regras de autenticação, isolamento multi-campus, contratos de request/response, códigos de erro e exemplos em TypeScript/React.

---

## 1. Visão Geral e URLs

- **Base URL (produção/Render):** definida pela variável `VITE_API_URL` no frontend (ex.: `https://seu-backend.onrender.com`).
- **Base URL (local):** `http://localhost:3000`.
- **Documentação interativa (UI):** `GET /`
- **Catálogo JSON da API:** `GET /api/docs`
- **CORS:** origens liberadas por padrão: `https://permuta-horario-ifpr-assis.vercel.app`, `http://localhost:3000`, `http://localhost:5173`, subdomínios `https://*.run.app` e qualquer origem extra configurada em `ALLOWED_ORIGINS` no servidor.
- **Rate Limit:** `500` requisições por IP a cada `15 minutos` (`RateLimit-*` nos headers de resposta).
- **Limite de upload:** `15 MB` por arquivo (`.fet` ou `.csv`).

---

## 2. Autenticação, RBAC e Cabeçalhos Obrigatórios

O backend utiliza **Firebase Authentication (ID Token)** com domínio restrito a `@ifpr.edu.br` verificado.

### Cabeçalhos padrão

```http
Authorization: Bearer <FIREBASE_ID_TOKEN>
X-Campus-Id: <slug-do-campus>
Content-Type: application/json
```

> **Atenção:** Para uploads `multipart/form-data`, **não** defina `Content-Type` manualmente — deixe o navegador gerar o `boundary` automaticamente.

### Níveis de Acesso

| Nível | Como funciona |
| --- | --- |
| **Pública** | Não exige token nem `X-Campus-Id`. |
| **Leitura Campus** | Com token: valida acesso ao campus via Firebase. Sem token: só funciona para campi com `publico: true`, `acessoExclusivoEmail: null` (e bloqueia `assis-chateaubriand` se `LOCK_ASSIS=true`). |
| **Autenticado** | Exige `Authorization: Bearer <token>` com e-mail `@ifpr.edu.br` verificado. Não exige campus prévio. |
| **Campus (Membro)** | Exige token `@ifpr.edu.br` + vínculo ao campus (`criadoPorEmail` ou `membros[]`). |
| **Admin Campus** | Exige token `@ifpr.edu.br` + papel `admin_campus` no campus (criador, `ASSIS_EXCLUSIVE_EMAIL` ou membro com `role: "admin_campus"`). |

### Respostas de erro comuns

| Status | Significado | Ação recomendada no Frontend |
| --- | --- | --- |
| `400` | Parâmetro obrigatório ausente ou formato inválido | Exibir mensagem `data.error` ao usuário |
| `401` | Token ausente, inválido ou expirado | Renovar ID Token (`getIdToken(true)`) ou redirecionar para login |
| `403` | E-mail fora de `@ifpr.edu.br`, sem permissão de admin ou campus privado | Exibir aviso de acesso negado |
| `404` com `code: "CAMPUS_NOT_REGISTERED"` | Usuário logado ainda não possui campus vinculado | Abrir tela/wizard de cadastro de campus (`POST /api/campi`) |
| `409` | Conflito (ex.: slug de campus já existe) | Solicitar outro valor |
| `429` | Limite de requisições atingido | Aguardar alguns minutos antes de tentar novamente |
| `501` | Rota legada em disco indisponível | Usar `POST /api/gerar-mdx-memoria/:semestre` |
| `503` | Banco de dados indisponível | Mostrar estado de retry |

---

## 3. Cliente HTTP Recomendado (TypeScript / React)

```ts
// src/services/apiClient.ts
import { getAuth } from 'firebase/auth';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

let activeCampusId = '';
export function setActiveCampusId(slug: string) {
  activeCampusId = slug.trim().toLowerCase();
}

export async function apiFetch<T = any>(
  path: string,
  options: RequestInit & { requireAuth?: boolean; campusId?: string } = {}
): Promise<T> {
  const { requireAuth = true, campusId, headers: customHeaders, body, ...rest } = options;
  const headers = new Headers(customHeaders || {});

  const user = getAuth().currentUser;
  if (user) {
    const token = await user.getIdToken();
    headers.set('Authorization', `Bearer ${token}`);
  } else if (requireAuth) {
    throw new Error('Usuário não autenticado.');
  }

  const slug = (campusId || activeCampusId || '').trim().toLowerCase();
  if (slug) {
    headers.set('X-Campus-Id', slug);
  }

  if (body && !(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE}${path}`, { ...rest, headers, body });

  if (!res.ok) {
    let payload: any = {};
    try { payload = await res.json(); } catch {}
    const err: any = new Error(payload.error || payload.message || `Erro HTTP ${res.status}`);
    err.status = res.status;
    err.code = payload.code;
    err.payload = payload;
    throw err;
  }

  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  if (ct.includes('application/zip')) return (await res.blob()) as unknown as T;
  return (await res.text()) as unknown as T;
}
```

### Fluxo de Inicialização Pós-Login

1. Autentique com Firebase Google Sign-In (restrição `@ifpr.edu.br`).
2. Chame `POST /api/acessos` com `{ tipo: 'login' }` (enviando o `Bearer` token) para registrar o acesso no MongoDB.
3. Chame `GET /api/campi/meu-campus`:
   - Se `200`: salve `campus.slug` via `setActiveCampusId(campus.slug)` e use `campus.semestreAtivo`, `campus.repositorio`, `campus.versaoHorario`/`campus.subpastaVersao`.
   - Se `404` com `code === 'CAMPUS_NOT_REGISTERED'`: encaminhe para o cadastro (`POST /api/campi`).
4. Carregue `GET /api/semestres`, `GET /api/turmas` e `GET /api/professores?semestre=<semestre>`.
5. Para encerrar a sessão, envie `POST /api/acessos` com `{ tipo: 'logout' }` antes do `signOut()`.

---

## 4. Referência Completa de Endpoints (52 Rotas)

### 4.1 Sistema & Documentação

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| `GET` | `/` | Pública | Interface HTML de documentação, manual integrado e sandbox interativo. |
| `GET` | `/api/docs` | Pública | Catálogo JSON completo de endpoints e configuração da API. |
| `GET` | `/api/manual` | Pública | Este manual completo em Markdown (`?download=1` para baixar o arquivo). |
| `GET` | `/api/health` | Pública | Status do serviço, `uptime` e `timestamp`. |
| `GET` | `/api/test` | Pública | Smoke-test rápido de conectividade. |

---

### 4.2 Campi & Semestres

| Método | Rota | Acesso | Query / Body | Retorno |
| --- | --- | --- | --- | --- |
| `GET` | `/api/campi/publicos` | Pública | — | Array de campi públicos (`slug`, `nome`, `sigla`, `cidade`, `semestreAtivo`). |
| `GET` | `/api/campi/meu-campus` | Autenticado | — | `{ campus }` ou `404 { campus: null, code: "CAMPUS_NOT_REGISTERED" }`. |
| `POST` | `/api/campi` | Autenticado | Body: `{ nome, sigla, slug, cidade?, semestreInicial?, turnos?, horariosGrade?, turmasIniciais?, repositorio?, versaoHorario?, subpastaVersao?, publico? }` | `201 { campus }`. Vincula criador como `admin_campus`. |
| `PUT` | `/api/campi/meu-campus` | Admin Campus | Body (parcial): `{ nome?, sigla?, cidade?, turnos?, horariosGrade?, semestreAtivo?, repositorio?, versaoHorario?, subpastaVersao?, publico? }` | `200 { campus }`. Obs.: `publico` permanece `false` para `assis-chateaubriand`. |
| `GET` | `/api/semestres` | Leitura Campus | Query: `campusId?` | `string[]` ordenado decrescente (ex.: `["2027.1", "2026.1"]`). |
| `POST` | `/api/semestres` | Campus (Membro) | Body: `{ semestre }` | Cria/registra o semestre no campus. |
| `POST` | `/api/semestres/inicializar` | Campus (Membro) | Body: dados de inicialização de novo semestre (ex.: copiar estrutura/turmas/regras). | Status da inicialização do semestre. |

> **Persistência de repositório e versão do horário:** os campos `repositorio`, `versaoHorario` e `subpastaVersao` enviados em `POST /api/campi` ou `PUT /api/campi/meu-campus` são sanitizados e persistidos no documento do campus no MongoDB.

---

### 4.3 Horários, Aulas, Turmas & Professores

| Método | Rota | Acesso | Query / Body | Retorno |
| --- | --- | --- | --- | --- |
| `GET` | `/api/turmas` | Leitura Campus | Query: `semestre` (obrig.) | `string[]` com nomes das turmas. |
| `GET` | `/api/horarios/:turma` | Leitura Campus | Query: `semestre` (obrig.) | Grade horária formatada da turma. |
| `POST` | `/api/horarios` | Campus (Membro) | Body: `{ semestre, grade: { columns }, usuario? }` | `200 { message, novosProfessores }` + log e auto-cadastro de docentes. |
| `GET` | `/api/horarios-geral` | Campus (Membro) | Query: `semestre` (obrig.) | Todas as aulas do campus no semestre (para edição/listagem). |
| `GET` | `/api/aulas-nao-alocadas/:turma` | Leitura Campus | Query: `semestre` (obrig.) | Atividades da turma ainda não alocadas na grade. |
| `POST` | `/api/aula` | Campus (Membro) | Body: `{ semestre, turma, disciplina, professores, dia, hora, sala, ... }` | `201 { message, id, ..., novosProfessores }` + auto-cadastro de docentes (`+`). |
| `POST` | `/api/aula/lote` | Campus (Membro) | Body: `{ semestre, turmas: string[], Subject, Teachers, Day, Hour, Room, usuario? }` | `201 { message, detalhes, novosProfessores }` + auto-cadastro de docentes (`+`). |
| `PUT` | `/api/aula/:id` | Campus (Membro) | Body: `{ semestre, Subject?, Teachers?, Room?, Day?, Hour?, ... }` | `200 { message, novosProfessores }` + log e auto-cadastro em `professores` (`{ Teacher, Comments, semestre, campusId }`). |
| `DELETE` | `/api/aula/:id` | Campus (Membro) | Query: `semestre` \| Body: `{ usuario? }` | `200 { message }` + log automático. |
| `GET` | `/api/professores` | Leitura Campus | Query: `semestre` (obrig.) | `string[]` com nomes dos docentes do semestre. |
| `GET` | `/api/horarios/professor/:nome` | Leitura Campus | Query: `semestre` (obrig.) | Array de aulas do professor (busca com regex escapado). |
| `GET` | `/api/logs` | Campus (Membro) | Query: `semestre` (obrig.) | Histórico completo de alterações do campus. |
| `GET` | `/api/logs/:turma` | Campus (Membro) | Query: `semestre` (obrig.) | Histórico filtrado pela turma. |

---

### 4.4 Validação & Regras FET

| Método | Rota | Acesso | Query / Body | Retorno |
| --- | --- | --- | --- | --- |
| `POST` | `/api/horarios/validar` | Campus (Membro) | Body: `{ semestre, professor, dia, hora, sala?, nomeTurma?, activityIdMovida?, activityIdDestino? }` | `{ valido: boolean, message, ... }` (choque professor/sala, indisponibilidade, interstício). |
| `POST` | `/api/horarios/validar2` | Campus (Membro) | Body: `{ professor, dia, semestre? }` | `{ valido: true, turnosAtuais: number }`. |
| `GET` | `/api/regras` | Campus (Membro) | Query: `semestre` (obrig.), `targetGroup?`, `type?` | Lista de regras FET (`docente`, `turma`, `disciplina`, `geral`). |
| `POST` | `/api/regras` | Campus (Membro) | Body: objeto da regra FET (`semestre`, `type`, `targetGroup`, `weight`, `active`, `details`) | Regra criada. |
| `PUT` | `/api/regras/:id` | Campus (Membro) | Body: campos atualizados da regra | Regra atualizada. |
| `DELETE` | `/api/regras/:id` | Campus (Membro) | — | Confirmação de remoção. |
| `PATCH` | `/api/regras/lote` | Campus (Membro) | Body: `{ ids: [...], active?, weight?, ... }` | Atualização em lote das regras. |

---

### 4.5 Gestão Cadastral de Docentes & Exportação MDX (Docusaurus)

| Método | Rota | Acesso | Query / Body | Retorno |
| --- | --- | --- | --- | --- |
| `POST` | `/api/docentes/importar-csv` | Admin Campus | `FormData { csvFile }` (`.csv` delimitado por `;` ou `,`) **ou** JSON `{ csv: "Nome;SIAPE;..." }` **ou** JSON `{ docentes: [...] }` | `{ success: true, message, total, campusId }`. Escopo travado em `req.campusId`. |
| `GET` | `/api/docentes/info` | Pública (básico) / Campus (completo) | Query: `q?`, `area?` | `{ campusId, total, docentes }`. **Sem token:** omite `siape`, `regime`, `situacao`, `limiteMinimo`, `limiteMaximo` e `metaCH`. |
| `GET` | `/api/docentes/mdx/:nome` | Pública (básico) / Campus (completo) | Query: `semestre` (obrig.), `format=raw` (opcional) | JSON com `{ teacherName, fileName, aulasEncontradas, docenteInfo, mdx }` (inclui `area` e `macroarea` em `teacherInfo`) ou Markdown puro se `format=raw`. |
| `POST` | `/api/gerar-mdx-memoria/:semestre` | Campus (Membro) | Query/Body: `versao?` ou `subpasta?` (fallback: `campus.subpastaVersao`) | Stream binário `application/zip` com pastas `professor/`, `sala/` e `turma/` (`.mdx` isolados por campus, com `area` e `macroarea` no `teacherInfo`). |
| `GET` | `/api/gerar-mdx-memoria/:semestre` | Campus (Membro) | Query: `versao?` ou `subpasta?` | Mesmo ZIP acima (pastas `professor/`, `sala/` e `turma/`; use `fetch` com `Authorization` header + `Blob` download). |
| `POST` | `/api/gerar-mdx` | Admin Campus | — | Rota legada (`501` quando `scripts/` não existe no container). |

#### Exemplo de Colunas Aceitas no CSV de Docentes (`;` ou `,`)

`Nome;SIAPE;E-mail;Área;Macroárea;Regime;Situação;Função (FG/CD);Limite Mínimo (h/a);Limite Máximo (h/a);Meta CH (h/a);Campus`

#### Exemplo de Download do ZIP MDX no Frontend

```ts
export async function baixarZipMdx(semestre: string, versao?: string) {
  const qs = versao ? `?versao=${encodeURIComponent(versao)}` : '';
  const blob = await apiFetch<Blob>(`/api/gerar-mdx-memoria/${encodeURIComponent(semestre)}${qs}`, {
    method: 'POST',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `horarios_mdx_${semestre}${versao ? `_${versao}` : ''}.zip`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
```

#### Exemplo de Upload de CSV de Docentes

```ts
export async function importarCsvDocentes(file: File) {
  const formData = new FormData();
  formData.append('csvFile', file);
  return apiFetch('/api/docentes/importar-csv', {
    method: 'POST',
    body: formData,
  });
}
```

---

### 4.6 Importação, Staging & Exportação FET (XML)

| Método | Rota | Acesso | Query / Body | Retorno |
| --- | --- | --- | --- | --- |
| `POST` | `/api/upload/fet` | Campus (Membro) | `FormData { fetFile, semestre? }` (tag `<Semestre>` no XML ou campo `semestre`) | Importa XML `.fet` para coleções `staging_*`. |
| `POST` | `/api/staging/aprimorar-regras` | Campus (Membro) | Body: `{ semestre, usuario? }` | Injeta regras customizadas no staging e salva XML + changelog. |
| `POST` | `/api/fet/aprimorar` | Campus (Membro) | `FormData { fetFile, semestre }` | Processa XML enviado, salva no MongoDB e retorna `{ message, changelog }`. |
| `GET` | `/api/fet/download-aprimorado/:semestre` | Campus (Membro) | — | Download XML (`application/xml`) do último `.fet` aprimorado salvo. |
| `GET` | `/api/exportar/fet-aprimorado/:semestre` | Campus (Membro) | — | Constrói e retorna XML `.fet` direto do staging + regras. |
| `POST` | `/api/exportar/fet-aprimorado` | Campus (Membro) | `FormData { fetFile, semestre }` | Injeta regras no `.fet` enviado e retorna XML imediatamente. |
| `GET` | `/api/estatisticas/:semestre` | Campus (Membro) | — | Contagem de documentos por coleção (`horarios`, `regras`, `professores`, `turmas`, `disciplinas`, `salas`, `logs_alteracoes`, `atividades_fet`). |

---

### 4.7 Usuários & Monitoramento de Acessos

| Método | Rota | Acesso | Query / Body | Retorno |
| --- | --- | --- | --- | --- |
| `GET` | `/api/usuarios` | Admin Campus | — | Lista usuários do campus (sem campo `password`). |
| `POST` | `/api/usuarios` | Admin Campus | Body: `{ username, role, email?, password?, cursosGerenciados? }` | `201 { message, insertedId }`. Vincula `email` em `campus.membros`. |
| `PUT` | `/api/usuarios/:id` | Admin Campus | Body: `{ username, role, password?, cursosGerenciados? }` | `200 { message }`. |
| `DELETE` | `/api/usuarios/:id` | Admin Campus | — | Remove usuário do campus. |
| `POST` | `/api/acessos` | Autenticado (ou registro de bloqueado) | Body: `{ tipo?: 'login'\|'retomada'\|'heartbeat'\|'logout'\|'bloqueado', bloqueado?, motivo?, dispositivo?, fotoUrl?, campusId? }` | `201 { message, acesso, usuario }`. O papel (`perfil`) é sempre apurado pelo servidor. |
| `GET` | `/api/acessos` | Admin Campus | Query: `busca?`, `q?`, `limit?` (1–1000, padrão 200) | Consolidação de usuários autorizados, sessões e histórico cronológico. |
| `DELETE` | `/api/acessos` | Admin Campus | Query/Body: `incluirUsuarios?` (`true`/`false`) | `{ message, historicoRemovido, usuariosRemovidos }` + registro em `logs_alteracoes`. |

---

## 5. Checklist de Deploy (Render & Vercel)

- **Backend (Render):** configurar `MONGODB_URI`, `FIREBASE_PROJECT_ID`, `ALLOWED_ORIGINS` (incluindo a URL do frontend na Vercel), `LOCK_ASSIS` (`false` ou `true`). O servidor respeita automaticamente `process.env.PORT || 3000` em `0.0.0.0` e usa `trust proxy = 1`.
- **Frontend (Vercel):** definir `VITE_API_URL` apontando para a URL pública do backend no Render e garantir que toda chamada protegida envie `Authorization: Bearer <token>` + `X-Campus-Id`.
- **Não** usar tokens não verificados em produção (`ALLOW_UNVERIFIED_DEV_TOKENS` nunca deve ser ativado em produção).
