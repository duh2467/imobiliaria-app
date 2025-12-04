import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  TextInput,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../constants/colors';
import { listarImoveis, Imovel } from '../services/api';

const LogoMiyazi = require('../assets/images/icon-miyazi.png');

export default function HomePublica() {
  const router = useRouter();
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [imoveisFiltrados, setImoveisFiltrados] = useState<Imovel[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tipoSelecionado, setTipoSelecionado] = useState<string>('Todos');
  const [negocio, setNegocio] = useState<string>('Todos');
  const [busca, setBusca] = useState('');

  const tipos = ['Todos', 'Casa', 'Apartamento'];
  const negocios = ['Todos', 'Venda', 'Aluguel'];

  useEffect(() => {
    carregarImoveis();
  }, []);

  useEffect(() => {
    filtrarImoveis();
  }, [tipoSelecionado, negocio, busca, imoveis]);

  const carregarImoveis = async () => {
    try {
      setLoading(true);
      const dados = await listarImoveis();
      console.log('Imóveis retornados:', dados);
      
      if (Array.isArray(dados)) {
        // Filtrar apenas imóveis aprovados e disponíveis
        const imoveisAprovados = dados.filter(
          (imovel) => imovel.aprovado === true && imovel.disponivel !== false
        );
        setImoveis(imoveisAprovados);
      } else {
        setImoveis([]);
      }
    } catch (error) {
      console.error('Erro ao carregar imóveis:', error);
      setImoveis([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await carregarImoveis();
    setRefreshing(false);
  };

  const filtrarImoveis = () => {
    if (!Array.isArray(imoveis)) {
      setImoveisFiltrados([]);
      return;
    }

    let resultado = [...imoveis];

    if (tipoSelecionado !== 'Todos') {
      resultado = resultado.filter(
        (imovel) => imovel.tipo?.toLowerCase() === tipoSelecionado.toLowerCase()
      );
    }

    if (negocio !== 'Todos') {
      resultado = resultado.filter((imovel) => {
        if (imovel.negocio === 'Ambos') return true;
        return imovel.negocio?.toLowerCase() === negocio.toLowerCase();
      });
    }

    if (busca) {
      resultado = resultado.filter(
        (imovel) =>
          imovel.titulo?.toLowerCase().includes(busca.toLowerCase()) ||
          imovel.localizacao?.toLowerCase().includes(busca.toLowerCase()) ||
          imovel.endereco?.cidade?.toLowerCase().includes(busca.toLowerCase())
      );
    }

    setImoveisFiltrados(resultado);
  };

return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Image 
            source={LogoMiyazi} 
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.appName}>Miyazi</Text>
          <Text style={styles.appSubtitle}>Imobiliária</Text>
        </View>
        <TouchableOpacity
          style={styles.adminButton}
          onPress={() => router.push('/login')}
        >
          <Text style={styles.adminButtonText}>Admin</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Busca */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar imóveis..."
            placeholderTextColor={colors.textSecondary}
            value={busca}
            onChangeText={setBusca}
          />
        </View>

        {/* Filtro por tipo */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtrosContainer}
          contentContainerStyle={styles.filtrosContent}
        >
          {tipos.map((tipo) => (
            <TouchableOpacity
              key={tipo}
              style={[
                styles.filtroButton,
                tipoSelecionado === tipo && styles.filtroButtonActive,
              ]}
              onPress={() => setTipoSelecionado(tipo)}
            >
              <Text
                style={[
                  styles.filtroButtonText,
                  tipoSelecionado === tipo && styles.filtroButtonTextActive,
                ]}
              >
                {tipo}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Filtro por negócio */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtrosContainer}
          contentContainerStyle={styles.filtrosContent}
        >
          {negocios.map((neg) => (
            <TouchableOpacity
              key={neg}
              style={[
                styles.filtroButton,
                negocio === neg && styles.filtroButtonActive,
              ]}
              onPress={() => setNegocio(neg)}
            >
              <Text
                style={[
                  styles.filtroButtonText,
                  negocio === neg && styles.filtroButtonTextActive,
                ]}
              >
                {neg}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Resultados */}
        <View style={styles.headerLista}>
          <Text style={styles.resultadoText}>
            {imoveisFiltrados.length}{' '}
            {imoveisFiltrados.length === 1 ? 'imóvel encontrado' : 'imóveis encontrados'}
          </Text>
        </View>

        {/* Lista de imóveis */}
        <View style={styles.listaContainer}>
          {loading ? (
            <Text style={styles.loadingText}>Carregando...</Text>
          ) : imoveisFiltrados.length > 0 ? (
            imoveisFiltrados.map((imovel) => (
              <TouchableOpacity
                key={imovel.id}
                style={styles.card}
                onPress={() =>
                  router.push({
                    pathname: '/detalhes',
                    params: { id: imovel.id },
                  })
                }
              >
                <Image
                  source={{
                    uri: imovel.imagem || 'https://via.placeholder.com/400x200',
                  }}
                  style={styles.image}
                  resizeMode="cover"
                />
                <View style={styles.cardContent}>
                  <View style={styles.badges}>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{imovel.tipo}</Text>
                    </View>
                    {imovel.negocio && (
                      <View style={[styles.badge, styles.badgeSecondary]}>
                        <Text style={styles.badgeText}>{imovel.negocio}</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.titulo}>{imovel.titulo}</Text>
                  <Text style={styles.preco}>
                    R$ {imovel.valorVenda || imovel.valorAluguel || imovel.preco}
                  </Text>
                  <Text style={styles.localizacao}>
                    {imovel.endereco?.cidade && imovel.endereco?.estado
                      ? `${imovel.endereco.cidade} - ${imovel.endereco.estado}`
                      : imovel.localizacao || 'Localização não informada'}
                  </Text>
                  {(imovel.quartos || imovel.banheiros) && (
                    <View style={styles.detalhes}>
                      {imovel.quartos && (
                        <Text style={styles.detalheText}>🛏️ {imovel.quartos}</Text>
                      )}
                      {imovel.banheiros && (
                        <Text style={styles.detalheText}>🚿 {imovel.banheiros}</Text>
                      )}
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>😔</Text>
              <Text style={styles.emptyTitle}>Nenhum imóvel encontrado</Text>
              <Text style={styles.emptySubtext}>
                Tente ajustar os filtros de busca
              </Text>
            </View>
          )}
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
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
logo: {
    width: 50,
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
logoImage: {
    width: '80%', 
    height: '80%',
  },
  headerInfo: {
    flex: 1,
  },
  appName: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  appSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  adminButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  adminButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  searchInput: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filtrosContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  filtrosContent: {
    gap: 8,
  },
  filtroButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filtroButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filtroButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filtroButtonTextActive: {
    color: '#fff',
  },
  headerLista: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
  },
  resultadoText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  listaContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
    height: 200,
    backgroundColor: colors.border,
  },
  cardContent: {
    padding: 16,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  badge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeSecondary: {
    backgroundColor: colors.secondary,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  titulo: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  preco: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 4,
  },
  localizacao: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 8,
  },
  detalhes: {
    flexDirection: 'row',
    gap: 12,
  },
  detalheText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});