import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Directory, File, Paths } from 'expo-file-system';
import Bussola from '../componentes/Bussola';
import { adicionarRegistro } from '../armazenamento';
import { Registro } from '../tipos';
import { avisarPermissaoNegada } from '../utils';

type Props = {
  onVoltar: () => void;
};

export default function NovoRegistroScreen({ onVoltar }: Props) {
  const [fotoUri, setFotoUri] = useState<string | null>(null);
  const [origem, setOrigem] = useState<'camera' | 'galeria'>('camera');
  const [titulo, setTitulo] = useState('');
  const [salvando, setSalvando] = useState(false);

  // guarda o último rumo lido pela bússola
  const rumoAtual = useRef<number | null>(null);

  async function tirarFoto() {
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (permissao.status !== 'granted') {
      avisarPermissaoNegada('câmera');
      return;
    }

    const resultado = await ImagePicker.launchCameraAsync({ quality: 0.7 });
    if (resultado.canceled) {
      return; // usuário cancelou: não faz nada
    }
    setFotoUri(resultado.assets[0].uri);
    setOrigem('camera');
  }

  async function escolherDaGaleria() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissao.status !== 'granted') {
      avisarPermissaoNegada('galeria');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (resultado.canceled) {
      Alert.alert('Nenhuma foto escolhida', 'Você cancelou a escolha da foto.');
      return;
    }
    setFotoUri(resultado.assets[0].uri);
    setOrigem('galeria');
  }

  // Lê a posição atual. Se não conseguir, devolve null (o app não trava)
  async function lerPosicao() {
    const permissao = await Location.requestForegroundPermissionsAsync();
    if (permissao.status !== 'granted') {
      avisarPermissaoNegada('localização');
      return null;
    }
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      return pos.coords;
    } catch (erro) {
      Alert.alert('GPS', 'Não foi possível obter a localização. O registro será salvo sem ela.');
      return null;
    }
  }

  // Copia a foto do cache para a pasta de documentos do app
  function copiarFoto(uriOrigem: string, id: string): string {
    const pasta = new Directory(Paths.document, 'fotos');
    if (!pasta.exists) {
      pasta.create();
    }
    const destino = new File(pasta, id + '.jpg');
    new File(uriOrigem).copy(destino);
    return destino.uri;
  }

  async function salvar() {
    if (fotoUri === null) {
      Alert.alert('Atenção', 'Tire ou escolha uma foto primeiro.');
      return;
    }
    if (titulo.trim() === '') {
      Alert.alert('Atenção', 'Digite um título.');
      return;
    }

    setSalvando(true);
    const rumo = rumoAtual.current; // rumo no momento do registro
    const coords = await lerPosicao();

    try {
      const id = Date.now().toString();
      const registro: Registro = {
        id: id,
        titulo: titulo.trim(),
        foto: copiarFoto(fotoUri, id),
        origem: origem,
        criado_em: Math.floor(Date.now() / 1000),
        latitude: coords ? coords.latitude : null,
        longitude: coords ? coords.longitude : null,
        precisao: coords ? coords.accuracy : null,
        rumo: rumo,
      };
      await adicionarRegistro(registro);
      Alert.alert('Pronto', 'Registro salvo!');
      onVoltar();
    } catch (erro) {
      Alert.alert('Erro', 'Não foi possível salvar o registro.');
      setSalvando(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity onPress={onVoltar}>
        <Text style={styles.voltar}>← Voltar</Text>
      </TouchableOpacity>
      <Text style={styles.titulo}>Novo registro</Text>

      <Bussola onMudarRumo={(r) => (rumoAtual.current = r)} />

      <Text style={styles.explicacao}>
        O app pede acesso à câmera e à galeria para obter a foto, e à localização para guardar onde
        o registro foi feito.
      </Text>

      {fotoUri === null ? (
        <View style={styles.linha}>
          <TouchableOpacity style={styles.botao} onPress={tirarFoto}>
            <Text style={styles.textoBotao}>Câmera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.botao} onPress={escolherDaGaleria}>
            <Text style={styles.textoBotao}>Galeria</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View>
          <Text style={styles.rotulo}>Prévia:</Text>
          <Image source={{ uri: fotoUri }} style={styles.previa} />
          <TouchableOpacity
            style={[styles.botao, styles.botaoCinza]}
            onPress={origem === 'camera' ? tirarFoto : escolherDaGaleria}
          >
            <Text style={styles.textoBotao}>Refazer</Text>
          </TouchableOpacity>
        </View>
      )}

      <Text style={styles.rotulo}>Título:</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex.: Rachadura na parede"
        value={titulo}
        onChangeText={setTitulo}
      />

      {salvando ? (
        <ActivityIndicator size="large" color="#2e7d32" />
      ) : (
        <TouchableOpacity style={styles.botao} onPress={salvar}>
          <Text style={styles.textoBotao}>Salvar</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  voltar: { color: '#2e7d32', fontSize: 16, marginBottom: 8 },
  titulo: { fontSize: 24, fontWeight: 'bold' },
  explicacao: { color: '#666', fontSize: 13, marginBottom: 10 },
  linha: { flexDirection: 'row', gap: 10 },
  botao: {
    flex: 1,
    backgroundColor: '#2e7d32',
    padding: 14,
    borderRadius: 8,
    marginVertical: 6,
  },
  botaoCinza: { backgroundColor: '#757575' },
  textoBotao: { color: '#fff', textAlign: 'center', fontWeight: 'bold' },
  rotulo: { fontWeight: 'bold', marginTop: 10 },
  previa: { width: '100%', height: 250, borderRadius: 8, marginTop: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginVertical: 6,
    backgroundColor: '#fff',
  },
});
