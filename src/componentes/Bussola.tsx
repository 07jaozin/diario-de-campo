import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Magnetometer } from 'expo-sensors';
import { direcao } from '../utils';

type Props = {
  // avisa a tela de registro sempre que o rumo muda
  onMudarRumo: (rumo: number | null) => void;
};

export default function Bussola({ onMudarRumo }: Props) {
  const [rumo, setRumo] = useState<number | null>(null);
  const [disponivel, setDisponivel] = useState(true);

  useEffect(() => {
    let assinatura: { remove: () => void } | null = null;

    async function iniciar() {
      const temSensor = await Magnetometer.isAvailableAsync();
      if (!temSensor) {
        setDisponivel(false);
        onMudarRumo(null);
        return;
      }

      Magnetometer.setUpdateInterval(200); // 5 leituras por segundo
      assinatura = Magnetometer.addListener(({ x, y }) => {
        // celular na horizontal (tela para cima)
        let graus = Math.atan2(y, x) * (180 / Math.PI);
        // ajuste para 0 = Norte e 90 = Leste
        graus = (90 - graus + 360) % 360;
        setRumo(graus);
        onMudarRumo(graus);
      });
    }

    iniciar();

    // remove a assinatura do sensor ao sair da tela
    return () => {
      if (assinatura) {
        assinatura.remove();
      }
    };
  }, []);

  if (!disponivel) {
    return (
      <View style={styles.caixa}>
        <Text style={styles.aviso}>Este aparelho não tem bússola (magnetômetro).</Text>
      </View>
    );
  }

  return (
    <View style={styles.caixa}>
      <View style={styles.circulo}>
        {/* a seta gira para sempre apontar para o Norte */}
        <Text style={[styles.seta, { transform: [{ rotate: `${-(rumo ?? 0)}deg` }] }]}>⬆</Text>
      </View>
      <Text style={styles.texto}>
        {rumo === null ? 'Lendo bússola...' : `${direcao(rumo)} - ${rumo.toFixed(0)}°`}
      </Text>
      <Text style={styles.dica}>A seta aponta para o Norte. Deixe o celular na horizontal.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: { alignItems: 'center', marginVertical: 10 },
  circulo: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: '#2e7d32',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seta: { fontSize: 50, color: '#c62828' },
  texto: { fontSize: 22, fontWeight: 'bold', marginTop: 6 },
  dica: { fontSize: 12, color: '#666' },
  aviso: { color: '#c62828' },
});
