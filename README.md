# Saldare Mastra Server

Servicio Mastra para procesar extractos bancarios PDF mediante LlamaParse.

## API

### Cargar un extracto

```bash
curl -X POST http://localhost:4111/bank-statements \
  -F "file=@extracto.pdf"
```

Respuesta (`202 Accepted`):

```json
{ "runId": "<run-id>" }
```

### Consultar estado

```bash
curl http://localhost:4111/runs/<run-id>/status
```

### Obtener resultado JSON

```bash
curl http://localhost:4111/runs/<run-id>/result
```

## Configuración

Copiar `.env.example` a `.env` y completar:

- `LLAMA_CLOUD_API_KEY`: clave de API de LlamaCloud.
- `MAX_PDF_SIZE_BYTES`: tamaño máximo del PDF (por defecto 5 MB).
- `MAX_BODY_SIZE_BYTES`: tamaño máximo del body HTTP (por defecto 6 MB).
- `TEMP_DIR`: directorio para archivos temporales (por defecto `/tmp/saldare-mastra`).
- `MASTRA_STORAGE_URL`: URL de almacenamiento persistente de Mastra (por defecto `file:./mastra.db`).

## Desarrollo

```bash
npm install
npm run dev
```

## Notas

- Solo se aceptan archivos PDF.
- El servicio debe quedar detrás del gateway de autenticación existente.
- El PDF temporal local se elimina tras subirlo a LlamaCloud.
- LlamaCloud conserva su copia del archivo hasta una semana.
