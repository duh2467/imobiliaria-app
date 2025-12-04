import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../../constants/colors';
import { listarImoveis, deletarImovel, atualizarImovel, Imovel } from '../../services/api';

export default function ImoveisAdmin() {
  const router = useRouter();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filtro, setFiltro] = useState<'todos' | 'pendentes' | 'aprovados'>('todos');

  useEffect(() => {
    carregarImoveis();
  }, []);

  const carregarImoveis = async () => {
    try {
      setLoading(true);
      const dados = await listarImoveis();
      setImoveis(dados);
    } catch (error) {
      console.error('Erro ao carregar imóveis:', error);
      Alert.alert('Erro', 'Não foi possível carregar os imóveis');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await carregarImoveis();
    setRefreshing(false);
  };

  const handleAprovar = async (id: string, titulo: string) => {
    Alert.alert('Aprovar Imóvel', `Deseja aprovar "${titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Aprovar',
        onPress: async () => {
          try {
            await atualizarImovel(id, { aprovado: true });
            Alert.alert('Sucesso', 'Imóvel aprovado!');
            carregarImoveis();
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível aprovar o imóvel');
          }
        },
      },
    ]);
  };

  const handleReprovar = async (id: string, titulo: string) => {
    Alert.alert('Reprovar Imóvel', `Deseja reprovar "${titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Reprovar',
        style: 'destructive',
        onPress: async () => {
          try {
            await atualizarImovel(id, { aprovado: false });
            Alert.alert('Sucesso', 'Imóvel reprovado');
            carregarImoveis();
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível reprovar o imóvel');
          }
        },
      },
    ]);
  };

  const handleExcluir = async (id: string, titulo: string) => {
    Alert.alert('Excluir Imóvel', `Deseja EXCLUIR permanentemente "${titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deletarImovel(id);
            Alert.alert('Sucesso', 'Imóvel excluído!');
            carregarImoveis();
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível excluir o imóvel');
          }
        },
      },
    ]);
  };

  const handleEditar = (imovel: Imovel) => {
    router.push({
      pathname: '/(admin)/editar-imovel',
      params: {
        id: imovel.id,
        titulo: imovel.titulo,
        descricao: imovel.descricao,
        tipo: imovel.tipo,
        negocio: imovel.negocio,
        valorVenda: imovel.valorVenda,
        valorAluguel: imovel.valorAluguel,
        // Endereço
        rua: imovel.endereco?.rua,
        numero: imovel.endereco?.numero,
        bairro: imovel.endereco?.bairro,
        cidade: imovel.endereco?.cidade,
        estado: imovel.endereco?.estado,
        cep: imovel.endereco?.cep,
        // Características
        quartos: imovel.quartos?.toString(),
        banheiros: imovel.banheiros?.toString(),
        area: imovel.area?.toString(),
        imagem: imovel.imagem,
        corretorId: imovel.corretorId,
      },
    });
  };

  const imoveisFiltrados = imoveis.filter((imovel) => {
    if (filtro === 'pendentes') return !imovel.aprovado;
    if (filtro === 'aprovados') return imovel.aprovado === true;
    return true;
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Gerenciar Imóveis</Text>
          <Text style={styles.headerSubtitle}>
            {imoveisFiltrados.length} {imoveisFiltrados.length === 1 ? 'imóvel' : 'imóveis'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/(admin)/adicionar-imovel')}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Filtros */}
      <View style={styles.filtrosContainer}>
        <TouchableOpacity
          style={[styles.filtroButton, filtro === 'todos' && styles.filtroButtonActive]}
          onPress={() => setFiltro('todos')}
        >
          <Text style={[styles.filtroText, filtro === 'todos' && styles.filtroTextActive]}>
            Todos ({imoveis.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filtroButton, filtro === 'pendentes' && styles.filtroButtonActive]}
          onPress={() => setFiltro('pendentes')}
        >
          <Text style={[styles.filtroText, filtro === 'pendentes' && styles.filtroTextActive]}>
            Pendentes ({imoveis.filter((i) => !i.aprovado).length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filtroButton, filtro === 'aprovados' && styles.filtroButtonActive]}
          onPress={() => setFiltro('aprovados')}
        >
          <Text style={[styles.filtroText, filtro === 'aprovados' && styles.filtroTextActive]}>
            Aprovados ({imoveis.filter((i) => i.aprovado).length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Lista */}
      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {loading ? (
          <Text style={styles.loadingText}>Carregando...</Text>
        ) : imoveisFiltrados.length > 0 ? (
          imoveisFiltrados.map((imovel) => (
            <View key={imovel.id} style={styles.card}>
              <Image
                source={{ uri: imovel.imagem || 'https://via.placeholder.com/400x200' }}
                style={styles.image}
                resizeMode="cover"
              />
              
              <View style={styles.cardContent}>
                {/* Status Badge */}
                <View style={styles.statusContainer}>
                  <View
                    style={[
                      styles.statusBadge,
                      imovel.aprovado ? styles.statusBadgeAprovado : styles.statusBadgePendente,
                    ]}
                  >
                    <Text style={styles.statusBadgeText}>
                      {imovel.aprovado ? '✓ Aprovado' : '⏳ Pendente'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.titulo}>{imovel.titulo}</Text>
                
                <View style={styles.infoRow}>
                  <Text style={styles.tipo}>{imovel.tipo}</Text>
                  <Text style={styles.negocio}>{imovel.negocio}</Text>
                </View>

                <Text style={styles.preco}>
                  R$ {imovel.valorVenda || imovel.valorAluguel || imovel.preco}
                </Text>

                {imovel.corretorNome && (
                  <Text style={styles.corretor}>👤 {imovel.corretorNome}</Text>
                )}

                {/* Ações */}
                <View style={styles.actions}>
                  {!imovel.aprovado ? (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.aprovarButton]}
                      onPress={() => handleAprovar(imovel.id!, imovel.titulo)}
                    >
                      <Text style={styles.actionButtonText}>✓ Aprovar</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.reprovarButton]}
                      onPress={() => handleReprovar(imovel.id!, imovel.titulo)}
                    >
                      <Text style={styles.actionButtonText}>⏸ Reprovar</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={[styles.actionButton, styles.editarButton]}
                    onPress={() => handleEditar(imovel)}
                  >
                    <Text style={styles.actionButtonText}>✏️ Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.excluirButton]}
                    onPress={() => handleExcluir(imovel.id!, imovel.titulo)}
                  >
                    <Text style={styles.actionButtonText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {filtro === 'pendentes'
                ? 'Nenhum imóvel pendente de aprovação'
                : filtro === 'aprovados'
                ? 'Nenhum imóvel aprovado'
                : 'Nenhum imóvel cadastrado'}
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
  addButton: {
    width: 40,
    height: 40,
    backgroundColor: colors.primary,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: '600',
  },
  filtrosContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filtroButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  filtroButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filtroText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filtroTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingText: {
    textAlign: 'center',
    color: colors.textSecondary,
    paddingVertical: 40,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: colors.border,
  },
  cardContent: {
    padding: 16,
  },
  statusContainer: {
    marginBottom: 12,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  statusBadgeAprovado: {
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
  titulo: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  tipo: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },
  negocio: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  preco: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 8,
  },
  corretor: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  actions: {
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
  reprovarButton: {
    backgroundColor: colors.warning,
  },
  editarButton: {
    backgroundColor: colors.primary,
  },
  excluirButton: {
    backgroundColor: colors.danger,
    flex: 0,
    paddingHorizontal: 16,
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
});