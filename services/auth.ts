import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  User
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export type TipoUsuario = 'cliente' | 'corretor' | 'admin';

export interface DadosUsuario {
  uid: string;
  email: string;
  nome: string;
  tipo: TipoUsuario;
  creci?: string;
  whatsapp?: string;
  ativo?: boolean;
  criadoEm?: Date;
}

// Cadastrar novo usuário
export const cadastrarUsuario = async (
  email: string,
  senha: string,
  nome: string,
  tipo: TipoUsuario = 'cliente',
  creci?: string // NOVO PARÂMETRO
): Promise<DadosUsuario> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
    const user = userCredential.user;

    const dadosUsuario: DadosUsuario = {
      uid: user.uid,
      email: user.email!,
      nome,
      tipo,
      ativo: tipo === 'cliente' ? true : false,
      criadoEm: new Date(),
    };

    // Adicionar CRECI se for corretor
    if (tipo === 'corretor' && creci) {
      dadosUsuario.creci = creci;
    }

    await setDoc(doc(db, 'usuarios', user.uid), dadosUsuario);

    return dadosUsuario;
  } catch (error: any) {
    console.error('Erro ao cadastrar:', error);
    throw new Error(error.message);
  }
};

// Login
export const fazerLogin = async (email: string, senha: string): Promise<DadosUsuario> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, senha);
    const user = userCredential.user;

    const userDoc = await getDoc(doc(db, 'usuarios', user.uid));
    
    if (!userDoc.exists()) {
      throw new Error('Usuário não encontrado');
    }

    const dadosUsuario = userDoc.data() as DadosUsuario;

    if (dadosUsuario.tipo === 'corretor' && dadosUsuario.ativo === false) {
      await firebaseSignOut(auth);
      throw new Error('Sua conta ainda não foi aprovada pelo administrador');
    }

    return dadosUsuario;
  } catch (error: any) {
    console.error('Erro ao fazer login:', error);
    throw new Error(error.message);
  }
};

// Logout
export const fazerLogout = async (): Promise<void> => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    console.error('Erro ao fazer logout:', error);
    throw error;
  }
};

// Buscar dados do usuário
export const buscarDadosUsuario = async (uid: string): Promise<DadosUsuario> => {
  try {
    const userDoc = await getDoc(doc(db, 'usuarios', uid));
    
    if (!userDoc.exists()) {
      throw new Error('Usuário não encontrado');
    }

    return userDoc.data() as DadosUsuario;
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    throw error;
  }
};








export const cadastrarCorretorComoAdmin = async (
  email: string,
  senha: string,
  nome: string,
  creci: string,
  whatsapp: string
): Promise<DadosUsuario> => {
  try {
    // Chama a função que cria o usuário (Auth + Firestore)
    // Nota: o 'cadastrarUsuario' já cria o usuário com 'ativo: false' se for 'corretor'.
    const novoCorretor = await cadastrarUsuario(
      email,
      senha,
      nome,
      'corretor', // Tipo
      creci // CRECI
    );

    // ATUALIZAR DADOS ADICIONAIS
    // A função cadastrarUsuario não lida com WhatsApp. Precisamos atualizar o documento no Firestore.
    const dadosAtualizados = {
      ...novoCorretor,
      whatsapp: whatsapp,
      // Note que 'ativo: false' já foi definido em cadastrarUsuario.
    }

    // Usar 'setDoc' com 'merge: true' para garantir que os campos existentes não sejam apagados
    await setDoc(doc(db, 'usuarios', novoCorretor.uid), { whatsapp: whatsapp }, { merge: true });

    return dadosAtualizados;
  } catch (error: any) {
    console.error('Erro ao cadastrar corretor como admin:', error);
    // Em ambientes de admin (Node.js), usaria 'firebase-admin', mas como está no app mobile,
    // usamos o método padrão. O admin deve estar logado no AuthContext para ter permissão.
    throw new Error(error.message);
  }
};