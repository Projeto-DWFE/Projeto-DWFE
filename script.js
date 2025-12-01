/**
 * script.js
 */

const LS_USERS = 'wikipeUsuarios';
const LS_ARTICLES = 'wikipeArtigos';
const LS_SESSION = 'wikipeSession';

const ADMIN_EMAIL = 'admin@wikipe.br';
const ADMIN_PASS = '123456';
const ADMIN_NAME = 'Admin Master';

let usuarios = [];
let artigos = [];

document.addEventListener('DOMContentLoaded', () => {
    carregarUsuarios();
    garantirUsuarioAdmin();
    carregarArtigos();
    configurarInterfaceGeral();

    const path = window.location.pathname;

    if (path.includes('admin.html')) {
        verificarAcessoAdmin();
        configurarPaginaAdmin();
    } else if (path.includes('login.html')) {
        configurarPaginaLogin();
    } else if (path.includes('cadastro.html')) {
        configurarPaginaCadastro();
    } else if (path.includes('index.html') || path.endsWith('/') || path.endsWith('index.html')) {
        configurarPaginaHome();
    }
});

function carregarUsuarios() {
    const data = localStorage.getItem(LS_USERS);
    usuarios = data ? JSON.parse(data) : [];
}
function salvarUsuarios() {
    localStorage.setItem(LS_USERS, JSON.stringify(usuarios));
}
function garantirUsuarioAdmin() {
    const index = usuarios.findIndex(u => u.email === ADMIN_EMAIL);
    const admin = { id: 'master', nome: ADMIN_NAME, email: ADMIN_EMAIL, senha: ADMIN_PASS, role: 'admin', dataCadastro: new Date().toISOString() };
    if (index !== -1) { usuarios[index] = admin; } else { usuarios.push(admin); }
    salvarUsuarios();
}
function carregarArtigos() {
    const data = localStorage.getItem(LS_ARTICLES);
    if (!data) {
        artigos = [{
            id: 'artigo-inicial',
            titulo: 'História do Bairro',
            corpo: 'O bairro surgiu em 1950...',
            autor: 'Wikipe Bot',
            data: new Date().toISOString()
        }];
        salvarArtigos();
    } else {
        artigos = JSON.parse(data);
    }
}
function salvarArtigos() {
    localStorage.setItem(LS_ARTICLES, JSON.stringify(artigos));
}
function getSession() {
    const data = localStorage.getItem(LS_SESSION);
    return data ? JSON.parse(data) : { isLoggedIn: false, role: 'anonimo' };
}
function setSession(user) {
    localStorage.setItem(LS_SESSION, JSON.stringify({ isLoggedIn: true, email: user.email, name: user.nome, role: user.role }));
    configurarInterfaceGeral();
}
function logout() {
    localStorage.removeItem(LS_SESSION);
    alert('Desconectado.');
    window.location.href = 'index.html';
}

function configurarInterfaceGeral() {
    const session = getSession();
    
    const navCadastro = document.getElementById('nav-cadastro');
    const navLogin = document.getElementById('nav-login');
    const navLogout = document.getElementById('nav-logout');
    const navAdmin = document.getElementById('nav-admin');
    const navCriar = document.getElementById('nav-criar-artigo');
    const saudacao = document.getElementById('saudacao-usuario');
    const btnLogout = document.getElementById('btn-logout');
    const btnLogoutAdmin = document.getElementById('btn-logout-admin');

    if (session.isLoggedIn) {
        if (navCadastro) navCadastro.style.display = 'none';
        if (navLogin) navLogin.style.display = 'none';
        if (navLogout) navLogout.style.display = 'block';
        if (navAdmin) navAdmin.style.display = session.role === 'admin' ? 'block' : 'none';
        if (navCriar) navCriar.style.display = 'block';
        if (saudacao) saudacao.innerHTML = `Olá, <strong>${session.name}</strong> (${session.role})`;
    } else {
        if (navCadastro) navCadastro.style.display = 'block';
        if (navLogin) navLogin.style.display = 'block';
        if (navLogout) navLogout.style.display = 'none';
        if (navAdmin) navAdmin.style.display = 'none';
        if (navCriar) navCriar.style.display = 'none';
        if (saudacao) saudacao.textContent = 'Você está desconectado.';
    }

    if (btnLogout) btnLogout.onclick = (e) => { e.preventDefault(); logout(); };
    if (btnLogoutAdmin) btnLogoutAdmin.onclick = (e) => { e.preventDefault(); logout(); };
}

function configurarPaginaHome() {
    renderizarListaArtigosSidebar();
    
    const formBusca = document.getElementById('form-busca');
    const inputBusca = document.getElementById('input-busca');
    
    if (formBusca) {
        formBusca.onsubmit = (e) => {
            e.preventDefault();
            const termo = inputBusca.value.trim().toLowerCase();
            
            if (!termo) {
                alert('Por favor, digite algo para buscar.');
                return;
            }

            const foiBotao = e.submitter && e.submitter.id === 'btn-buscar';

            const resultados = artigos.filter(a => 
                a.titulo.toLowerCase().includes(termo) || 
                a.corpo.toLowerCase().includes(termo)
            );

            if (!foiBotao) {
                const matchExato = artigos.find(a => a.titulo.toLowerCase() === termo);
                if (matchExato) {
                    verArtigo(matchExato.id);
                    inputBusca.value = ''; 
                    return; 
                }
            }
            renderizarResultadosBusca(resultados, termo);
        };
    }

    const btnCriar = document.getElementById('btn-criar-artigo');
    if (btnCriar) btnCriar.onclick = (e) => { e.preventDefault(); mostrarFormularioArtigo(); };
    
    const linkHome = document.getElementById('link-home');
    if (linkHome) linkHome.onclick = (e) => { e.preventDefault(); location.reload(); };
}

function renderizarResultadosBusca(resultados, termo) {
    document.querySelector('.navegacao').style.display = 'block'; 
    const main = document.getElementById('conteudo-principal');
    
    let html = `<header class="cabecalho-artigo"><h1>Resultados da busca: "${termo}"</h1></header>`;
    
    
    if (resultados.length === 0) {
        html += `
            <div style="padding: 20px; background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; border-radius: 4px;">
                <p>Nenhum artigo encontrado para "<strong>${termo}</strong>".</p>
                <p>Tente termos mais genéricos ou verifique a ortografia.</p>
            </div>
        `;
    } else {
        html += '<ul class="lista-busca-compacta">';
        resultados.forEach(art => {
            html += `
                <li>
                    <a href="#" onclick="verArtigo('${art.id}')" style="font-weight:bold; font-size: 1.1rem; display:block; margin-bottom: 4px;">${art.titulo}</a>
                    <div style="font-size: 0.9rem; color: #666;">
                        Autor: ${art.autor} | Data: ${new Date(art.data).toLocaleDateString()}
                    </div>
                    <div style="font-size: 0.85rem; color: #444; margin-top: 4px;">
                        ${art.corpo.substring(0, 100)}...
                    </div>
                </li>
            `;
        });
        html += '</ul>';
    }
    
    main.innerHTML = html;
}

function renderizarListaArtigosSidebar() {
    const ul = document.getElementById('lista-artigos-comunidade');
    if (!ul) return;
    ul.innerHTML = '';
    
    if (artigos.length === 0) {
        ul.innerHTML = '<li style="color:#777; font-style:italic;">Nenhum artigo publicado.</li>';
        return;
    }
    
    artigos.forEach(a => {
        const li = document.createElement('li');
        li.innerHTML = `<a href="#" onclick="verArtigo('${a.id}')">${a.titulo}</a>`;
        li.style.marginBottom = '5px';
        ul.appendChild(li);
    });
}

window.verArtigo = function(id) {
    document.querySelector('.navegacao').style.display = 'block';
    const a = artigos.find(art => art.id === id);
    if (!a) return;
    document.getElementById('conteudo-principal').innerHTML = `
        <header class="cabecalho-artigo"><h1>${a.titulo}</h1><p class="resumo">Por ${a.autor} em ${new Date(a.data).toLocaleDateString()}</p></header>
        <div class="texto-artigo" style="margin-top: 20px;">
            ${a.corpo.replace(/\n/g, '<br>')}
        </div>
        <div style="margin-top: 30px; padding-top: 10px; border-top: 1px solid #eee;">
            <button class="botao link" onclick="location.reload()">Voltar ao Início</button>
        </div>
    `;
};

function mostrarFormularioArtigo() {
    const main = document.getElementById('conteudo-principal');
    const session = getSession();
    
    document.querySelector('.navegacao').style.display = 'none';

    main.innerHTML = `
        <header class="cabecalho-artigo"><h1>Criar Artigo</h1></header>
        <form id="form-novo-artigo" class="formulario">
            <div class="campo">
                <label>Título do Artigo</label>
                <input id="novo-titulo" type="text" required placeholder="Ex: História da Praça Central">
            </div>
            <div class="campo">
                <label>Conteúdo</label>
                <textarea id="novo-corpo" rows="15" required placeholder="Escreva o conteúdo do artigo aqui..."></textarea>
            </div>
            <div class="acoes-formulario">
                <button type="submit" class="botao primario">Publicar Artigo</button>
                <button type="button" class="botao link" onclick="cancelarCriacao()">Cancelar</button>
            </div>
        </form>
    `;

    document.getElementById('form-novo-artigo').onsubmit = (e) => {
        e.preventDefault();
        const novo = {
            id: Date.now().toString(),
            titulo: document.getElementById('novo-titulo').value,
            corpo: document.getElementById('novo-corpo').value,
            autor: session.name,
            data: new Date().toISOString()
        };
        artigos.unshift(novo);
        salvarArtigos();
        
        alert('Artigo publicado com sucesso!');
        
        document.querySelector('.navegacao').style.display = 'block';
        
        renderizarListaArtigosSidebar();
        
        verArtigo(novo.id);
    };
}

window.cancelarCriacao = function() {
    document.querySelector('.navegacao').style.display = 'block';
    location.reload(); 
};


function verificarAcessoAdmin() {
    const session = getSession();
    if (!session.isLoggedIn || session.role !== 'admin') { alert('Acesso negado'); window.location.href = 'login.html'; }
}

function configurarPaginaAdmin() {
    renderizarListaUsuarios(usuarios);
    
    document.getElementById('formulario-cadastro').onsubmit = (e) => {
        e.preventDefault();
        const nome = document.getElementById('nome-usuario').value;
        const email = document.getElementById('email-usuario').value;
        const senha = document.getElementById('senha-usuario').value;
        const role = document.getElementById('role-usuario').value;

        if (usuarios.some(u => u.email === email)) { alert('Email já existe'); return; }
        
        usuarios.push({ id: Date.now().toString(), nome, email, senha, role, dataCadastro: new Date().toISOString() });
        salvarUsuarios(); renderizarListaUsuarios(usuarios); e.target.reset();
        alert('Cadastrado!');
    };

    document.getElementById('pesquisa-usuario').oninput = (e) => {
        const termo = e.target.value.toLowerCase();
        renderizarListaUsuarios(usuarios.filter(u => u.nome.toLowerCase().includes(termo)));
    };

    document.getElementById('btn-excluir-todos').onclick = () => {
        if (confirm('Excluir todos exceto Master?')) {
            usuarios = usuarios.filter(u => u.email === ADMIN_EMAIL);
            salvarUsuarios(); renderizarListaUsuarios(usuarios);
        }
    };
}

function renderizarListaUsuarios(lista) {
    const ul = document.getElementById('lista-usuarios');
    const msg = document.getElementById('mensagem-vazio');
    ul.innerHTML = '';
    if (lista.length === 0) { msg.style.display = 'block'; return; }
    msg.style.display = 'none';
    lista.forEach(u => {
        const li = document.createElement('li');
        li.className = 'item-usuario';
        const isMaster = u.email === ADMIN_EMAIL;
        li.innerHTML = `<div><strong>${u.nome}</strong> (${u.role})</div> ${!isMaster ? `<button onclick="deletarUsuario('${u.id}')" class="botao link" style="color:red">Excluir</button>` : '<small>Master</small>'}`;
        ul.appendChild(li);
    });
}
window.deletarUsuario = function(id) { if (confirm('Apagar?')) { usuarios = usuarios.filter(u => u.id !== id); salvarUsuarios(); renderizarListaUsuarios(usuarios); }};


function configurarPaginaLogin() {
    document.getElementById('form-login').onsubmit = (e) => {
        e.preventDefault();
        carregarUsuarios(); 
        const user = usuarios.find(u => u.email === document.getElementById('login-email').value && u.senha === document.getElementById('login-senha').value);
        if (user) { 
            setSession(user); 
            alert('Bem-vindo!'); 
            window.location.href = user.role === 'admin' ? 'admin.html' : 'index.html'; 
        } else { 
            alert('Dados inválidos.'); 
        }
    };
}
function configurarPaginaCadastro() {
    document.getElementById('form-cadastro-publico').onsubmit = (e) => {
        e.preventDefault();
        const nome = document.getElementById('nome').value;
        const email = document.getElementById('email').value;
        if (usuarios.some(u => u.email === email)) { alert('Email em uso'); return; }
        usuarios.push({ id: Date.now().toString(), nome, email, senha: document.getElementById('senha').value, role: 'padrao', dataCadastro: new Date().toISOString() });
        salvarUsuarios(); alert('Conta criada'); window.location.href = 'login.html';
    };
}