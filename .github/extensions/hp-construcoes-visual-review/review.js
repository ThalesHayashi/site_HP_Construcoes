const status = document.querySelector('#status');
const form = document.querySelector('#context-form');
const suggestionList = document.querySelector('#suggestions');
const emptyState = document.querySelector('#empty-state');
const copyButton = document.querySelector('#copy-button');
let currentSuggestions = [];
let lastUpdatedAt = null;

function setStatus(message) {
  status.textContent = message;
}

function render(state) {
  document.querySelector('#site-name').textContent = state.siteName;
  if (document.activeElement?.form !== form) {
    document.querySelector('#site-name-input').value = state.siteName;
    document.querySelector('#page-url-input').value = state.pageUrl || '';
    document.querySelector('#context-input').value = state.context || '';
  }

  const pageLink = document.querySelector('#page-url');
  if (state.pageUrl) {
    pageLink.href = state.pageUrl;
    pageLink.textContent = state.pageUrl;
    pageLink.hidden = false;
  } else {
    pageLink.removeAttribute('href');
    pageLink.textContent = '';
    pageLink.hidden = true;
  }

  const reviewVersion = `${state.updatedAt}:${JSON.stringify(state.suggestions)}`;
  if (reviewVersion !== lastUpdatedAt) {
    suggestionList.replaceChildren();
    currentSuggestions = state.suggestions;
    for (const suggestion of currentSuggestions) {
      const item = document.createElement('li');
      item.className = 'suggestion';
      const problem = document.createElement('p');
      problem.className = 'suggestion__problem';
      problem.textContent = suggestion.problem;
      const adjustment = document.createElement('p');
      adjustment.className = 'suggestion__adjustment';
      adjustment.textContent = `Ajuste: ${suggestion.adjustment}`;
      item.append(problem, adjustment);
      suggestionList.append(item);
    }
    emptyState.hidden = currentSuggestions.length > 0;
    copyButton.disabled = currentSuggestions.length === 0;
    const updatedAt = document.querySelector('#updated-at');
    updatedAt.textContent = state.updatedAt
      ? `Atualizado em ${new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(state.updatedAt))}`
      : '';
    lastUpdatedAt = reviewVersion;
  }
}

async function loadState() {
  const response = await fetch('/api/state', { cache: 'no-store' });
  if (!response.ok) throw new Error('Não foi possível carregar o estado do canvas.');
  render(await response.json());
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const values = new FormData(form);
  const input = {
    siteName: values.get('siteName'),
    pageUrl: values.get('pageUrl'),
    context: values.get('context'),
  };
  try {
    const response = await fetch('/api/context', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Não foi possível guardar o contexto.');
    render(result);
    setStatus('Contexto guardado.');
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Não foi possível guardar o contexto.');
  }
});

copyButton.addEventListener('click', async () => {
  const text = currentSuggestions
    .map(({ problem, adjustment }) => `- [${problem}] → [Ajuste: ${adjustment}]`)
    .join('\n');
  try {
    await navigator.clipboard.writeText(text);
    setStatus('Sugestões copiadas.');
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Não foi possível copiar as sugestões.');
  }
});

async function refresh() {
  try {
    await loadState();
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Não foi possível atualizar a avaliação.');
  }
}

void refresh();
window.setInterval(() => void refresh(), 1500);
