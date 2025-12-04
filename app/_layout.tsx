import React from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { useEffect } from 'react';
import { Loading } from '../components/Loading';

function RootLayoutNav() {
  const { user, dadosUsuario, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inAdminGroup = segments[0] === '(admin)';
    const inCorretorGroup = segments[0] === '(corretor)';

    // Se não está logado e está tentando acessar área protegida
    if (!user && (inAdminGroup || inCorretorGroup)) {
      router.replace('/login');
      return;
    }

    // Se está logado, verificar permissões
    if (user && dadosUsuario) {
      // Admin tentando acessar área de corretor
      if (dadosUsuario.tipo === 'admin' && inCorretorGroup) {
        router.replace('/(admin)/dashboard');
        return;
      }

      // Corretor tentando acessar área de admin
      if (dadosUsuario.tipo === 'corretor' && inAdminGroup) {
        router.replace('/(corretor)/dashboard');
        return;
      }

      // Se está na tela de login e já está logado, redirecionar
      if (inAuthGroup) {
        if (dadosUsuario.tipo === 'admin') {
          router.replace('/(admin)/dashboard');
        } else if (dadosUsuario.tipo === 'corretor') {
          router.replace('/(corretor)/dashboard');
        }
      }
    }
  }, [user, dadosUsuario, loading, segments]);

  if (loading) {
    return <Loading />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="detalhes" />
      <Stack.Screen name="(auth)/login" />
      <Stack.Screen name="(admin)" />
      <Stack.Screen name="(corretor)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}