import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
    onAuthStateChanged, 
    User,
    setPersistence, // Mantenha
    browserLocalPersistence, // Use este tipo de persistência
    createUserWithEmailAndPassword, 
    signOut as firebaseSignOut 
} from 'firebase/auth';
import { doc, setDoc } from "firebase/firestore";
// AsyncStorage continua instalado, mas não precisa ser importado aqui.
import AsyncStorage from '@react-native-async-storage/async-storage'; 

import { auth, db } from '../services/firebase';
import { DadosUsuario, buscarDadosUsuario } from '../services/auth'; 

interface AuthContextData {
  user: User | null;
  dadosUsuario: DadosUsuario | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [dadosUsuario, setDadosUsuario] = useState<DadosUsuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    
    // BLOCO DE PERSISTÊNCIA CORRIGIDO
    const configurePersistence = async () => {
        try {
            // Configura o Firebase Auth para usar a persistência do navegador,
            // que é traduzida para AsyncStorage em ambientes React Native/Expo.
            await setPersistence(auth, browserLocalPersistence);
            console.log('Persistência Auth configurada com browserLocalPersistence (AsyncStorage).');
        } catch (error) {
            console.error("Erro ao configurar persistência:", error);
            // Se esta configuração falhar, a persistência in-memory será usada.
        }
    };

    // 1. Executar a configuração
    configurePersistence().then(() => {
        
        // 2. Monitorar o estado de autenticação
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            setUser(user);
            
            if (user) {
                try {
                    const dados = await buscarDadosUsuario(user.uid);
                    setDadosUsuario(dados);
                } catch (error) {
                    console.error('Erro ao buscar dados do usuário:', error);
                    firebaseSignOut(auth); 
                    setDadosUsuario(null);
                }
            } else {
                setDadosUsuario(null);
            }
            
            setLoading(false);
        });

        return unsubscribe;
    });

  }, []);

  return (
    <AuthContext.Provider value={{ user, dadosUsuario, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const cadastrarCorretorComoAdmin = async (
  email: string,
  senha: string,
  nome: string,
  creci: string,
  whatsapp: string
): Promise<DadosUsuario> => {
  try {
    const currentUser = auth.currentUser;
    
    const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
    const novoUsuario = userCredential.user;

    const dadosCorretor: DadosUsuario = {
      uid: novoUsuario.uid,
      email: novoUsuario.email!,
      nome,
      tipo: 'corretor',
      creci,
      whatsapp,
      ativo: true, 
      criadoEm: new Date(),
    };

    await setDoc(doc(db, 'usuarios', novoUsuario.uid), dadosCorretor);

    await firebaseSignOut(auth);
    
    return dadosCorretor;
  } catch (error: any) {
    console.error('Erro ao cadastrar corretor:', error);
    throw new Error(error.message);
  }
};

export const useAuth = () => useContext(AuthContext);