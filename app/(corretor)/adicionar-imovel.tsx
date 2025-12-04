import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { colors } from '../../constants/colors';
import { criarImovel } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AdicionarImovelCorretor() {
  const router = useRouter();
  const { dadosUsuario } = useAuth();
  const [loading, setLoading] = useState(false);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [tipo, setTipo] = useState<'Casa' | 'Apartamento'>('Casa');
  const [negocio, setNegocio] = useState<'Venda' | 'Aluguel' | 'Ambos'>('Venda');
  const [valorVenda, setValorVenda] = useState('');
  const [valorAluguel, setValorAluguel] = useState('');
  const [imagem, setImagem] = useState('');
  
  const [rua, setRua] = useState('');
  const [numero, setNumero] = useState('');
  const [bairro, setBairro] = useState('');
  const [cidade, setCidade] = useState('');
  const [estado, setEstado] = useState('');
  const [cep, setCep] = useState('');
  
  const [quartos, setQuartos] = useState('');
  const [banheiros, setBanheiros] = useState('');
  const [area, setArea] = useState('');

  const handleSalvar = async () => {
    if (!titulo || !tipo || !negocio) {
      Alert.alert('Erro', 'Preencha os campos obrigatórios');
      return;
    }

    if (negocio === 'Venda' && !valorVenda) {
      Alert.alert('Erro', 'Preencha o valor de venda');
      return;
    }

    if (negocio === 'Aluguel' && !valorAluguel) {
      Alert.alert('Erro', 'Preencha o valor do aluguel');
      return;
    }

    if (negocio === 'Ambos' && (!valorVenda || !valorAluguel)) {
      Alert.alert('Erro', 'Preencha ambos os valores');
      return;
    }

    if (!rua || !numero || !bairro || !cidade || !estado || !cep) {
      Alert.alert('Erro', 'Preencha o endereço completo');
      return;
    }

    try {
      setLoading(true);

      const novoImovel = {
        titulo,
        descricao,
        tipo,
        negocio,
        valorVenda: negocio !== 'Aluguel' ? valorVenda : undefined,
        valorAluguel: negocio !== 'Venda' ? valorAluguel : undefined,
        preco: valorVenda || valorAluguel,
        endereco: {
          rua,
          numero,
          bairro,
          cidade,
          estado,
          cep,
        },
        localizacao: `${cidade} - ${estado}`,
        imagem: imagem || 'https://via.placeholder.com/400x300',
        quartos: quartos ? parseInt(quartos) : undefined,
        banheiros: banheiros ? parseInt(banheiros) : undefined,
        area: area ? parseFloat(area) : undefined,
        corretorId: dadosUsuario?.uid,
        corretorNome: dadosUsuario?.nome,
        corretorWhatsapp: dadosUsuario?.whatsapp,
        disponivel: true,
        aprovado: false, // Corretor precisa de aprovação
      };

      await criarImovel(novoImovel);

      Alert.alert(
        'Sucesso!',
        'Imóvel cadastrado! Aguarde a aprovação do administrador para que ele fique visível no site.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Erro ao salvar imóvel:', error);
      Alert.alert('Erro', 'Não foi possível cadastrar o imóvel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Adicionar Imóvel</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.alertBox}>
            <Text style={styles.alertIcon}>ℹ️</Text>
            <Text style={styles.alertText}>
              Seu imóvel será enviado para aprovação do administrador antes de ficar visível no site.
            </Text>
          </View>

          <Text style={styles.sectionTitle}>📋 Informações Básicas</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Título *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Casa moderna com piscina"
              placeholderTextColor={colors.textSecondary}
              value={titulo}
              onChangeText={setTitulo}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Tipo *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={tipo}
                onValueChange={(value) => setTipo(value)}
                style={styles.picker}
              >
                <Picker.Item label="Casa" value="Casa" />
                <Picker.Item label="Apartamento" value="Apartamento" />
              </Picker>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Negócio *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={negocio}
                onValueChange={(value) => setNegocio(value)}
                style={styles.picker}
              >
                <Picker.Item label="Venda" value="Venda" />
                <Picker.Item label="Aluguel" value="Aluguel" />
                <Picker.Item label="Ambos" value="Ambos" />
              </Picker>
            </View>
          </View>

          {(negocio === 'Venda' || negocio === 'Ambos') && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Valor de Venda *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 450000"
                placeholderTextColor={colors.textSecondary}
                value={valorVenda}
                onChangeText={setValorVenda}
                keyboardType="numeric"
              />
            </View>
          )}

          {(negocio === 'Aluguel' || negocio === 'Ambos') && (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Valor do Aluguel *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 2500"
                placeholderTextColor={colors.textSecondary}
                value={valorAluguel}
                onChangeText={setValorAluguel}
                keyboardType="numeric"
              />
            </View>
          )}

          <Text style={styles.sectionTitle}>📍 Endereço</Text>

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 3 }]}>
              <Text style={styles.label}>Rua *</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome da rua"
                placeholderTextColor={colors.textSecondary}
                value={rua}
                onChangeText={setRua}
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={styles.label}>Número *</Text>
              <TextInput
                style={styles.input}
                placeholder="123"
                placeholderTextColor={colors.textSecondary}
                value={numero}
                onChangeText={setNumero}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Bairro *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do bairro"
              placeholderTextColor={colors.textSecondary}
              value={bairro}
              onChangeText={setBairro}
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 2 }]}>
              <Text style={styles.label}>Cidade *</Text>
              <TextInput
                style={styles.input}
                placeholder="Cidade"
                placeholderTextColor={colors.textSecondary}
                value={cidade}
                onChangeText={setCidade}
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1 }]}>
              <Text style={styles.label}>Estado *</Text>
              <TextInput
                style={styles.input}
                placeholder="SP"
                placeholderTextColor={colors.textSecondary}
                value={estado}
                onChangeText={setEstado}
                maxLength={2}
                autoCapitalize="characters"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>CEP *</Text>
            <TextInput
              style={styles.input}
              placeholder="12345-678"
              placeholderTextColor={colors.textSecondary}
              value={cep}
              onChangeText={setCep}
              keyboardType="numeric"
            />
          </View>

          <Text style={styles.sectionTitle}>🏠 Características</Text>

          <View style={styles.row}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Quartos</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                value={quartos}
                onChangeText={setQuartos}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Banheiros</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                value={banheiros}
                onChangeText={setBanheiros}
                keyboardType="numeric"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Área (m²)</Text>
              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                value={area}
                onChangeText={setArea}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Descrição</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descreva o imóvel..."
              placeholderTextColor={colors.textSecondary}
              value={descricao}
              onChangeText={setDescricao}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>URL da Imagem</Text>
            <TextInput
              style={styles.input}
              placeholder="https://exemplo.com/imagem.jpg"
              placeholderTextColor={colors.textSecondary}
              value={imagem}
              onChangeText={setImagem}
            />
            <Text style={styles.helperText}>Deixe em branco para usar imagem padrão</Text>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSalvar}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Cadastrando...' : '✓ Cadastrar Imóvel'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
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
  },
  form: {
    padding: 20,
  },
  alertBox: {
    flexDirection: 'row',
    backgroundColor: '#E8F4FD',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#B3D9F2',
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
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 16,
    marginTop: 8,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textArea: {
    height: 120,
  },
  helperText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  pickerContainer: {
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  picker: {
    color: colors.text,
  },
  button: {
    backgroundColor: colors.success,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});