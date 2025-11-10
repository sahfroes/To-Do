// ----------------------------------------------------
// 1. COLE AS SUAS NOVAS CHAVES AQUI (DEPOIS DE INVALIDAR)
// ----------------------------------------------------
const SUPABASE_URL = "https://ooqueezkcjqabkobbhau.supabase.co"; 
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9vcXVlZXprY2pxYWJrb2JiaGF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI3NTk2MTUsImV4cCI6MjA3ODMzNTYxNX0.318zgViBbwzzCBx0rXFE4xLlAko8ZDoKRhpN-nM_80g";
// ----------------------------------------------------

// Inicializa Supabase
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Elementos
const listElement = document.getElementById("list");
const inputElement = document.getElementById("t");
const buttonElement = document.getElementById("add");

// Carregar tarefas
async function loadTasks() {
  listElement.innerHTML = '<li class="loading">Carregando tarefas...</li>';

  const { data, error } = await supabase
    .from("todos")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao carregar:", error);
    listElement.innerHTML =
      '<li class="empty">Erro ao carregar tarefas.</li>';
    return;
  }

  if (!data || data.length === 0) {
    listElement.innerHTML =
      '<li class="empty">Nenhuma tarefa encontrada.</li>';
    return;
  }

  renderTasks(data);
}

// Renderizar tarefas (SEM 'onclick' ou 'onchange' no HTML)
function renderTasks(tasks) {
  listElement.innerHTML = tasks
    .map(
      (task) => {
        // Escapa o título para o atributo data-title
        const safeTitle = task.title.replace(/"/g, '&quot;');
        
        return `
        <li class="task-item ${task.is_complete ? "completed" : ""}" data-id="${task.id}">
          
          <input type="checkbox" class="task-checkbox" 
                 ${task.is_complete ? "checked" : ""} 
                 data-action="toggle">
          
          <span class="task-text">${task.title}</span>
          
          <div class="task-actions">
            <button class="btn edit" data-action="edit" data-title="${safeTitle}">
              <span class="icon-edit"></span> Editar
            </button>
            <button class="btn delete" data-action="delete">
              <span class="icon-delete"></span> Deletar
            </button>
          </div>
        </li>
      `
      }
    )
    .join("");
}

// Adicionar tarefa
async function addTask() {
  const title = inputElement.value.trim();
  if (!title) return;

  const { error } = await supabase.from("todos").insert({
    title,
    is_complete: false,
  });

  if (error) {
    console.error("Erro ao adicionar:", error);
    alert("Erro ao adicionar tarefa.");
    return;
  }

  inputElement.value = "";
  loadTasks();
}

// Completar tarefa
async function toggleComplete(id, isComplete) {
  const { error } = await supabase
    .from("todos")
    .update({ is_complete: isComplete })
    .eq("id", id);

  if (error) {
    console.error("Erro ao atualizar:", error);
    alert("Erro ao atualizar tarefa.");
    loadTasks(); // Recarrega para reverter a mudança visual
    return;
  }

  // Atualiza a classe no HTML sem recarregar tudo
  const taskElement = document.querySelector(`[data-id="${id}"]`);
  if (taskElement) {
      taskElement.classList.toggle('completed', isComplete);
  }
}

// Editar tarefa
async function editTask(id, currentTitle) {
  const newTitle = prompt("Editar tarefa:", currentTitle);
  if (!newTitle || newTitle.trim() === "" || newTitle.trim() === currentTitle) return;

  const { error } = await supabase
    .from("todos")
    .update({ title: newTitle.trim() })
    .eq("id", id);

  if (error) {
    console.error("Erro ao editar:", error);
    alert("Erro ao editar tarefa.");
    return;
  }

  loadTasks();
}

// Deletar tarefa
async function deleteTask(id) {
  if (!confirm("Tem certeza que deseja deletar esta tarefa?")) return;

  const { error } = await supabase.from("todos").delete().eq("id", id);

  if (error) {
    console.error("Erro ao deletar:", error);
    alert("Erro ao deletar tarefa.");
    return;
  }

  loadTasks();
}

// --- EVENTOS (A PARTE CORRIGIDA) ---

// 1. Evento para o botão Adicionar
buttonElement.onclick = addTask;
inputElement.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});

// 2. Listener de DELEGAÇÃO para cliques (Editar, Deletar)
listElement.addEventListener('click', (e) => {
  const target = e.target;
  // Encontra o botão ou o span dentro do botão
  const button = target.closest('button[data-action]'); 
  if (!button) return; // Não clicou num botão de ação

  const action = button.dataset.action;

  // Encontra o <li> pai para pegar o ID
  const taskElement = button.closest('.task-item');
  if (!taskElement) return;
  
  const id = taskElement.dataset.id;

  if (action === 'delete') {
    deleteTask(id);
  }

  if (action === 'edit') {
    const title = button.dataset.title; // Pega o título do botão
    editTask(id, title);
  }
});

// 3. Listener de DELEGAÇÃO para 'change' (Checkbox)
listElement.addEventListener('change', (e) => {
  const target = e.target;
  
  if (target.type === 'checkbox' && target.dataset.action === 'toggle') {
    const taskElement = target.closest('.task-item');
    if (!taskElement) return;

    const id = taskElement.dataset.id;
    const isComplete = target.checked; // Pega o novo estado (marcado/desmarcado)
    toggleComplete(id, isComplete);
  }
});


// Carregar tarefas ao iniciar
loadTasks();