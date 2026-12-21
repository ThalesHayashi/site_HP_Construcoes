import { createHash, randomUUID } from 'node:crypto';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import { CanvasError, createCanvas, joinSession } from '@github/copilot-sdk/extension';
import declaration from './extension.json' with { type: 'json' };

const canvasId = 'hp-construcoes-visual-review';
const states = new Map();
const servers = new Map();
const maxBodyBytes = 16 * 1024;
const workspaceRoot = resolve(fileURLToPath(new URL('../../../', import.meta.url)));
const workspaceIdentity = createHash('sha256')
	.update(workspaceRoot.toLowerCase())
	.digest('hex');
const copilotHome = process.env.COPILOT_HOME || join(homedir(), '.copilot');
const storageDirectory = join(copilotHome, 'extension-data', canvasId);
const storageFile = join(storageDirectory, `${workspaceIdentity}.json`);
let session;

function isRecord(value) {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateSiteName(value) {
	if (value === undefined) return undefined;
	if (typeof value !== 'string' || value.length > 100) {
		throw new CanvasError('invalid_input', 'O nome do site deve ter até 100 caracteres.');
	}
	return value.trim();
}

function validatePageUrl(value) {
	if (value === undefined) return undefined;
	if (value === '') return '';
	if (typeof value !== 'string' || value.length > 2048) {
		throw new CanvasError('invalid_input', 'O endereço deve ter até 2048 caracteres.');
	}
	try {
		const url = new URL(value);
		if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
			throw new Error('Unsupported URL');
		}
		return url.href;
	} catch {
		throw new CanvasError('invalid_input', 'Informe um endereço HTTP ou HTTPS válido.');
	}
}

function validateContext(value) {
	if (value === undefined) return undefined;
	if (typeof value !== 'string' || value.length > 2000) {
		throw new CanvasError('invalid_input', 'O contexto deve ter até 2000 caracteres.');
	}
	return value.trim();
}

function validateSuggestions(value) {
	if (!Array.isArray(value) || value.length < 1 || value.length > 8) {
		throw new CanvasError('invalid_input', 'A avaliação deve conter de uma a oito sugestões.');
	}
	const suggestions = value.map((suggestion) => {
		if (!isRecord(suggestion)
			|| typeof suggestion.problem !== 'string'
			|| typeof suggestion.adjustment !== 'string'
			|| suggestion.problem.trim().length === 0
			|| suggestion.problem.length > 200
			|| suggestion.adjustment.trim().length === 0
			|| suggestion.adjustment.length > 300
			|| Object.keys(suggestion).some((key) => !['problem', 'adjustment'].includes(key))) {
			throw new CanvasError('invalid_input', 'Cada sugestão precisa de problema e ajuste, com texto dentro dos limites.');
		}
		return {
			problem: suggestion.problem.trim(),
			adjustment: suggestion.adjustment.trim(),
		};
	});
	const wordCount = suggestions.reduce((count, suggestion) => (
		count + `${suggestion.problem} ${suggestion.adjustment}`.trim().split(/\s+/).length
	), 0);
	if (wordCount > 300) {
		throw new CanvasError('invalid_input', 'A avaliação deve ter no máximo 300 palavras.');
	}
	return suggestions;
}

function makeState(input = {}) {
	if (!isRecord(input)) {
		throw new CanvasError('invalid_input', 'Os dados do canvas devem ser um objeto.');
	}
	const siteName = validateSiteName(input.siteName);
	const pageUrl = validatePageUrl(input.pageUrl);
	const context = validateContext(input.context);
	if (Object.keys(input).some((key) => !['siteName', 'pageUrl', 'context'].includes(key))) {
		throw new CanvasError('invalid_input', 'O canvas recebeu um campo não reconhecido.');
	}
	return {
		siteName: siteName || 'HP Construções',
		pageUrl: pageUrl || '',
		context: context || '',
		suggestions: [],
		updatedAt: null,
	};
}

function applyOpenInput(state, input) {
	makeState(input);
	return {
		...state,
		...(input.siteName !== undefined
			? { siteName: validateSiteName(input.siteName) || 'HP Construções' }
			: {}),
		...(input.pageUrl !== undefined ? { pageUrl: validatePageUrl(input.pageUrl) } : {}),
		...(input.context !== undefined ? { context: validateContext(input.context) } : {}),
	};
}

function stateFromStorage(data) {
	const corrupt = () => new CanvasError('storage_corrupt', 'Os dados guardados para este workspace são inválidos; não foram alterados.');
	if (!isRecord(data)
		|| Object.keys(data).some((key) => !['format', 'version', 'workspace', 'state'].includes(key))
		|| data.format !== canvasId
		|| data.version !== 1
		|| data.workspace !== workspaceRoot
		|| !isRecord(data.state)
		|| Object.keys(data.state).length !== 5
		|| Object.keys(data.state).some((key) => !['siteName', 'pageUrl', 'context', 'suggestions', 'updatedAt'].includes(key))) {
		throw corrupt();
	}

	try {
		const { siteName, pageUrl, context, suggestions, updatedAt } = data.state;
		if (typeof siteName !== 'string' || siteName.trim().length === 0 || siteName.length > 100
			|| typeof pageUrl !== 'string'
			|| typeof context !== 'string'
			|| typeof updatedAt !== 'string' && updatedAt !== null
			|| updatedAt !== null && !Number.isFinite(Date.parse(updatedAt))) {
			throw corrupt();
		}
		const validSuggestions = Array.isArray(suggestions) && suggestions.length === 0
			? []
			: validateSuggestions(suggestions);
		return {
			siteName: validateSiteName(siteName),
			pageUrl: validatePageUrl(pageUrl),
			context: validateContext(context),
			suggestions: validSuggestions,
			updatedAt,
		};
	} catch (error) {
		if (error instanceof CanvasError && error.code === 'storage_corrupt') throw error;
		throw corrupt();
	}
}

async function loadStoredState() {
	let contents;
	try {
		contents = await readFile(storageFile, 'utf8');
	} catch (error) {
		if (error.code === 'ENOENT') return undefined;
		throw new CanvasError('storage_error', 'Não foi possível ler os dados guardados para este workspace.');
	}
	let data;
	try {
		data = JSON.parse(contents);
	} catch {
		throw new CanvasError('storage_corrupt', 'Os dados guardados para este workspace estão corrompidos; não foram alterados.');
	}
	return stateFromStorage(data);
}

async function saveState(state) {
	const temporaryFile = join(storageDirectory, `${workspaceIdentity}.${process.pid}.${randomUUID()}.tmp`);
	try {
		await mkdir(storageDirectory, { recursive: true });
		await writeFile(temporaryFile, JSON.stringify({
			format: canvasId,
			version: 1,
			workspace: workspaceRoot,
			state,
		}), { encoding: 'utf8', flag: 'wx', mode: 0o600 });
		await rename(temporaryFile, storageFile);
	} catch (error) {
		try {
			await unlink(temporaryFile);
		} catch (cleanupError) {
			if (cleanupError.code !== 'ENOENT') {
				session.log('Canvas temporary state cleanup failed', { error: String(cleanupError) });
			}
		}
		throw new CanvasError('storage_error', 'Não foi possível guardar a avaliação deste workspace.');
	}
}

function publicState(state) {
	return {
		siteName: state.siteName,
		pageUrl: state.pageUrl,
		context: state.context,
		suggestions: state.suggestions,
		updatedAt: state.updatedAt,
	};
}

function sendJson(response, status, value) {
	response.writeHead(status, {
		'content-type': 'application/json; charset=utf-8',
		'cache-control': 'no-store',
		'x-content-type-options': 'nosniff',
	});
	response.end(JSON.stringify(value));
}

function validateRequestOrigin(request, port) {
	if (request.headers.host !== `127.0.0.1:${port}`) return false;
	const origin = request.headers.origin;
	return origin === undefined || origin === `http://127.0.0.1:${port}`;
}

async function readJsonBody(request) {
	const chunks = [];
	let bytes = 0;
	for await (const chunk of request) {
		bytes += chunk.length;
		if (bytes > maxBodyBytes) {
			throw new CanvasError('invalid_input', 'O pedido excede o tamanho permitido.');
		}
		chunks.push(chunk);
	}
	try {
		return JSON.parse(Buffer.concat(chunks).toString('utf8'));
	} catch {
		throw new CanvasError('invalid_input', 'O pedido precisa conter JSON válido.');
	}
}

async function serveAsset(response, filename, contentType) {
	try {
		const content = await readFile(new URL(filename, import.meta.url));
		response.writeHead(200, {
			'content-type': contentType,
			'cache-control': 'no-store',
			'x-content-type-options': 'nosniff',
			'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; object-src 'none'; form-action 'self'",
		});
		response.end(content);
	} catch (error) {
		session.log('Canvas asset could not be read', { filename, error: String(error) });
		response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
		response.end('Não foi possível carregar a interface do canvas.');
	}
}

async function handleRequest(instanceId, port, request, response) {
	if (!validateRequestOrigin(request, port)) {
		response.writeHead(403);
		response.end();
		return;
	}

	const url = new URL(request.url, `http://127.0.0.1:${port}`);
	const state = states.get(instanceId);
	if (!state) {
		sendJson(response, 404, { error: 'Esta instância do canvas não está disponível.' });
		return;
	}

	if (request.method === 'GET' && url.pathname === '/') {
		await serveAsset(response, './review-page.html', 'text/html; charset=utf-8');
		return;
	}
	if (request.method === 'GET' && url.pathname === '/review.css') {
		await serveAsset(response, './review.css', 'text/css; charset=utf-8');
		return;
	}
	if (request.method === 'GET' && url.pathname === '/review.js') {
		await serveAsset(response, './review.js', 'text/javascript; charset=utf-8');
		return;
	}
	if (request.method === 'GET' && url.pathname === '/api/state') {
		sendJson(response, 200, publicState(state));
		return;
	}
	if (request.method === 'POST' && url.pathname === '/api/context') {
		try {
			const input = await readJsonBody(request);
			if (!isRecord(input) || Object.keys(input).some((key) => !['siteName', 'pageUrl', 'context'].includes(key))) {
				throw new CanvasError('invalid_input', 'Os campos enviados não são válidos.');
			}
			const nextState = {
				...state,
				...(input.siteName !== undefined
					? { siteName: validateSiteName(input.siteName) || 'HP Construções' }
					: {}),
				...(input.pageUrl !== undefined ? { pageUrl: validatePageUrl(input.pageUrl) } : {}),
				...(input.context !== undefined ? { context: validateContext(input.context) } : {}),
			};
			await saveState(nextState);
			states.set(instanceId, nextState);
			sendJson(response, 200, publicState(nextState));
		} catch (error) {
			const status = error instanceof CanvasError && error.code === 'invalid_input' ? 400 : 500;
			sendJson(response, status, {
				error: error instanceof Error ? error.message : 'Falha ao atualizar o contexto.',
			});
		}
		return;
	}
	response.writeHead(404);
	response.end();
}

async function ensureServer(instanceId) {
	const existing = servers.get(instanceId);
	if (existing) return existing;

	const server = http.createServer((request, response) => {
		const port = server.address()?.port;
		void handleRequest(instanceId, port, request, response).catch((error) => {
			session.log('Canvas request failed', { instanceId, error: String(error) });
			if (!response.headersSent) response.writeHead(500);
			response.end('Falha ao atender este pedido.');
		});
	});
	const pending = new Promise((resolve, reject) => {
		const onStartError = (error) => {
			servers.delete(instanceId);
			reject(error);
		};
		server.once('error', onStartError);
		server.listen(0, '127.0.0.1', () => {
			server.removeListener('error', onStartError);
			server.on('error', (error) => {
				session.log('Canvas server failed', { instanceId, error: String(error) });
			});
			resolve({
				server,
				url: `http://127.0.0.1:${server.address().port}`,
			});
		});
	});
	servers.set(instanceId, pending);
	return pending;
}

async function openCanvas({ instanceId, input }) {
	if (typeof instanceId !== 'string' || instanceId.length === 0) {
		throw new CanvasError('invalid_input', 'A instância do canvas não é válida.');
	}
	let state = states.get(instanceId);
	if (!state) {
		const storedState = await loadStoredState();
		state = storedState ? (input === undefined ? storedState : applyOpenInput(storedState, input)) : makeState(input);
		if (!storedState || input !== undefined) await saveState(state);
		states.set(instanceId, state);
	} else if (input !== undefined) {
		const nextState = applyOpenInput(state, input);
		await saveState(nextState);
		states.set(instanceId, nextState);
	}
	try {
		return (await ensureServer(instanceId)).url;
	} catch (error) {
		const detail = error instanceof Error ? error.message : String(error);
		throw new CanvasError('server_error', `Não foi possível iniciar o canvas: ${detail}`);
	}
}

async function publishReview({ instanceId, input }) {
	const state = states.get(instanceId);
	if (!state) throw new CanvasError('not_found', 'Abra o canvas antes de publicar uma avaliação.');
	if (!isRecord(input) || Object.keys(input).some((key) => !['siteName', 'suggestions'].includes(key))) {
		throw new CanvasError('invalid_input', 'Os dados da avaliação não são válidos.');
	}
	const siteName = validateSiteName(input.siteName);
	const nextState = {
		...state,
		suggestions: validateSuggestions(input.suggestions),
		...(siteName ? { siteName } : {}),
		updatedAt: new Date().toISOString(),
	};
	await saveState(nextState);
	states.set(instanceId, nextState);
	return publicState(nextState);
}

async function closeCanvas({ instanceId }) {
	const pending = servers.get(instanceId);
	if (!pending) return;
	servers.delete(instanceId);
	const entry = await pending;
	await new Promise((resolve, reject) => {
		entry.server.close((error) => error ? reject(error) : resolve());
	});
}

const handlers = {
	publish_review: publishReview,
};

session = await joinSession({
	canvases: declaration.canvases.map((canvas) => createCanvas({
		...canvas,
		actions: canvas.actions?.map((action) => ({
			...action,
			handler: handlers[action.name],
		})),
		open: openCanvas,
		onClose: closeCanvas,
	})),
});
