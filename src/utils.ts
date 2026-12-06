import { Alert, Linking } from 'react-native';

// Converte graus em direção: N, NE, L, SE, S, SO, O, NO
export function direcao(graus: number): string {
  const nomes = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
  const indice = Math.round(graus / 45) % 8;
  return nomes[indice];
}

// Formata "segundos desde 1970" em data e hora
export function formatarData(segundos: number): string {
  const data = new Date(segundos * 1000);
  return data.toLocaleDateString('pt-BR') + ' ' + data.toLocaleTimeString('pt-BR');
}

// Mensagem mostrada quando o usuário nega uma permissão
export function avisarPermissaoNegada(recurso: string) {
  Alert.alert(
    'Permissão negada',
    `Sem permissão de ${recurso} não é possível continuar. Você pode liberar nas configurações do aparelho.`,
    [
      { text: 'Agora não', style: 'cancel' },
      { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
    ]
  );
}
