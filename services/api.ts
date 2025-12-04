const API_URL = "https://api-imobiliaria-757o.onrender.com";

export interface Endereco {
  rua: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;
}

export interface Imovel {
  id?: string;
  titulo: string;
  descricao: string;
  tipo: 'Casa' | 'Apartamento';
  negocio: 'Venda' | 'Aluguel' | 'Ambos';
  valorVenda?: string;
  valorAluguel?: string;
  preco?: string;
  endereco: Endereco;
  localizacao?: string;
  imagem: string;
  quartos?: number;
  banheiros?: number;
  area?: number;
  corretorId?: string;
  corretorNome?: string;
  corretorWhatsapp?: string;
  disponivel?: boolean;
  aprovado?: boolean;
  criadoEm?: string;
  atualizadoEm?: string;
}

// Listar todos os imóveis
export const listarImoveis = async (): Promise<Imovel[]> => {
  try {
    const response = await fetch(`${API_URL}/imoveis`);
    const data = await response.json();
    console.log('Resposta da API:', data);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Erro ao listar imóveis:', error);
    return [];
  }
};

// Buscar imóvel por ID
export const buscarImovel = async (id: string): Promise<Imovel | null> => {
  try {
    const response = await fetch(`${API_URL}/imoveis/${id}`);
    return await response.json();
  } catch (error) {
    console.error('Erro ao buscar imóvel:', error);
    return null;
  }
};

// Criar imóvel
export const criarImovel = async (imovel: Partial<Imovel>): Promise<Imovel> => {
  try {
    const response = await fetch(`${API_URL}/imoveis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(imovel),
    });
    return await response.json();
  } catch (error) {
    console.error('Erro ao criar imóvel:', error);
    throw error;
  }
};

// Atualizar imóvel
export const atualizarImovel = async (id: string, imovel: Partial<Imovel>): Promise<Imovel> => {
  try {
    const response = await fetch(`${API_URL}/imoveis/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(imovel),
    });
    return await response.json();
  } catch (error) {
    console.error('Erro ao atualizar imóvel:', error);
    throw error;
  }
};

// Deletar imóvel
export const deletarImovel = async (id: string): Promise<void> => {
  try {
    await fetch(`${API_URL}/imoveis/${id}`, {
      method: 'DELETE',
    });
  } catch (error) {
    console.error('Erro ao deletar imóvel:', error);
    throw error;
  }
};

// Aprovar imóvel (admin)
export const aprovarImovel = async (id: string, aprovado: boolean): Promise<Imovel> => {
    try {
        // 1. Buscar os dados ATUAIS do imóvel
        const imovelAtual = await buscarImovel(id); 

        if (!imovelAtual) {
            throw new Error('Imóvel não encontrado para aprovação');
        }

        // 2. Fazer o merge do status de aprovação
        const dadosCompletosAtualizados = {
            ...imovelAtual, // Mantém todos os dados
            aprovado: aprovado, // Apenas atualiza o status
        };

        // 3. Usar PUT para sobrescrever o documento INTEIRO com todos os dados
        const response = await fetch(`${API_URL}/imoveis/${id}`, {
            method: 'PUT', // <--- MUDANÇA: Usar PUT
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosCompletosAtualizados),
        });
        
        return await response.json();
    } catch (error) {
        console.error('Erro ao aprovar imóvel:', error);
        throw error;
    }
};