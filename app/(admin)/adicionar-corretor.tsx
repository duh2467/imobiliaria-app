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
import { colors } from '../../constants/colors';
import { cadastrarCorretorComoAdmin } from '../../services/auth';

export default function AdicionarCorretor() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [creci, setCreci] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [senhaTemporaria, setSenhaTemporaria] = useState('');

  const gerarSenhaAleatoria = () => {
    const senha = Math.random().toString(36).slice(-8);
    setSenhaTemporaria(senha);
    Alert.alert(
      'Senha Gerada',
      `Senha temporária: ${senha}\n\nAnote esta senha para enviar ao corretor.`,
      [{ text: 'OK' }]
    );
  };

const handleCadastrar = async () => {
  if (!nome || !email || !creci || !whatsapp || !senhaTemporaria) {
    Alert.alert('Erro', 'Preencha todos os campos');
    return;
  }

  // Validar formato do WhatsApp
  const whatsappLimpo = whatsapp.replace(/\D/g, '');
  if (whatsappLimpo.length < 10) {
    Alert.alert('Erro', 'WhatsApp inválido. Use o formato: (11) 99999-9999');
    return;
  }

  try {
    setLoading(true);

    // Usar a nova função que não desloga o admin
    await cadastrarCorretorComoAdmin(
      email,
      senhaTemporaria,
      nome,
      creci,
      whatsappLimpo
    );

    Alert.alert(
      'Sucesso!',
      `Corretor cadastrado com sucesso!\n\nCredenciais:\nEmail: ${email}\nSenha: ${senhaTemporaria}\n\n⚠️ Envie estas credenciais ao corretor.`,
      [
        {
          text: 'OK',
          onPress: () => router.back(),
        },
      ]
    );
  } catch (error: any) {
    console.error('Erro ao cadastrar corretor:', error);
    
    let mensagem = 'Não foi possível cadastrar o corretor';
    if (error.message.includes('email-already-in-use')) {
      mensagem = 'Este email já está cadastrado';
    }
    
    Alert.alert('Erro', mensagem);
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
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backButton}>← Voltar</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cadastrar Corretor</Text>
          <Text style={styles.headerSubtitle}>
            Preencha os dados do novo corretor
          </Text>
        </View>

        {/* Formulário */}
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Nome Completo *</Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do corretor"
              placeholderTextColor={colors.textSecondary}
              value={nome}
              onChangeText={setNome}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              placeholder="email@exemplo.com"
              placeholderTextColor={colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>CRECI *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: 12345-F"
              placeholderTextColor={colors.textSecondary}
              value={creci}
              onChangeText={setCreci}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>WhatsApp *</Text>
            <TextInput
              style={styles.input}
              placeholder="(11) 99999-9999"
              placeholderTextColor={colors.textSecondary}
              value={whatsapp}
              onChangeText={setWhatsapp}
              keyboardType="phone-pad"
            />
            <Text style={styles.helperText}>
              Será usado para contato dos clientes
            </Text>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Senha Temporária *</Text>
            <View style={styles.senhaContainer}>
              <TextInput
                style={[styles.input, styles.senhaInput]}
                placeholder="Clique em gerar senha"
                placeholderTextColor={colors.textSecondary}
                value={senhaTemporaria}
                onChangeText={setSenhaTemporaria}
                secureTextEntry={false}
              />
              <TouchableOpacity
                style={styles.gerarSenhaButton}
                onPress={gerarSenhaAleatoria}
              >
                <Text style={styles.gerarSenhaText}>Gerar</Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.helperText}>
              Anote esta senha para enviar ao corretor
            </Text>
          </View>

          <View style={styles.alertBox}>
            <Text style={styles.alertIcon}>ℹ️</Text>
            <Text style={styles.alertText}>
              Após cadastrar, envie o email e senha temporária para o corretor. Ele
              deve trocar a senha no primeiro acesso.
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleCadastrar}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Cadastrando...' : '✓ Cadastrar Corretor'}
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
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  form: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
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
  helperText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 4,
  },
  senhaContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  senhaInput: {
    flex: 1,
  },
  gerarSenhaButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    borderRadius: 12,
    justifyContent: 'center',
  },
  gerarSenhaText: {
    color: '#fff',
    fontWeight: '600',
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
  button: {
    backgroundColor: colors.success,
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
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