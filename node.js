//node.js

// Importa o Express (framework para criar servidor web com Node.js)
const express = require('express');

// Cria a aplicação
const app = express();

// Importa o mysql2 para conectar com banco MySQL
const mysql = require('mysql2');

const session = require('express-session')
app.use(session({
    secret: 'chave-secreta',    //chave para assinar a sessão 
    resave: false,       //não salva se nada mudou
    saveUninitializad: true,    //salva novas sessoes mesmo vazias
    cookie: {maxAge: 600000000000}  //expiração da sessão 1min
}))

// Permite que o Express leia dados enviados por formulários HTML (POST)
app.use(express.urlencoded({ extended: true }));

// Define que vamos usar EJS para renderizar páginas
app.set('view engine', 'ejs');


// Configuração da conexão com o banco de dados
const conectar = mysql.createConnection({
    host: 'localhost',            // Endereço do banco
    database: 'primeirosistema',  // Nome do banco
    user: 'root',                 // Usuário do banco
    password: 'senai'         // Senha
});


// Tenta conectar no banco
conectar.connect((err) => {
    if (err) {
        console.error("Erro ao conectar no banco de dados", err);
        return;
    }

    console.log("Conectado ao banco de dados MySQL");
});


// -------------------------------
// ROTA PRINCIPAL
// -------------------------------
// Quando acessamos http://localhost:3000
app.get('/', (req, res) => {

    // Busca todos os clientes no banco
    conectar.query(
        'SELECT id, nome, comeco, final FROM estudos',
        (err, results) => {

            if (err) {
                console.error('Erro ao buscar estudos', err);
                res.send('Erro ao buscar estudos');
                return;
            }

            // Variável que será enviada para a página
            const titulo = "Estudos";

            // res.render abre uma página EJS
            // estamos enviando duas informações para a página:
            // titulo e registros
            res.render('index', {
                titulo,
                registros: results
            });
        }
    );
});

app.get('/loguin',(req,res)=>{
    res.render('loguin')
})

app.post('/login', (req,res)=>{
    const {username, password} = req.body;

    //exemplo simples de autenticação
    if (username == 'admin' && password == '1234') {
        req.session.user = username;
        res.send('login bem sucedido!');
    } else {
        res.send('credenciais invalidas.');
    }
})


// -------------------------------
// ROTA PARA ABRIR O FORMULÁRIO
// -------------------------------
app.get('/form', (req, res) => {

    // Apenas abre a página form.ejs
    res.render('form');

});


// -------------------------------
// ROTA PARA CADASTRAR CLIENTE
// -------------------------------
// Essa rota recebe dados de um formulário HTML
// método POST
app.post('/adicionar_registro', (req, res) => {

    /*
        req.body

        req.body contém os dados enviados pelo formulário.

        Exemplo de formulário:

        <input name="nome">
        <input name="idade">

        Esses dados chegam aqui dentro de req.body

        req.body = {
            nome: "João",
            idade: "25"
        }
    */

    const { nome, comeco, final } = req.body;

    const query = 'INSERT INTO estudos (nome, comeco, final) VALUES (?, ?, ?)';

    conectar.query(query, [nome, comeco, final], (err, results) => {

        if (err) {
            console.error('Erro ao inserir os dados', err);
            res.send('Erro ao inserir os dados');
            return;
        }

        // Depois de cadastrar, volta para a página principal
        res.redirect('/');
    });

});


// -------------------------------
// ROTA PARA ABRIR TELA DE EDIÇÃO
// -------------------------------
app.get('/editar/:id', (req, res) => {

    /*
        req.params

        req.params pega valores que vêm pela URL.

        Exemplo da URL:
        /editar/5

        Nesse caso:

        req.params = {
            id: 5
        }

        O ":id" na rota significa que estamos esperando
        um valor dinâmico na URL.
    */

    const { id } = req.params;

    conectar.query(
        'SELECT id, nome, comeco, final FROM estudos WHERE id = ?',
        [id],
        (err, results) => {

            if (err) {
                console.error('Erro ao buscar estudos', err);
                res.send('Erro ao buscar estudos');
                return;
            }

            // Se não encontrar o cliente
            if (!results[0]) {
                res.redirect('/');
                return;
            }

            const registro = results[0];

            // Envia os dados para a página editar.ejs
            res.render('editar', { registro });

        }
    );

});


// -------------------------------
// ROTA PARA ATUALIZAR CLIENTE
// -------------------------------
app.post('/atualizar', (req, res) => {

    /*
        Aqui novamente usamos req.body
        porque os dados vêm de um formulário
    */

    const { id, nome, comeco, final } = req.body;

    const query = 'UPDATE estudos SET nome = ?, comeco = ?, final = ? WHERE id = ?';

    conectar.query(query, [nome, comeco, final, id], (err, results) => {

        if (err) {
            console.error('Erro ao atualizar cliente', err);
            res.send('Erro ao atualizar cliente');
            return;
        }

        res.redirect('/');
    });

});


// -------------------------------
// ROTA PARA DELETAR CLIENTE
// -------------------------------
app.get('/deletar/:id', (req, res) => {

    /*
        Aqui usamos novamente req.params
        porque o ID vem na URL

        exemplo:
        /deletar/3
    */

    const { id } = req.params;

    conectar.query(
        'DELETE FROM estudos WHERE id = ?',
        [id],
        (err, results) => {

            if (err) {
                console.error('Erro ao deletar estudos', err);
                res.send('Erro ao deletar estudos');
                return;
            }

            res.redirect('/');
        }
    );

});


// -------------------------------
// INICIA O SERVIDOR
// -------------------------------
app.listen(3000, () => {

    console.log('Servidor iniciado em http://localhost:3000');

});