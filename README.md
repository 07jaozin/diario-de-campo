# Diário de campo

Trabalho prático de Aplicativos Móveis (ARQAPMO) – IFSP Araraquara.

App em React Native (Expo + TypeScript) que registra ocorrências com foto (câmera ou galeria) e guarda junto a data, a posição (GPS) e o rumo da bússola. Tudo fica salvo no próprio aparelho (AsyncStorage).

## Integrantes

- João Victor Valentim
- Henry Augusto
- Davi Dias

## Vídeo

Link do vídeo no YouTube: https://youtube.com/shorts/nIBzEF-FKyw?si=dSmPv27yCGZ3J7R0

## Como rodar

1. Instale o Node.js e, no celular, o app **Expo Go**.
2. Na pasta do projeto, rode:
   ```bash
   npm install
   npx expo start
   ```
3. Leia o QR code com o Expo Go (celular e computador na mesma rede).

Teste no celular físico: a bússola e o GPS não funcionam direito em emuladores.

## Telas

- **Lista**: registros com miniatura, título e data (FlatList). Mostra uma mensagem quando está vazia.
- **Novo registro**: bússola ao vivo, botões Câmera e Galeria, prévia com opção Refazer, título e Salvar.
- **Detalhe**: foto grande, data, latitude, longitude, precisão, rumo, botão Ver no mapa e botão Excluir.

## Requisitos atendidos

| Req. | Onde |
|------|------|
| D1 Permissões | `NovoRegistroScreen.tsx` e `utils.ts` (`avisarPermissaoNegada` com botão para abrir as configurações) |
| D2 Câmera com prévia e refazer | `NovoRegistroScreen.tsx` (`tirarFoto`) |
| D3 Galeria com cancelamento tratado | `NovoRegistroScreen.tsx` (`escolherDaGaleria`) |
| D4 Bússola ao vivo | `componentes/Bussola.tsx` (a assinatura é removida ao sair da tela) |
| D5 Dados anexados | `NovoRegistroScreen.tsx` (`salvar`) |
| D6 Lista e detalhe | `ListaScreen.tsx` e `DetalheScreen.tsx` |
| D7 Persistência e exclusão | `armazenamento.ts` e `DetalheScreen.tsx` |
| D8 Extra | Botão "Ver no mapa" no detalhe |

## Estrutura

```
App.tsx                   troca entre as telas
src/tipos.ts              tipo Registro
src/armazenamento.ts      ler, salvar e excluir no AsyncStorage
src/utils.ts              direção (N, NE...), data e aviso de permissão
src/componentes/Bussola.tsx
src/telas/ListaScreen.tsx
src/telas/NovoRegistroScreen.tsx
src/telas/DetalheScreen.tsx
```

## Relato

Quando o usuário nega uma permissão (câmera, galeria ou localização), o app não trava: mostra um aviso explicando que precisa da permissão e um botão "Abrir configurações". Se a localização for negada ou o GPS falhar, o registro é salvo mesmo assim, com latitude, longitude e precisão vazias. Se o aparelho não tiver magnetômetro, aparece uma mensagem e o rumo fica vazio.

Sobre a bússola: o magnetômetro mostra o norte magnético, que em Araraquara fica cerca de 21° diferente do norte geográfico. Ela também oscila perto de objetos de metal e quando o celular não está na horizontal. Nos testes, no início a seta girava ao contrário; corrigimos invertendo o sinal no cálculo do rumo e, depois disso, a bússola passou a acompanhar corretamente a direção. Também testamos negar as permissões e o app respondeu bem, mostrando o aviso e o botão para abrir as configurações, sem travar.

Copiamos a foto para a pasta do app porque o endereço que a câmera devolve fica numa pasta de cache, que o sistema pode limpar. No caso da galeria, a cópia evita perder a imagem se ela for apagada de lá.
