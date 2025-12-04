import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Loading } from '../../components/Loading';
import { colors } from '../../constants/colors';
import { collection, query, where, getDocs, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { DadosUsuario } from '../../services/auth';

export default function GerenciarCorretores() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [corretores, setCorretores] = useState<DadosUsuario[]>([]);
  const [filtro, setFiltro] = useState<'todos' | 'ativos' | 'pendentes'>('todos');

  useEffect(() => {
    carregarCorretores();
  }, []);

  const carregarCorretores = async () => {
    try {
      setLoading(true);
      const corretoresQuery = query(
        collection(db, 'usuarios'),
        where('tipo', '==', 'corretor')
      );
      const snapshot = await getDocs(corretoresQuery);
      
      const dados: DadosUsuario[] = [];
      snapshot.forEach((doc) => {
        dados.push({ ...doc.data(), uid: doc.id } as DadosUsuario);
      });

      setCorretores(dados);
    } catch (error) {
      console.error('Erro ao carregar corretores:', error);
      Alert.alert('Erro', 'Não foi possível carregar os corretores');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await carregarCorretores();
    setRefreshing(false);
  };

  const aprovarCorretor = async (uid: string, nome: string) => {
    Alert.alert(
      'Aprovar corretor',
      `Deseja aprovar ${nome} como corretor?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Aprovar',
          onPress: async () => {
            try {
              await updateDoc(doc(db, 'usuarios', uid), { ativo: true });
              Alert.alert('Sucesso', 'Corretor aprovado com sucesso!');
              carregarCorretores();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível aprovar o corretor');
            }
          },
        },
      ]
    );
  };

  const desativarCorretor = async (uid: string, nome: string) => {
    Alert.alert(
      'Desativar corretor',
      `Deseja desativar ${nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Desativar',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDoc(doc(db, 'usuarios', uid), { ativo: false });
              Alert.alert('Sucesso', 'Corretor desativado com sucesso!');
              carregarCorretores();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível desativar o corretor');
            }
          },
        },
      ]
    );
  };

  const excluirCorretor = async (uid: string, nome: string) => {
    Alert.alert(
      'Excluir corretor',
      `Deseja EXCLUIR permanentemente ${nome}? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDoc(doc(db, 'usuarios', uid));
              Alert.alert('Sucesso', 'Corretor excluído com sucesso!');
              carregarCorretores();
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível excluir o corretor');
            }
          },
        },
      ]
    );
  };

  const corretoresFiltrados = corretores.filter((corretor) => {
    if (filtro === 'ativos') return corretor.ativo === true;
    if (filtro === 'pendentes') return corretor.ativo === false;
    return true;
  });

  if (loading) {
    return <Loading />;
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Gerenciar Corretores</Text>
        <Text style={styles.headerSubtitle}>
          {corretoresFiltrados.length} {corretoresFiltrados.length === 1 ? 'corretor' : 'corretores'}
        </Text>
      </View>

      {/* Filtros */}
      <View style={styles.filtrosContainer}>
        <TouchableOpacity
          style={[styles.filtroButton, filtro === 'todos' && styles.filtroButtonActive]}
          onPress={() => setFiltro('todos')}
        >
          <Text style={[styles.filtroText, filtro === 'todos' && styles.filtroTextActive]}>
            Todos ({corretores.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filtroButton, filtro === 'ativos' && styles.filtroButtonActive]}
          onPress={() => setFiltro('ativos')}
        >
          <Text style={[styles.filtroText, filtro === 'ativos' && styles.filtroTextActive]}>
            Ativos ({corretores.filter((c) => c.ativo).length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filtroButton, filtro === 'pendentes' && styles.filtroButtonActive]}
          onPress={() => setFiltro('pendentes')}
        >
          <Text style={[styles.filtroText, filtro === 'pendentes' && styles.filtroTextActive]}>
            Pendentes ({corretores.filter((c) => !c.ativo).length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Lista de corretores */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {corretoresFiltrados.length > 0 ? (
          corretoresFiltrados.map((corretor) => (
            <View key={corretor.uid} style={styles.corretorCard}>
              <View style={styles.corretorHeader}>
                <View style={styles.corretorInfo}>
                 <Text style={styles.corretorNome}>{corretor.nome}</Text>
                   <Text style={styles.corretorEmail}>{corretor.email}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    corretor.ativo ? styles.statusBadgeAtivo : styles.statusBadgePendente,
                  ]}
                >
                  <Text style={styles.statusBadgeText}>
                    {corretor.ativo ? 'Ativo' : 'Pendente'}
                  </Text>
                </View>
              </View>

<View style={styles.corretorActions}>
                {!corretor.ativo ? (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.aprovarButton]}
                    onPress={() => aprovarCorretor(corretor.uid, corretor.nome)}
                  >
                    <Text style={styles.actionButtonText}>✓ Ativar</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.actionButton, styles.desativarButton]}
                    onPress={() => desativarCorretor(corretor.uid, corretor.nome)}
                  >
                    <Text style={styles.actionButtonText}>⏸ Desativar</Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={[styles.actionButton, styles.excluirButton]}
                  onPress={() => excluirCorretor(corretor.uid, corretor.nome)}
                >
                  <Text style={styles.actionButtonText}>🗑️ Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {filtro === 'pendentes'
                ? 'Nenhum corretor pendente de aprovação'
                : filtro === 'ativos'
                ? 'Nenhum corretor ativo'
                : 'Nenhum corretor cadastrado'}
            </Text>
          </View>
        )}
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
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  filtrosContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
  },
  filtroButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  filtroButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filtroText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filtroTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  corretorCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  corretorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  corretorInfo: {
    flex: 1,
  },
  corretorNome: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  corretorEmail: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeAtivo: {
    backgroundColor: '#D1FAE5',
  },
  statusBadgePendente: {
    backgroundColor: '#FEF3C7',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
  },
  corretorActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  aprovarButton: {
    backgroundColor: colors.success,
  },
  desativarButton: {
    backgroundColor: colors.warning,
  },
  excluirButton: {
    backgroundColor: colors.danger,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  corretorCreci: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
    marginTop: 2,
  },
});