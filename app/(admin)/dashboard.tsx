import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../constants/colors';
import { listarImoveis } from '../../services/api';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { fazerLogout } from '../../services/auth';

export default function AdminDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalImoveis: 0,
    totalCorretores: 0,
    imoveisPendentes: 0,
    imoveisAprovados: 0,
  });

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setLoading(true);

      // Buscar imóveis
      const imoveis = await listarImoveis();
      const imoveisPendentes = imoveis.filter((i) => !i.aprovado).length;
      const imoveisAprovados = imoveis.filter((i) => i.aprovado).length;

      // Buscar corretores
      const corretoresQuery = query(
        collection(db, 'usuarios'),
        where('tipo', '==', 'corretor')
      );
      const corretoresSnapshot = await getDocs(corretoresQuery);
      const totalCorretores = corretoresSnapshot.size;

      setStats({
        totalImoveis: imoveis.length,
        totalCorretores,
        imoveisPendentes,
        imoveisAprovados,
      });
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await carregarDados();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert('Sair', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: async () => {
          try {
            await fazerLogout();
            router.replace('/');
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível fazer logout');
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Painel Admin</Text>
          <Text style={styles.headerSubtitle}>Bem-vindo de volta!</Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Estatísticas */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statIcon}>🏠</Text>
            <Text style={styles.statNumber}>{stats.totalImoveis}</Text>
            <Text style={styles.statLabel}>Total de Imóveis</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statIcon}>👥</Text>
            <Text style={styles.statNumber}>{stats.totalCorretores}</Text>
            <Text style={styles.statLabel}>Corretores</Text>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={[styles.statCard, styles.statCardWarning]}>
            <Text style={styles.statIcon}>⏳</Text>
            <Text style={styles.statNumber}>{stats.imoveisPendentes}</Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>

          <View style={[styles.statCard, styles.statCardSuccess]}>
            <Text style={styles.statIcon}>✅</Text>
            <Text style={styles.statNumber}>{stats.imoveisAprovados}</Text>
            <Text style={styles.statLabel}>Aprovados</Text>
          </View>
        </View>

        {/* Ações rápidas */}
        <View style={styles.actionsContainer}>
          <Text style={styles.sectionTitle}>Ações Rápidas</Text>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(admin)/adicionar-imovel')}
          >
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>➕</Text>
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Adicionar Imóvel</Text>
              <Text style={styles.actionSubtitle}>Cadastrar novo imóvel</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/(admin)/adicionar-corretor')}
          >
            <View style={styles.actionIcon}>
              <Text style={styles.actionIconText}>👤</Text>
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>Adicionar Corretor</Text>
              <Text style={styles.actionSubtitle}>Cadastrar novo corretor</Text>
            </View>
          </TouchableOpacity>

          {stats.imoveisPendentes > 0 && (
            <TouchableOpacity
              style={[styles.actionCard, styles.actionCardWarning]}
              onPress={() => router.push('/(admin)/imoveis')}
            >
              <View style={styles.actionIcon}>
                <Text style={styles.actionIconText}>⚠️</Text>
              </View>
              <View style={styles.actionInfo}>
                <Text style={styles.actionTitle}>
                  Aprovar Imóveis ({stats.imoveisPendentes})
                </Text>
                <Text style={styles.actionSubtitle}>Imóveis aguardando aprovação</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* Menu */}
        <View style={styles.menuContainer}>
          <Text style={styles.sectionTitle}>Gerenciar</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/(admin)/imoveis')}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIcon}>
                <Text style={styles.menuIconText}>🏠</Text>
              </View>
              <Text style={styles.menuItemTitle}>Imóveis</Text>
            </View>
            <Text style={styles.menuItemArrow}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => router.push('/(admin)/corretores')}
          >
            <View style={styles.menuItemLeft}>
              <View style={styles.menuIcon}>
                <Text style={styles.menuIconText}>👥</Text>
              </View>
              <Text style={styles.menuItemTitle}>Corretores</Text>
            </View>
            <Text style={styles.menuItemArrow}>→</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  logoutButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.danger,
    borderRadius: 8,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  statCardWarning: {
    backgroundColor: '#FFF9E6',
    borderColor: colors.warning,
  },
  statCardSuccess: {
    backgroundColor: '#E6F9F0',
    borderColor: colors.success,
  },
  statIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  actionsContainer: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionCardWarning: {
    backgroundColor: '#FFF9E6',
    borderColor: colors.warning,
  },
  actionIcon: {
    width: 48,
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionIconText: {
    fontSize: 24,
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  menuContainer: {
    padding: 20,
    paddingTop: 0,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 40,
    height: 40,
    backgroundColor: colors.background,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuIconText: {
    fontSize: 20,
  },
  menuItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  menuItemArrow: {
    fontSize: 20,
    color: colors.textSecondary,
  },
});