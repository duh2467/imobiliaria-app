import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors } from '../constants/colors';
import { buscarImovel, Imovel } from '../services/api';

export default function DetalhesPublico() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [imovel, setImovel] = useState<Imovel | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    carregarImovel();
  }, []);

  const carregarImovel = async () => {
    try {
      setLoading(true);
      const dados = await buscarImovel(params.id as string);
      setImovel(dados);
    } catch (error) {
      console.error('Erro ao carregar imóvel:', error);
      Alert.alert('Erro', 'Não foi possível carregar os detalhes do imóvel');
    } finally {
      setLoading(false);
    }
  };

  const handleContato = () => {
    if (!imovel) return;

    const whatsapp = imovel.corretorWhatsapp || '5511999999999';
    const mensagem = `Olá! Tenho interesse no imóvel: ${imovel.titulo}\n\nTipo: ${imovel.tipo}\nPreço: R$ ${imovel.valorVenda || imovel.valorAluguel || imovel.preco}`;
    
    const whatsappUrl = `whatsapp://send?phone=${whatsapp}&text=${encodeURIComponent(mensagem)}`;

    Linking.canOpenURL(whatsappUrl)
      .then((supported) => {
        if (supported) {
          Linking.openURL(whatsappUrl);
        } else {
          Alert.alert('Erro', 'WhatsApp não está instalado');
        }
      })
      .catch(() => Alert.alert('Erro', 'Não foi possível abrir o WhatsApp'));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  if (!imovel) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Imóvel não encontrado</Text>
        <TouchableOpacity style={styles.button} onPress={() => router.back()}>
          <Text style={styles.buttonText}>Voltar</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Imagem */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imovel.imagem || 'https://via.placeholder.com/400x300' }}
            style={styles.image}
            resizeMode="cover"
          />
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
        </View>

        {/* Conteúdo */}
        <View style={styles.content}>
          {/* Badges */}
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

          {/* Título */}
          <Text style={styles.titulo}>{imovel.titulo}</Text>

          {/* Preço */}
          {imovel.negocio === 'Ambos' ? (
            <View style={styles.precosContainer}>
              {imovel.valorVenda && (
                <View style={styles.precoItem}>
                  <Text style={styles.precoLabel}>Venda</Text>
                  <Text style={styles.preco}>R$ {imovel.valorVenda}</Text>
                </View>
              )}
              {imovel.valorAluguel && (
                <View style={styles.precoItem}>
                  <Text style={styles.precoLabel}>Aluguel</Text>
                  <Text style={styles.preco}>R$ {imovel.valorAluguel}/mês</Text>
                </View>
              )}
            </View>
          ) : (
            <Text style={styles.preco}>
              R$ {imovel.valorVenda || imovel.valorAluguel || imovel.preco}
              {imovel.negocio === 'Aluguel' && '/mês'}
            </Text>
          )}

          {/* Localização */}
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>📍</Text>
            <View>
              {imovel.endereco ? (
                <>
                  <Text style={styles.infoText}>
                    {imovel.endereco.rua}, {imovel.endereco.numero}
                  </Text>
                  <Text style={styles.infoText}>
                    {imovel.endereco.bairro} - {imovel.endereco.cidade}/{imovel.endereco.estado}
                  </Text>
                  <Text style={styles.infoTextSmall}>CEP: {imovel.endereco.cep}</Text>
                </>
              ) : (
                <Text style={styles.infoText}>{imovel.localizacao || 'Não informado'}</Text>
              )}
            </View>
          </View>

          {/* Características */}
          {(imovel.quartos || imovel.banheiros || imovel.area) && (
            <View style={styles.caracteristicasContainer}>
              {imovel.quartos && (
                <View style={styles.caracteristica}>
                  <Text style={styles.caracteristicaIcone}>🛏️</Text>
                  <Text style={styles.caracteristicaTexto}>{imovel.quartos} quartos</Text>
                </View>
              )}
              {imovel.banheiros && (
                <View style={styles.caracteristica}>
                  <Text style={styles.caracteristicaIcone}>🚿</Text>
                  <Text style={styles.caracteristicaTexto}>{imovel.banheiros} banheiros</Text>
                </View>
              )}
              {imovel.area && (
                <View style={styles.caracteristica}>
                  <Text style={styles.caracteristicaIcone}>📐</Text>
                  <Text style={styles.caracteristicaTexto}>{imovel.area}m²</Text>
                </View>
              )}
            </View>
          )}

          {/* Descrição */}
          {imovel.descricao && (
            <View style={styles.secao}>
              <Text style={styles.secaoTitulo}>Descrição</Text>
              <Text style={styles.descricao}>{imovel.descricao}</Text>
            </View>
          )}

          {/* Corretor */}
          {imovel.corretorNome && (
            <View style={styles.corretorCard}>
              <Text style={styles.corretorTitulo}>Corretor Responsável</Text>
              <Text style={styles.corretorNome}>{imovel.corretorNome}</Text>
            </View>
          )}

          {/* Botão de contato */}
          <TouchableOpacity style={styles.contatoButton} onPress={handleContato}>
            <Text style={styles.contatoButtonText}>💬 Entrar em contato via WhatsApp</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: colors.textSecondary,
    marginBottom: 20,
  },
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 300,
    backgroundColor: colors.border,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: colors.text,
  },
  content: {
    padding: 20,
  },
  badges: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  badge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeSecondary: {
    backgroundColor: colors.secondary,
  },
  badgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  titulo: {
    fontSize: 26,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  precosContainer: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  precoItem: {
    flex: 1,
  },
  precoLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  preco: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  infoIcon: {
    fontSize: 18,
    marginRight: 8,
    marginTop: 2,
  },
  infoText: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
  },
  infoTextSmall: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  caracteristicasContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  caracteristica: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  caracteristicaIcone: {
    fontSize: 18,
    marginRight: 8,
  },
  caracteristicaTexto: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600',
  },
  secao: {
    marginBottom: 24,
  },
  secaoTitulo: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  descricao: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  corretorCard: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  corretorTitulo: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  corretorNome: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  contatoButton: {
    backgroundColor: colors.success,
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  contatoButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});