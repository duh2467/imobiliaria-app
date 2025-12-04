import React, { useState, useEffect } from 'react';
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
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { colors } from '../../constants/colors';
import { atualizarImovel, buscarImovel } from '../../services/api';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { DadosUsuario } from '../../services/auth';

export default function EditarImovelAdmin() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [loadingDados, setLoadingDados] = useState(true);
  const [corretores, setCorretores] = useState<DadosUsuario[]>([]);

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
  
  const [corretorSelecionado, setCorretorSelecionado] = useState('');

  useEffect(() => {
    carregarDados();
    carregarCorretores();
  }, []);

  const carregarCorretores = async () => {
    try {
      const corretoresQuery = query(
        collection(db, 'usuarios'),
        where('tipo', '==', 'corretor'),
        where('ativo', '==', true)
      );
      const snapshot = await getDocs(corretoresQuery);
      
      const dados: DadosUsuario[] = [];
      snapshot.forEach((doc) => {
        dados.push({ ...doc.data(), uid: doc.id } as DadosUsuario);
      });
      
      setCorretores(dados);
    } catch (error) {
      console.error('Erro ao carregar corretores:', error);
    }
  };

  const carregarDados = async () => {
    try {
      setLoadingDados(true);
      
      if (params.id) {
        const imovel = await buscarImovel(params.id as string);
        
        if (imovel) {
          setTitulo(imovel.titulo || '');
          setDescricao(imovel.descricao || '');
          setTipo(imovel.tipo || 'Casa');
          setNegocio(imovel.negocio || 'Venda');
          setValorVenda(imovel.valorVenda || '');
          setValorAluguel(imovel.valorAluguel || '');
          setImagem(imovel.imagem || '');
          
          setRua(imovel.endereco?.rua || '');
          setNumero(imovel.endereco?.numero || '');
          setBairro(imovel.endereco?.bairro || '');
          setCidade(imovel.endereco?.cidade || '');
          setEstado(imovel.endereco?.estado || '');
          setCep(imovel.endereco?.cep || '');
          
          setQuartos(imovel.quartos?.toString() || '');
          setBanheiros(imovel.banheiros?.toString() || '');
          setArea(imovel.area?.toString() || '');
          
          setCorretorSelecionado(imovel.corretorId || '');
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados do imóvel');
    } finally {
      setLoadingDados(false);
    }
  };

  const handleSalvar = async () => {
    if (!titulo || !tipo || !negocio || !corretorSelecionado) {
      Alert.alert('Erro', 'Preencha os campos obrigatórios');
      return;
    }

    try {
      setLoading(true);

      const corretorDados = corretores.find((c) => c.uid === corretorSelecionado);

      const dadosAtualizados = {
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
        corretorId: corretorSelecionado,
        corretorNome: corretorDados?.nome,
        corretorWhatsapp: corretorDados?.whatsapp,
      };

      await atualizarImovel(params.id as string, dadosAtualizados);

      Alert.alert('Sucesso!', 'Imóvel atualizado!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error('Erro ao atualizar imóvel:', error);
      Alert.alert('Erro', 'Não foi possível atualizar o imóvel');
    } finally {
      setLoading(false);
    }
  };

  if (loadingDados) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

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
          <Text style={styles.headerTitle}>Editar Imóvel</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>📋 Informações Básicas</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Título *</Text>
            <TextInput
              style={styles.input}
              placeholder="Título"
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
</View>
      <Text style={styles.sectionTitle}>👤 Corretor Responsável</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Selecione o Corretor *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={corretorSelecionado}
            onValueChange={(value) => setCorretorSelecionado(value)}
            style={styles.picker}
          >
            <Picker.Item label="Selecione um corretor" value="" />
            {corretores.map((corretor) => (
              <Picker.Item
                key={corretor.uid}
                label={`${corretor.nome} - CRECI: ${corretor.creci}`}
                value={corretor.uid}
              />
            ))}
          </Picker>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSalvar}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Salvando...' : '✓ Salvar Alterações'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.cancelButton} onPress={() => router.back()}>
        <Text style={styles.cancelButtonText}>Cancelar</Text>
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
backgroundColor: colors.primary,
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
cancelButton: {
backgroundColor: colors.card,
padding: 18,
borderRadius: 12,
alignItems: 'center',
marginTop: 12,
borderWidth: 1,
borderColor: colors.border,
},
cancelButtonText: {
color: colors.textSecondary,
fontSize: 16,
fontWeight: '600',
},
});
