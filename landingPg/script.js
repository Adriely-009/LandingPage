import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
    getAuth, 
    signInWithPopup, 
    GoogleAuthProvider, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAMGQ-ht72nIbRYBht67dHTG6e914lJajY",
  authDomain: "muffatao.firebaseapp.com",
  projectId: "muffatao",
  storageBucket: "muffatao.firebasestorage.app",
  messagingSenderId: "72950213242",
  appId: "1:72950213242:web:354c0e83ee44054e12a9c3",
  measurementId: "G-XQGW3MNT3C"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const formCadastro = document.getElementById('form-cadastro');
const btnGoogle = document.getElementById('btn-google');

function finalizarAutenticacao(user, nomeFallback = null) {
    const dadosUsuario = {
        nome: user.displayName || nomeFallback || 'Usuário',
        email: user.email,
        foto: user.photoURL || 'imagens/avatar-padrao.png'
    };
    
    localStorage.setItem('usuarioLogado', JSON.stringify(dadosUsuario));
    window.location.href = 'index.html';
}

if (btnGoogle) {
    btnGoogle.addEventListener('click', async () => {
        try {
            const resultado = await signInWithPopup(auth, googleProvider);
            finalizarAutenticacao(resultado.user);
        } catch (erro) {
            console.error("Erro no login com Google:", erro);
            alert("Falha ao conectar com o Google. Certifique-se de estar rodando o site pelo Live Server. " + erro.code);
        }
    });
}

if (formCadastro) {
    formCadastro.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const nome = document.getElementById('nome').value.trim();
        const email = document.getElementById('email').value.trim();
        const senha = document.getElementById('senha').value;

        try {

            const resultadoLogin = await signInWithEmailAndPassword(auth, email, senha);
            finalizarAutenticacao(resultadoLogin.user, nome);

        } catch (erroLogin) {

            if (erroLogin.code === 'auth/user-not-found' || erroLogin.code === 'auth/invalid-credential') {
                try {
                    const resultadoCadastro = await createUserWithEmailAndPassword(auth, email, senha);
                    
                    if (nome) {
                        await updateProfile(resultadoCadastro.user, { displayName: nome });
                    }
                    
                    finalizarAutenticacao(resultadoCadastro.user, nome);

                } catch (erroCadastro) {
                    console.error("Erro no cadastro:", erroCadastro);
                    
                    if (erroCadastro.code === 'auth/email-already-in-use') {
                        alert("Este e-mail já está cadastrado, mas a senha digitada está incorreta.");
                    } else if (erroCadastro.code === 'auth/weak-password') {
                        alert("A senha deve ter pelo menos 6 caracteres.");
                    } else if (erroCadastro.code === 'auth/invalid-email') {
                        alert("Por favor, digite um endereço de e-mail válido.");
                    } else if (erroCadastro.code === 'auth/operation-not-allowed') {
                        alert("O login por E-mail/Senha não está ativado no painel do Firebase.");
                    } else {
                        alert("Erro ao criar conta: " + erroCadastro.message);
                    }
                }
            } else if (erroLogin.code === 'auth/wrong-password') {
                alert("Senha incorreta. Tente novamente.");
            } else if (erroLogin.code === 'auth/too-many-requests') {
                alert("Muitas tentativas falhas. Aguarde alguns minutos e tente novamente.");
            } else if (erroLogin.code === 'auth/operation-not-allowed') {
                alert("O login por E-mail/Senha não está ativado no painel do Firebase.");
            } else {
                console.error("Erro inesperado no login:", erroLogin);
                alert("Erro ao entrar: " + erroLogin.message);
            }
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const containerUsuario = document.getElementById('container-usuario');
    const usuarioValido = localStorage.getItem('usuarioLogado');

    if (usuarioValido && containerUsuario) {
        const usuario = JSON.parse(usuarioValido);
        
        containerUsuario.innerHTML = `
            <div class="perfil-header" style="display: flex; align-items: center; gap: 10px; cursor: pointer;">
                <img id="foto-perfil-logout" src="${usuario.foto}" alt="Foto de ${usuario.nome}" style="width: 40px; height: 40px; border-radius: 50%; border: 2px solid #ef3e36; object-fit: cover;">
            </div>
        `;

        document.getElementById('foto-perfil-logout').addEventListener('click', toggleMenuUsuario);
    }
});

function toggleMenuUsuario() {
    if(confirm("Deseja sair da sua conta?")) {
        localStorage.removeItem('usuarioLogado');
        window.location.reload();
    }
}