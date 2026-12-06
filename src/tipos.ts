// Formato de cada registro salvo no aparelho (igual ao pedido na especificação)
export type Registro = {
  id: string; // Date.now() como texto
  titulo: string;
  foto: string; // caminho da foto copiada para a pasta do app
  origem: 'camera' | 'galeria';
  criado_em: number; // segundos desde 1970
  latitude: number | null;
  longitude: number | null;
  precisao: number | null; // metros; null se a localização falhou
  rumo: number | null; // graus (0 = Norte, 90 = Leste); null se sem bússola
};

// Telas do app
export type Tela =
  | { nome: 'lista' }
  | { nome: 'novo' }
  | { nome: 'detalhe'; registro: Registro };
