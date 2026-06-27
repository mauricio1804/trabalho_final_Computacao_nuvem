# KickStream

Site estático responsivo para catálogo de jogos de futebol, preparado para consumir dados de uma API conectada ao DynamoDB.

## Arquivos

- `index.html`: catálogo de jogos com cards, filtros por campeonato, status e busca por time.
- `sobre.html`: página sobre a KickStream.
- `contato.html`: formulário estático de contato.
- `styles.css`: visual dark responsivo.
- `app.js`: carregamento dos jogos, filtros, cards e player mockado.

## Conectar ao DynamoDB

Por segurança, o navegador não deve acessar o DynamoDB diretamente com credenciais AWS. O caminho recomendado é:

1. Criar a tabela `kickstream-jogos` no DynamoDB usando `jogoId` como chave primária.
2. Criar uma função Lambda que consulta a tabela.
3. Expor a Lambda com API Gateway.
4. Copiar a URL pública do endpoint `GET /jogos`.
5. Em `app.js`, preencher:

```js
const API_URL = "https://sua-api.execute-api.us-east-1.amazonaws.com/prod/jogos";
```

A resposta da API pode ser um array direto:

```json
[
  {
    "jogoId": "J001",
    "titulo": "Flamengo x Fluminense",
    "campeonato": "Campeonato Carioca",
    "data": "2025-03-15",
    "horario": "16:00",
    "time_casa": "Flamengo",
    "time_visitante": "Fluminense",
    "placar": "3 x 1",
    "status": "Disponível",
    "duracao_min": 110,
    "avaliacao": 4.8,
    "descricao": "Clássico carioca válido pela fase de grupos do Cariocão 2025.",
    "url_thumb": "https://via.placeholder.com/300x170?text=FLA+x+FLU"
  }
]
```

Também funciona se a API retornar `{ "items": [...] }` ou `{ "jogos": [...] }`.

## Rodar localmente

Abra `index.html` no navegador ou use um servidor estático:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.
