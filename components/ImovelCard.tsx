import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { colors } from '../constants/colors';
import { Imovel } from '../services/api';

interface ImovelCardProps {
  imovel: Imovel;
  onPress?: () => void;
}

export const ImovelCard: React.FC<ImovelCardProps> = ({ imovel, onPress }) => {
  const router = useRouter();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push({
        pathname: '/(usuario)/detalhes',
        params: { id: imovel.id }
      });
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={handlePress}>
      <Image 
        source={{ uri: imovel.imagem || 'https://via.placeholder.com/400x200' }} 
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.content}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{imovel.tipo}</Text>
        </View>
        <Text style={styles.titulo}>{imovel.titulo}</Text>
        <Text style={styles.preco}>R$ {imovel.preco}</Text>
        <Text style={styles.localizacao}>{imovel.localizacao}</Text>
        {(imovel.quartos || imovel.banheiros) && (
          <View style={styles.detalhes}>
            {imovel.quartos && (
              <Text style={styles.detalheText}>🛏️ {imovel.quartos} quartos</Text>
            )}
            {imovel.banheiros && (
              <Text style={styles.detalheText}>🚿 {imovel.banheiros} banheiros</Text>
            )}
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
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
  content: {
    padding: 16,
  },
  badge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 8,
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
});