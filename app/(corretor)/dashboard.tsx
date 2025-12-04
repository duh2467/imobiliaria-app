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
import { listarImoveis, deletarImovel, Imovel } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { fazerLogout } from '../../services/auth';

export default function CorretorDashboard() {
  const router = useRouter();
  const { dadosUsuario } = useAuth();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (dadosUsuario && !dadosUsuario.ativo) {
      Alert.alert(
        'Conta Pendente',
        'Sua conta ainda não foi aprovada pelo administrador.',
        [{ text: 'OK', onPress: () => router.replace('/') }]
      );
    } else {
      carregarImoveis();
    }
  }, [dadosUsuario]);

  const carregarImoveis = async () => {
    try {
      setLoading(true);
      const dados = await listarImoveis();
      
      // Filtrar apenas os imóveis deste corretor
      const meusImoveis = dados.filter(
        (imovel) => imovel.corretorId === dadosUsuario?.uid
      );
      
      setImoveis(meusImoveis);
    } catch (error) {
      console.error('Erro ao carregar imóveis:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await carregarImoveis();
    setRefreshing(false);
  };

  const handleExcluir = (id: string, titulo: string) => {
    Alert.alert('Excluir Imóvel', `Deseja excluir "${titulo}"?`, [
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
      pathname: '/(corretor)/editar-imovel',
      params: {
        id: imovel.id,
        titulo: imovel.titulo,
        descricao: imovel.descricao,
        tipo: imovel.tipo,
        negocio: imovel.negocio,
        valorVenda: imovel.valorVenda,
        valorAluguel: imovel.valorAluguel,
        rua: imovel.endereco?.rua,
        numero: imovel.endereco?.numero,
        bairro: imovel.endereco?.bairro,
        cidade: imovel.endereco?.cidade,
        estado: imovel.endereco?.estado,
        cep: imovel.endereco?.cep,
        quartos: imovel.quartos?.toString(),
        banheiros: imovel.banheiros?.toString(),
        area: imovel.area?.toString(),
        imagem: imovel.imagem,
      },
    });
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

  const imoveisPendentes = imoveis.filter((i) => !i.aprovado).length;
  const imoveisAprovados = imoveis.filter((i) => i.aprovado).length;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Meus Imóveis</Text>
          <Text style={styles.headerSubtitle}>
            Olá, {dadosUsuario?.nome}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Estatísticas */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{imoveis.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>

          <View style={[styles.statCard, styles.statCardWarning]}>
            <Text style={styles.statNumber}>{imoveisPendentes}</Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>

          <View style={[styles.statCard, styles.statCardSuccess]}>
            <Text style={styles.statNumber}>{imoveisAprovados}</Text>
            <Text style={styles.statLabel}>Aprovados</Text>
          </View>
        </View>

        {/* Botão Adicionar */}
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/(corretor)/adicionar-imovel')}
        >
          <Text style={styles.addButtonIcon}>+</Text>
          <Text style={styles.addButtonText}>Adicionar Novo Imóvel</Text>
        </TouchableOpacity>

        {/* Avisos */}
        {imoveisPendentes > 0 && (
          <View style={styles.alertBox}>
            <Text style={styles.alertIcon}>⏳</Text>
            <Text style={styles.alertText}>
              Você tem {imoveisPendentes} {imoveisPendentes === 1 ? 'imóvel' : 'imóveis'} aguardando aprovação do administrador.
            </Text>
          </View>
        )}

        {/* Lista de Imóveis */}
        <Text style={styles.sectionTitle}>Meus Imóveis Cadastrados</Text>

        {loading ? (
          <Text style={styles.loadingText}>Carregando...</Text>
        ) : imoveis.length > 0 ? (
          imoveis.map((imovel) => (
            <View key={imovel.id} style={styles.card}>
              <Image
                source={{ uri: imovel.imagem || 'https://via.placeholder.com/400x200' }}
                style={styles.image}
                resizeMode="cover"
              />

              <View style={styles.cardContent}>
                {/* Status */}
                <View
                  style={[
                    styles.statusBadge,
                    imovel.aprovado ? styles.statusBadgeAprovado : styles.statusBadgePendente,
                  ]}
                >
                  <Text style={styles.statusBadgeText}>
                    {imovel.aprovado ? '✓ Aprovado' : '⏳ Aguardando Aprovação'}
                  </Text>
                </View>

                <Text style={styles.titulo}>{imovel.titulo}</Text>

                <View style={styles.infoRow}>
                  <Text style={styles.tipo}>{imovel.tipo}</Text>
                  <Text style={styles.negocio}>{imovel.negocio}</Text>
                </View>

                <Text style={styles.preco}>
                  R$ {imovel.valorVenda || imovel.valorAluguel || imovel.preco}
                </Text>

                {/* Ações */}
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.editarButton]}
                    onPress={() => handleEditar(imovel)}
                  >
                    <Text style={styles.actionButtonText}>✏️ Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.verButton]}
                    onPress={() =>
                      router.push({
                        pathname: '/detalhes',
                        params: { id: imovel.id },
                      })
                    }
                  >
                    <Text style={styles.actionButtonText}>👁️ Ver</Text>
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
            <Text style={styles.emptyIcon}>🏠</Text>
            <Text style={styles.emptyText}>Nenhum imóvel cadastrado</Text>
            <Text style={styles.emptySubtext}>
              Clique em "Adicionar Novo Imóvel" para começar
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
    padding: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.card,
    padding: 20,
    borderRadius: 12,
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
  statNumber: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  addButtonIcon: {
    fontSize: 24,
    color: '#fff',
    marginRight: 8,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  alertBox: {
    flexDirection: 'row',
    backgroundColor: '#FFF9E6',
    marginHorizontal: 20,
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.warning,
  },
  alertIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  alertText: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
    lineHeight: 18,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginHorizontal: 20,
    marginBottom: 16,
  },
  loadingText: {
    textAlign: 'center',
    color: colors.textSecondary,
    paddingVertical: 40,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    marginHorizontal: 20,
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
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 12,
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
  editarButton: {
    backgroundColor: colors.primary,
  },
  verButton: {
    backgroundColor: colors.secondary,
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
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});