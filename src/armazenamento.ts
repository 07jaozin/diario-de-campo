import AsyncStorage from '@react-native-async-storage/async-storage';
import { Registro } from './tipos';

const CHAVE = '@diario:registros';

// Lê a lista inteira guardada no AsyncStorage (texto JSON)
export async function carregarRegistros(): Promise<Registro[]> {
  const texto = await AsyncStorage.getItem(CHAVE);
  if (texto === null) {
    return [];
  }
  return JSON.parse(texto);
}

// Grava a lista inteira no AsyncStorage
export async function salvarRegistros(lista: Registro[]): Promise<void> {
  await AsyncStorage.setItem(CHAVE, JSON.stringify(lista));
}

export async function adicionarRegistro(registro: Registro): Promise<void> {
  const lista = await carregarRegistros();
  lista.unshift(registro); // o mais novo fica no topo
  await salvarRegistros(lista);
}

export async function excluirRegistro(id: string): Promise<void> {
  const lista = await carregarRegistros();
  const novaLista = lista.filter((r) => r.id !== id);
  await salvarRegistros(novaLista);
}
