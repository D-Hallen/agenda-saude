export interface ViaCepResponse {
    cep: string;
    logradouro: string;
    complemento: string;
    bairro: string;
    localidade: string;
    uf: string;
    erro?: string;
}

export async function buscarEndereco(cep: string): Promise<ViaCepResponse | null> {
    const cleanCep = cep.replace(/\D/g, ''); // Remove caracteres não numéricos
    if (cleanCep.length !== 8) {
        throw new Error('CEP inválido. Deve conter 8 dígitos.');
    }

    try{
        const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
    
        const data: ViaCepResponse = await response.json();
        if (data.erro) {
            return null;
        }

        return data;
    } catch (error) {
        console.error('Erro ao buscar endereço:', error);
        return null;
    }
}