const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json'); // Você vai baixar isso do Firebase

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const auth = admin.auth();

async function criarAdmin() {
  try {
    // Criar usuário no Authentication
    const userRecord = await auth.createUser({
      email: 'admin@miyazi.com',
      password: 'admin123',
      displayName: 'Administrador'
    });

    console.log('Usuário criado:', userRecord.uid);

    // Criar documento no Firestore
    await db.collection('usuarios').doc(userRecord.uid).set({
      uid: userRecord.uid,
      email: 'admin@miyazi.com',
      nome: 'Administrador',
      tipo: 'admin',
      ativo: true,
      criadoEm: admin.firestore.FieldValue.serverTimestamp()
    });

    console.log('Admin criado com sucesso!');
    console.log('Email: admin@miyazi.com');
    console.log('Senha: admin123');
    console.log('⚠️ TROQUE A SENHA APÓS O PRIMEIRO LOGIN!');
    
    process.exit(0);
  } catch (error) {
    console.error('Erro ao criar admin:', error);
    process.exit(1);
  }
}

criarAdmin();