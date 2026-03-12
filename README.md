# 🐾 AdotaPet — Plataforma de Adoção de Animais de Rua

Plataforma web completa para conectar animais de rua com famílias amorosas. Construída com Node.js, Express, MongoDB e Cloudinary.

---

## ✨ Funcionalidades

- 🏠 **Home** — cards de animais disponíveis com foto, nome, descrição, idade e botão de adoção via WhatsApp
- 👤 **Cadastro de usuário** — nome, e-mail, senha (criptografada), telefone
- 🔐 **Autenticação JWT** — login gera token salvo no localStorage
- 🐶 **Cadastro de animal** — nome, descrição, faixa etária, foto (upload para Cloudinary)
- 📱 **Botão Adotar** — redireciona para WhatsApp do cadastrador com mensagem automática
- 🎨 **UI moderna** — design SaaS com fonte Fraunces + DM Sans, cards animados, responsivo

---

## 🗂 Estrutura do Projeto

```
project/
├── config/
│   └── cloudinary.js       # Config Cloudinary + Multer
├── controllers/
│   ├── authController.js   # Registro e login
│   └── animalController.js # CRUD de animais
├── models/
│   ├── User.js             # Model de usuário
│   └── Animal.js           # Model de animal
├── routes/
│   ├── authRoutes.js       # POST /api/auth/register, /login
│   └── animalRoutes.js     # GET/POST /api/animals
├── middleware/
│   └── authMiddleware.js   # Proteção JWT
├── public/
│   ├── css/styles.css      # Estilos
│   └── js/main.js          # Frontend JS
├── views/
│   ├── index.html          # Home
│   ├── login.html          # Login
│   ├── register.html       # Cadastro
│   └── cadastrar-animal.html
├── uploads/                # Temporário (Multer)
├── server.js               # Entry point
└── package.json
```

---

## 🚀 Instalação e Configuração

### Pré-requisitos

- Node.js v18+
- Conta no [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (gratuito)
- Conta no [Cloudinary](https://cloudinary.com/) (gratuito)

---

### 1. Clone ou extraia o projeto

```bash
cd project
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Copie o `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais:

```env
PORT=3000
MONGODB_URI=mongodb+srv://usuario:senha@cluster.mongodb.net/adota-pet
JWT_SECRET=uma_chave_secreta_muito_longa_e_aleatoria
CLOUDINARY_CLOUD_NAME=seu_cloud_name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abc123xyz...
```

---

### Como obter as credenciais

#### MongoDB Atlas
1. Acesse [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Crie uma conta gratuita
3. Crie um cluster (Free Tier — M0)
4. Em **Database Access**, crie um usuário com senha
5. Em **Network Access**, adicione `0.0.0.0/0` (acesso de qualquer IP)
6. Clique em **Connect > Connect your application** e copie a URI

#### Cloudinary
1. Acesse [cloudinary.com](https://cloudinary.com/)
2. Crie uma conta gratuita
3. No dashboard, copie **Cloud Name**, **API Key** e **API Secret**

---

### 4. Inicie o servidor

**Desenvolvimento (com hot-reload):**
```bash
npm run dev
```

**Produção:**
```bash
npm start
```

Acesse: **http://localhost:3000**

---

## 📡 API Endpoints

| Método | Rota | Acesso | Descrição |
|--------|------|--------|-----------|
| POST | `/api/auth/register` | Público | Registrar usuário |
| POST | `/api/auth/login` | Público | Login (retorna JWT) |
| GET | `/api/animals` | Público | Listar animais |
| POST | `/api/animals` | 🔒 JWT | Cadastrar animal |

### Exemplos

**Registrar usuário:**
```json
POST /api/auth/register
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "123456",
  "phone": "5511999999999"
}
```

**Login:**
```json
POST /api/auth/login
{
  "email": "joao@email.com",
  "password": "123456"
}
```

**Cadastrar animal (multipart/form-data):**
```
POST /api/animals
Authorization: Bearer <token>
Content-Type: multipart/form-data

name: Rex
description: Cachorro brincalhão e carinhoso
age: filhote
image: [arquivo]
```

---

## 🛠 Stack Tecnológica

| Camada | Tecnologia |
|--------|------------|
| Backend | Node.js + Express |
| Banco de dados | MongoDB + Mongoose |
| Autenticação | JSON Web Token |
| Criptografia | bcryptjs |
| Upload | Multer + Cloudinary |
| Frontend | HTML5 + CSS3 + JS puro |
| Fontes | Fraunces + DM Sans (Google Fonts) |

---

## 📱 Fluxo de Adoção

1. Visitante acessa a home e vê os cards de animais
2. Clica em **"Quero Adotar"** no card do animal
3. É redirecionado para o WhatsApp do cadastrador com a mensagem:
   > *"Olá! Tenho interesse em adotar o animal [NOME]. Poderia me dar mais informações?"*

## 📋 Fluxo de Cadastro

1. Usuário clica em **"Cadastrar Animal"**
2. Se não estiver logado → redirecionado para `/register`
3. Após cadastro → JWT salvo no localStorage → redirecionado para `/cadastrar-animal`
4. Preenche nome, descrição, idade e foto
5. Animal publicado na home em tempo real

---

*Feito com ❤️ para os animais de rua*
