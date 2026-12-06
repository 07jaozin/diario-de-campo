import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import ListaScreen from './src/telas/ListaScreen';
import NovoRegistroScreen from './src/telas/NovoRegistroScreen';
import DetalheScreen from './src/telas/DetalheScreen';
import { Tela } from './src/tipos';

export default function App() {
  const [tela, setTela] = useState<Tela>({ nome: 'lista' });

  // botão "voltar" do Android volta para a lista
  useEffect(() => {
    const assinatura = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tela.nome !== 'lista') {
        setTela({ nome: 'lista' });
        return true;
      }
      return false;
    });
    return () => assinatura.remove();
  }, [tela]);

  function voltarParaLista() {
    setTela({ nome: 'lista' });
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      {tela.nome === 'lista' && (
        <ListaScreen
          onNovo={() => setTela({ nome: 'novo' })}
          onAbrir={(registro) => setTela({ nome: 'detalhe', registro })}
        />
      )}
      {tela.nome === 'novo' && <NovoRegistroScreen onVoltar={voltarParaLista} />}
      {tela.nome === 'detalhe' && (
        <DetalheScreen registro={tela.registro} onVoltar={voltarParaLista} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f8e9', paddingTop: 40 },
});
