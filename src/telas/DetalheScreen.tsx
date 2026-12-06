import { Alert, Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { File } from 'expo-file-system';
import { excluirRegistro } from '../armazenamento';
import { Registro } from '../tipos';
import { direcao, formatarData } from '../utils';

type Props = {
  registro: Registro;
  onVoltar: () => void;
};

export default function DetalheScreen({ registro, onVoltar }: Props) {
  function confirmarExclusao() {
    Alert.alert('Excluir', `Deseja excluir "${registro.titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: excluir },
    ]);
  }

  async function excluir() {
    try {
      const arquivo = new File(registro.foto);
      if (arquivo.exists) {
        arquivo.delete();
      }
    } catch (erro) {
      // se a foto já não existir, segue excluindo o registro
    }
    await excluirRegistro(registro.id);
    onVoltar();
  }

  // Extra (D8): mostrar a posição da foto no mapa
  function abrirMapa() {
    const url = `https://www.google.com/maps/search/?api=1&query=${registro.latitude},${registro.longitude}`;
    Linking.openURL(url);
  }

  const temPosicao = registro.latitude !== null && registro.longitude !== null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={onVoltar}>
        <Text style={styles.voltar}>← Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>{registro.titulo}</Text>
      <Image source={{ uri: registro.foto }} style={styles.foto} />

      <Text style={styles.dado}>Data: {formatarData(registro.criado_em)}</Text>
      <Text style={styles.dado}>
        Origem da foto: {registro.origem === 'camera' ? 'Câmera' : 'Galeria'}
      </Text>
      <Text style={styles.dado}>
        Latitude: {temPosicao ? registro.latitude!.toFixed(5) : 'indisponível'}
      </Text>
      <Text style={styles.dado}>
        Longitude: {temPosicao ? registro.longitude!.toFixed(5) : 'indisponível'}
      </Text>
      <Text style={styles.dado}>
        Precisão: {registro.precisao !== null ? `${registro.precisao.toFixed(1)} m` : 'indisponível'}
      </Text>
      <Text style={styles.dado}>
        Rumo:{' '}
        {registro.rumo !== null
          ? `${direcao(registro.rumo)}, ${registro.rumo.toFixed(0)}°`
          : 'sem bússola'}
      </Text>

      {registro.origem === 'galeria' && (
        <Text style={styles.aviso}>
          Posição e rumo são dados do momento do registro, não de quando a foto foi tirada.
        </Text>
      )}

      {temPosicao && (
        <TouchableOpacity style={styles.botao} onPress={abrirMapa}>
          <Text style={styles.textoBotao}>Ver no mapa</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={[styles.botao, styles.botaoVermelho]} onPress={confirmarExclusao}>
        <Text style={styles.textoBotao}>Excluir</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  voltar: { color: '#2e7d32', fontSize: 16, marginBottom: 8 },
  titulo: { fontSize: 24, fontWeight: 'bold', marginBottom: 10 },
  foto: { width: '100%', height: 320, borderRadius: 8, marginBottom: 12 },
  dado: { fontSize: 16, marginBottom: 4 },
  aviso: { color: '#e65100', fontStyle: 'italic', marginVertical: 8 },
  botao: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 8, marginTop: 10 },
  botaoVermelho: { backgroundColor: '#c62828' },
  textoBotao: { color: '#fff', textAlign: 'center', fontWeight: 'bold' },
});
