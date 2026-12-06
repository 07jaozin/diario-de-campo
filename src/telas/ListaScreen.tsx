import { useEffect, useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { carregarRegistros } from '../armazenamento';
import { Registro } from '../tipos';
import { formatarData } from '../utils';

type Props = {
  onNovo: () => void;
  onAbrir: (registro: Registro) => void;
};

export default function ListaScreen({ onNovo, onAbrir }: Props) {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function carregar() {
      const lista = await carregarRegistros();
      setRegistros(lista);
      setCarregando(false);
    }
    carregar();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Diário de campo</Text>

      <TouchableOpacity style={styles.botao} onPress={onNovo}>
        <Text style={styles.textoBotao}>+ Novo registro</Text>
      </TouchableOpacity>

      {carregando ? (
        <Text style={styles.vazio}>Carregando...</Text>
      ) : (
        <FlatList
          data={registros}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            <Text style={styles.vazio}>Nenhum registro ainda. Toque em "Novo registro".</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => onAbrir(item)}>
              <Image source={{ uri: item.foto }} style={styles.miniatura} />
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitulo}>{item.titulo}</Text>
                <Text style={styles.itemData}>{formatarData(item.criado_em)}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  titulo: { fontSize: 26, fontWeight: 'bold', marginBottom: 12 },
  botao: { backgroundColor: '#2e7d32', padding: 14, borderRadius: 8, marginBottom: 12 },
  textoBotao: { color: '#fff', textAlign: 'center', fontWeight: 'bold', fontSize: 16 },
  vazio: { textAlign: 'center', color: '#666', marginTop: 40 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
    gap: 10,
  },
  miniatura: { width: 64, height: 64, borderRadius: 6, backgroundColor: '#ddd' },
  itemTitulo: { fontSize: 16, fontWeight: 'bold' },
  itemData: { color: '#666' },
});
